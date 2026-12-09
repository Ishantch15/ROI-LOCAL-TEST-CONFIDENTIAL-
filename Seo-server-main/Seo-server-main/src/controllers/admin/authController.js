import httpError from '../../util/httpError.js'
import User from '../../model/userModel.js'
import quicker from '../../util/quicker.js'
import httpResponse from '../../util/httpResponse.js'
import responseMessage from '../../constant/responseMessage.js'
import { sendInviteEmail } from '../../views/admin-invite-template.js'
import config from '../../config/config.js'
import bcrypt from 'bcryptjs'
import RefreshToken from '../../model/refreshTokenModel.js'
import jwt from 'jsonwebtoken'

export default {
     invite: async (req, res, next) => {
          try {
               const { email, role } = req.body
               if (!email || !role) {
                    return httpError(next, new Error(responseMessage.REQUIRED_FIELDS), req, 400)
               }
               // Get the inviting admin
               const invitingUser = req.authenticatedUser

               // Check if the admin has permission to invite this role
               if (!quicker.hasAuthorityOver(invitingUser.role, role)) {
                    return httpError(next, new Error(responseMessage.NO_PERMISSION_OVER_ROLE), req, 403)
               }

               // Check if user already exists with this email
               const existingUser = await User.findOne({ email })
               if (existingUser?.isVerified) {
                    return httpError(next, new Error(responseMessage.ALREADY_REGISTERED), req, 409)
               }

               // Generate invitation token that expires in 1 day
               const invitationToken = jwt.sign(
                    {
                         email,
                         role,
                         invitedBy: invitingUser._id,
                         expiresAt: Date.now() + config.INVITATION_TOKEN.EXPIRY
                    },
                    config.INVITATION_TOKEN.SECRET
               )

               // If user record already exists but isn't verified, update it
               if (existingUser) {
                    existingUser.role = role
                    existingUser.reportingTo = invitingUser._id
                    await existingUser.save()
               }

               // Send invitation email with registration link
               const { error } = await sendInviteEmail(email, role, invitingUser.fullName, invitationToken)

               if (error) {
                    return httpError(next, new Error(error.message), req, error.statusCode)
               }

               return httpResponse(req, res, 200, responseMessage.INVITATION_SENT)
          } catch (err) {
               return httpError(next, err, req, 500)
          }
     },

     registerFromInvitation: async (req, res, next) => {
          try {
               const { fullName, password } = req.body
               const { token } = req.query
               const timezone = req.headers['user-timezone']

               if (!token || !fullName || !password) {
                    return httpError(next, new Error(responseMessage.REQUIRED_FIELDS), req, 400)
               }

               // Verify and decode the invitation token
               let decodedToken
               try {
                    decodedToken = jwt.verify(token, config.INVITATION_TOKEN.SECRET)
               } catch {
                    return httpError(next, new Error(responseMessage.INVALID_OR_EXPIRED_INVITATION), req, 400)
               }

               // Check if invitation has expired
               if (decodedToken.expiresAt < Date.now()) {
                    return httpError(next, new Error(responseMessage.INVALID_OR_EXPIRED_INVITATION), req, 400)
               }

               const { email, role, invitedBy } = decodedToken

               // Check if admin already exists and is verified
               const existingUser = await User.findOne({ email })
               if (existingUser?.isVerified) {
                    return httpError(next, new Error(responseMessage.ALREADY_REGISTERED), req, 409)
               }

               // Hash password
               const salt = bcrypt.genSaltSync(10)
               const hashedPassword = bcrypt.hashSync(password, salt)

               // Get the inviting admin
               const invitingUser = await User.findById(invitedBy).select('+directReports')
               if (!invitingUser) {
                    return httpError(next, new Error(responseMessage.INVITING_USER_NOT_EXIST), req, 400)
               }

               // Create or update user account
               let user
               if (existingUser) {
                    existingUser.fullName = fullName
                    existingUser.password = hashedPassword
                    existingUser.isVerified = true
                    existingUser.timezone = timezone

                    user = existingUser
               } else {
                    user = new User({
                         email,
                         fullName,
                         password: hashedPassword,
                         role,
                         isVerified: true,
                         reportingTo: invitedBy,
                         timezone: timezone
                    })
               }

               // Save the user
               await user.save()

               if (!invitingUser.directReports) {
                    invitingUser.directReports = []
               }
               invitingUser.directReports.push(user._id)
               await invitingUser.save()

               // Create tokens and login the user
               const accessToken = quicker.generateToken(
                    {
                         userId: user._id
                    },
                    config.ACCESS_TOKEN.SECRET,
                    config.ACCESS_TOKEN.EXPIRY
               )

               const refreshToken = quicker.generateToken(
                    {
                         userId: user._id
                    },
                    config.REFRESH_TOKEN.SECRET,
                    config.REFRESH_TOKEN.EXPIRY
               )

               await RefreshToken.create({
                    token: refreshToken,
                    userId: user._id
               })

               // Set cookies
               const DOMAIN = quicker.getDomainFromUrl(config.SERVER_URL)
               res.cookie('accessToken', accessToken, {
                    path: '/api/v1',
                    domain: config.ENV === 'development' ? 'localhost' : DOMAIN,
                    sameSite: 'none',
                    maxAge: 1000 * config.ACCESS_TOKEN.EXPIRY,
                    httpOnly: true,
                    secure: true
               }).cookie('refreshToken', refreshToken, {
                    path: '/api/v1',
                    domain: config.ENV === 'development' ? 'localhost' : DOMAIN,
                    sameSite: 'none',
                    maxAge: 1000 * config.REFRESH_TOKEN.EXPIRY,
                    httpOnly: true,
                    secure: true
               })

               const data = {
                    _id: user._id,
                    fullName: user.fullName,
                    role: user.role,
                    email: user.email
               }

               return httpResponse(req, res, 201, responseMessage.REGISTER_SUCCESS, data)
          } catch (err) {
               return httpError(next, err, req, 500)
          }
     },

     verifyInvitationToken: async (req, res, next) => {
          try {
               const { token } = req.query

               if (!token) {
                    return httpError(next, new Error(responseMessage.TOKEN_IS_REQUIRED), req, 400)
               }

               // Verify the token
               let decodedToken
               try {
                    decodedToken = jwt.verify(token, config.INVITATION_TOKEN.SECRET)
               } catch {
                    return httpError(next, new Error(responseMessage.INVALID_OR_EXPIRED_INVITATION), req, 400)
               }

               // Check if invitation has expired
               if (decodedToken.expiresAt < Date.now()) {
                    return httpError(next, new Error(responseMessage.INVALID_OR_EXPIRED_INVITATION), req, 400)
               }

               // Token is valid, return basic information
               const data = {
                    email: decodedToken.email,
                    role: decodedToken.role,
                    expiresAt: new Date(decodedToken.expiresAt).toISOString()
               }

               return httpResponse(req, res, 200, responseMessage.VALID_INVITATION, data)
          } catch (error) {
               return httpError(next, error, req, 500)
          }
     }
}
