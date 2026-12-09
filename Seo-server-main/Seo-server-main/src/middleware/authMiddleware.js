import config from '../config/config.js'
import responseMessage from '../constant/responseMessage.js'
import User from '../model/userModel.js'
import httpError from '../util/httpError.js'
import quicker from '../util/quicker.js'

export default {
     authenticate: async (req, res, next) => {
          try {
               const accessToken = req.cookies?.accessToken || req.headers['authorization']?.split(' ')[1]
               if (accessToken) {
                    const { userId } = quicker.verifyToken(accessToken, config.ACCESS_TOKEN.SECRET)
                    if (userId) {
                         const user = await User.findById(userId)
                         if (user) {
                              req.authenticatedUser = user
                              return next()
                         }
                    }
               }

               return httpError(next, new Error(responseMessage.UNAUTHORIZED), req, 401)
          } catch (error) {
               httpError(next, error, req, 500)
          }
     },
     authorize: (roles) => async (req, res, next) => {
          try {
               const { role } = req.authenticatedUser
               if (roles.includes(role)) {
                    next()
               } else {
                    return httpError(next, new Error(responseMessage.UNAUTHORIZED), req, 401)
               }
          } catch (error) {
               httpError(next, error, req, 500)
          }
     }
}
