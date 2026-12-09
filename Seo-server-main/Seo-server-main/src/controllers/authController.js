import { ZodError } from 'zod'
import httpError from '../util/httpError.js'
import User from '../model/userModel.js'
import quicker from '../util/quicker.js'
import httpResponse from '../util/httpResponse.js'
import responseMessage from '../constant/responseMessage.js'
import otpGenerator from 'otp-generator'
import { sendEmaiVerification } from '../views/email-verification-template.js'
import config from '../config/config.js'
import bcrypt from 'bcryptjs'
import RefreshToken from '../model/refreshTokenModel.js'

export default {
     signup: async (req, res, next) => {
          try {
               const { fullName, email, password, phoneNumber } = req.body
               if (!fullName || !email || !password || !phoneNumber) {
                    return httpError(next, new Error(responseMessage.REQUIRED_FIELDS), req, 400)
               }
               const { countryCode, isoCode, internationalNumber } = quicker.parsePhoneNumbers(phoneNumber)

               if (!countryCode || !isoCode || !internationalNumber) {
                    return httpError(next, new Error(responseMessage.INVALID_PHONE_NUMBER), req, 422)
               }
               const timezone = quicker.countryTimezone(isoCode)
               if (!timezone || timezone.length === 0) {
                    return httpError(next, new Error(responseMessage.INVALID_PHONE_NUMBER), req, 422)
               }
               const existingUser = await User.findOne({ email })
               if (existingUser?.isVerified) {
                    return httpError(next, new Error(responseMessage.ALREADY_REGISTERED), req, 409)
               }
               const otp = otpGenerator.generate(6, { upperCaseAlphabets: false, specialChars: false, lowerCaseAlphabets: false })
               const salt = bcrypt.genSaltSync(10)
               const hashedPassword = bcrypt.hashSync(password, salt)
               const otpExpiresAt = Date.now() + 1000 * 60 * 10
               if (existingUser && existingUser?.isVerified === false) {
                    existingUser.otp = otp
                    existingUser.otpExpiresAt = otpExpiresAt
                    existingUser.password = hashedPassword
                    ;(existingUser.phoneNumber = {
                         isoCode,
                         countryCode,
                         internationalNumber
                    }),
                         (existingUser.timezone = timezone[0].name),
                         (existingUser.fullName = fullName)
                    await existingUser.save()
                    const { error } = await sendEmaiVerification(email, 'Account verification code', otp)
                    if (error) {
                         return httpError(next, new Error(error.message), req, error.statusCode)
                    }
                    return httpResponse(req, res, 201, responseMessage.OTP_SENT)
               }

               const createdUser = User({
                    email,
                    fullName,
                    phoneNumber: {
                         isoCode,
                         countryCode,
                         internationalNumber
                    },
                    timezone: timezone[0].name,
                    password: hashedPassword,
                    otp,
                    otpExpiresAt
               })

               // eslint-disable-next-line no-unused-vars
               const { data, error } = await sendEmaiVerification(email, 'Account verification code', otp)
               if (error) {
                    return httpError(next, new Error(error.message), req, error.statusCode)
               }
               await createdUser.save()
               return httpResponse(req, res, 200, responseMessage.OTP_SENT)
          } catch (err) {
               if (err instanceof ZodError) {
                    return httpError(next, new Error(err.errors[0].message), req, 400)
               }
               return httpError(next, err, req, 500)
          }
     },
     verifyOtp: async (req, res, next) => {
          try {
               const { email, otp } = req.body
               const existingUser = await User.findOne({ email })
               if (!existingUser) {
                    return httpError(next, new Error(responseMessage.NOT_FOUND('User')), req, 404)
               }
               if (existingUser.isVerified) {
                    return httpError(next, new Error(responseMessage.ACCOUNT_ALREADY_VERIFIED), req, 400)
               }
               if (existingUser.otp !== otp) {
                    return httpError(next, new Error(responseMessage.INVALID_OTP), req, 400)
               }
               if (existingUser.otpExpiresAt <= Date.now()) {
                    return httpError(next, new Error(responseMessage.OTP_EXPIRED), req, 400)
               }
               existingUser.otp = null
               existingUser.otpExpiresAt = null
               existingUser.isVerified = true
               existingUser.isActive = true
               existingUser.lastLoginAt = Date.now()
               await existingUser.save()
               const accessToken = quicker.generateToken(
                    {
                         userId: existingUser._id
                    },
                    config.ACCESS_TOKEN.SECRET,
                    config.ACCESS_TOKEN.EXPIRY
               )
               const refreshToken = quicker.generateToken(
                    {
                         userId: existingUser._id
                    },
                    config.REFRESH_TOKEN.SECRET,
                    config.REFRESH_TOKEN.EXPIRY
               )
               await RefreshToken.create({
                    token: refreshToken,
                    userId: existingUser._id
               })
               // * Handle Cookie
               const DOMAIN = quicker.getDomainFromUrl(config.SERVER_URL)
               res.cookie('accessToken', accessToken, {
                    path: '/api/v1',
                    domain: DOMAIN,
                    sameSite: 'none',
                    maxAge: 1000 * config.ACCESS_TOKEN.EXPIRY,
                    httpOnly: true,
                    secure: true
               }).cookie('refreshToken', refreshToken, {
                    path: '/api/v1',
                    domain: DOMAIN,
                    sameSite: 'none',
                    maxAge: 1000 * config.REFRESH_TOKEN.EXPIRY,
                    httpOnly: true,
                    secure: true
               })
               const data = {
                    _id: existingUser._id,
                    fullName: existingUser.fullName,
                    role: existingUser.role,
                    email: existingUser.email,
                    accessToken,
                    refreshToken
               }
               return httpResponse(req, res, 200, responseMessage.SUCCESS, data)
          } catch (error) {
               return httpError(next, error, req)
          }
     },
     login: async (req, res, next) => {
          try {
               const { email, password } = req.body
               const existingUser = await User.findOne({ email }).select('+password')
               if (!existingUser) {
                    return httpError(next, new Error(responseMessage.NOT_FOUND('User')), req, 404)
               }
               if (!existingUser?.isVerified) {
                    return httpError(next, new Error('Account not verified'), req, 422)
               }

               if (!existingUser?.isActive) {
                    return httpError(next, new Error('Account is inactive'), req, 422)
               }
               const isPasswordMatched = bcrypt.compareSync(password, existingUser.password)
               if (!isPasswordMatched) {
                    return httpError(next, new Error(responseMessage.INCORRECT_PASSWORD), req, 403)
               }
               existingUser.lastLoginAt = Date.now()
               await existingUser.save()
               const accessToken = quicker.generateToken(
                    {
                         userId: existingUser._id
                    },
                    config.ACCESS_TOKEN.SECRET,
                    config.ACCESS_TOKEN.EXPIRY
               )
               const refreshToken = quicker.generateToken(
                    {
                         userId: existingUser._id
                    },
                    config.REFRESH_TOKEN.SECRET,
                    config.REFRESH_TOKEN.EXPIRY
               )
               await RefreshToken.deleteMany({ userId: existingUser._id })
               await RefreshToken.create({
                    token: refreshToken,
                    userId: existingUser._id
               })
               // * Handle Cookie
               const DOMAIN = quicker.getDomainFromUrl(config.SERVER_URL)
               res.cookie('accessToken', accessToken, {
                    path: '/api/v1',
                    domain: DOMAIN,
                    sameSite: 'none',
                    maxAge: 1000 * config.ACCESS_TOKEN.EXPIRY,
                    httpOnly: true,
                    secure: true
               }).cookie('refreshToken', refreshToken, {
                    path: '/api/v1',
                    domain: DOMAIN,
                    sameSite: 'none',
                    maxAge: 1000 * config.REFRESH_TOKEN.EXPIRY,
                    httpOnly: true,
                    secure: true
               })
               const data = {
                    _id: existingUser._id,
                    fullName: existingUser.fullName,
                    role: existingUser.role,
                    email: existingUser.email,
                    accessToken,
                    refreshToken
               }
               return httpResponse(req, res, 200, responseMessage.SUCCESS, data)
          } catch (err) {
               if (err instanceof ZodError) {
                    return httpError(next, new Error(err.errors[0].message), req, 400)
               }
               return httpError(next, err, req, 500)
          }
     },
     refreshToken: async (req, res, next) => {
          try {
               // const { accessToken, refreshToken } = req.cookies
               const refreshToken = req.cookies?.refreshToken || req.body.refreshToken
               const accessToken = req.cookies?.accessToken || req.headers['authorization']?.split(' ')[1]
               if (refreshToken) {
                    if (accessToken) {
                         return httpResponse(req, res, 200, responseMessage.SUCCESS, { accessToken, refreshToken })
                    }
                    const rft = await RefreshToken.findOne({ token: refreshToken })
                    if (rft) {
                         const DOMAIN = quicker.getDomainFromUrl(config.SERVER_URL)
                         const decreptedJwt = quicker.verifyToken(refreshToken, config.REFRESH_TOKEN.SECRET)
                         const user = await User.findById(decreptedJwt.userId)
                         if (user) {
                              const accessToken = quicker.generateToken(
                                   {
                                        userId: user._id
                                   },
                                   config.ACCESS_TOKEN.SECRET,
                                   config.ACCESS_TOKEN.EXPIRY
                              )
                              res.cookie('accessToken', accessToken, {
                                   path: '/api/v1',
                                   domain: DOMAIN,
                                   sameSite: 'none',
                                   maxAge: 1000 * config.ACCESS_TOKEN.EXPIRY,
                                   httpOnly: true,
                                   secure: true
                              })
                              return httpResponse(req, res, 200, responseMessage.SUCCESS, { accessToken, refreshToken })
                         }
                    }
               }
               return httpError(next, new Error(responseMessage.UNAUTHORIZED), req, 401)
          } catch (err) {
               return httpError(next, err, req, 500)
          }
     },
     logout: async (req, res, next) => {
          try {
               const { refreshToken } = req.cookies || req.body
               if (refreshToken) {
                    await RefreshToken.deleteOne({ token: refreshToken })
                    const DOMAIN = quicker.getDomainFromUrl(config.SERVER_URL)
                    res.clearCookie('accessToken', {
                         path: '/api/v1',
                         domain: DOMAIN,
                         sameSite: 'none',
                         httpOnly: true,
                         secure: true
                    }).clearCookie('refreshToken', {
                         path: '/api/v1',
                         domain: DOMAIN,
                         sameSite: 'none',
                         httpOnly: true,
                         secure: true
                    })
                    return httpResponse(req, res, 200, responseMessage.SUCCESS)
               }
               return httpError(next, new Error(responseMessage.UNAUTHORIZED), req, 401)
          } catch (error) {
               return httpError(next, error, req)
          }
     },
     forgotPasswordSendOtp: async (req, res, next) => {
          try {
               const { email } = req.body
               const existingUser = await User.findOne({ email })
               if (!existingUser) {
                    return httpError(next, new Error(responseMessage.NOT_FOUND('User')), req, 404)
               }
               const otp = otpGenerator.generate(6, { upperCaseAlphabets: false, specialChars: false, lowerCaseAlphabets: false })
               existingUser.otp = otp
               existingUser.otpExpiresAt = Date.now() + 1000 * 60 * 10
               await existingUser.save()
               // eslint-disable-next-line no-unused-vars
               const { data, error } = await sendEmaiVerification(email, 'Password reset code', otp)
               if (error) {
                    return httpError(next, new Error(error.message), req, error.statusCode)
               }
               return httpResponse(req, res, 200, responseMessage.OTP_SENT)
          } catch (error) {
               return httpError(next, error, req)
          }
     },
     forgotPasswordResetPassword: async (req, res, next) => {
          try {
               const { email, otp, newPassword } = req.body
               const existingUser = await User.findOne({ email })
               if (!existingUser) {
                    return httpError(next, new Error(responseMessage.NOT_FOUND('User')), req, 404)
               }
               if (existingUser.otp !== otp) {
                    return httpError(next, new Error(responseMessage.INVALID_OTP), req, 400)
               }
               if (existingUser.otpExpiresAt <= Date.now()) {
                    return httpError(next, new Error(responseMessage.OTP_EXPIRED), req, 400)
               }
               const salt = bcrypt.genSaltSync(10)
               const hashedPassword = bcrypt.hashSync(newPassword, salt)
               existingUser.password = hashedPassword
               existingUser.otp = null
               existingUser.otpExpiresAt = null
               await existingUser.save()
               return httpResponse(req, res, 200, responseMessage.PASSWORD_RESET)
          } catch (error) {
               return httpError(next, error, req)
          }
     },
     checkAuth: async (req, res, next) => {
          try {
               const { authenticatedUser } = req
               const data = {
                    _id: authenticatedUser._id,
                    fullName: authenticatedUser.fullName,
                    role: authenticatedUser.role,
                    email: authenticatedUser.email,
                    phoneNumber: authenticatedUser.phoneNumber
               }
               return httpResponse(req, res, 200, responseMessage.SUCCESS, data)
          } catch (error) {
               return httpError(next, error, req)
          }
     },
     resendOtp: async (req, res, next) => {
          try {
               const { email } = req.body
               const existingUser = await User.findOne({ email })
               if (!existingUser) {
                    return httpError(next, new Error(responseMessage.NOT_FOUND('User')), req, 404)
               }
               const otp = otpGenerator.generate(6, { upperCaseAlphabets: false, specialChars: false, lowerCaseAlphabets: false })
               existingUser.otp = otp
               existingUser.otpExpiresAt = Date.now() + 1000 * 60 * 10
               await existingUser.save()
               // eslint-disable-next-line no-unused-vars
               const { data, error } = await sendEmaiVerification(email, 'Account verification code', otp)
               if (error) {
                    return httpError(next, new Error(error.message), req, error.statusCode)
               }
               return httpResponse(req, res, 200, responseMessage.OTP_SENT)
          } catch (error) {
               return httpError(next, error, req)
          }
     },
     resetPassword: async (req, res, next) => {
          try {
               const { oldPassword, newPassword } = req.body
               if ([oldPassword, newPassword].some((field) => field.trim() === '')) {
                    return httpError(next, new Error(responseMessage.REQUIRED_FIELDS), req, 400)
               }
               const user = await User.findById(req.authenticatedUser._id).select('+password')
               if (!user) {
                    return httpError(next, new Error(responseMessage.NOT_FOUND('User')), req, 404)
               }
               const isMatchPassword = await bcrypt.compare(oldPassword, user.password)
               if (!isMatchPassword) {
                    return httpError(next, new Error(responseMessage.INCORRECT_PASSWORD), req, 403)
               }
               const salt = await bcrypt.genSalt(10)
               const hashedNewPassword = await bcrypt.hash(newPassword, salt)
               user.password = hashedNewPassword
               await user.save()
               return httpResponse(req, res, 201, responseMessage.PASSWORD_RESET)
          } catch (error) {
               return httpError(next, error, req)
          }
     }
}
