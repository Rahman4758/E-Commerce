import { Router } from 'express'
import { forgotPasswordController, loginController, logoutController, refreshToken, registerUserController, resetpassword, updateUserDetails, uploadAvatar, userDetails, verifyEmailController, verifyForgotPasswordOtp } from '../controllers/user.controller.js'
import auth from '../middleware/auth.js'
import upload from '../middleware/multer.js'
import { loginLimiter, registerLimiter, otpLimiter } from '../middleware/rateLimiter.js'
import { validateEmail, validateName, validatePassword, sanitizeStrings } from '../middleware/validation.js'

const userRouter = Router()

userRouter.post('/register', registerLimiter, validateName, validateEmail, validatePassword, registerUserController)
userRouter.post('/verify-email', verifyEmailController) // Usually needs email/code validation but simple enough
userRouter.post('/login', loginLimiter, validateEmail, loginController)
userRouter.get('/logout', auth, logoutController)
userRouter.put('/upload-avatar', auth, upload.single('avatar'), uploadAvatar)
userRouter.put('/update-user', auth, sanitizeStrings, updateUserDetails)
userRouter.put('/forgot-password', otpLimiter, validateEmail, forgotPasswordController)
userRouter.put('/verify-forgot-password-otp', otpLimiter, verifyForgotPasswordOtp)
userRouter.put('/reset-password', validatePassword, resetpassword)
userRouter.post('/refresh-token', refreshToken)
userRouter.get('/user-details', auth, userDetails)




export default userRouter