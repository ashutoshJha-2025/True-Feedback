import express from 'express'
import { deleteAccount, loginUser, registerUser, logoutUser, refreshAccessToken } from '../controller/user.controller.js'
import { getMe } from '../controller/dashboard.controller.js'
import { registeredUserValidationRules, loginUserValidationRules, verifyJwt } from '../middleware/user.middleware.js'

const authRouter = express.Router()
authRouter.post('/register', registeredUserValidationRules, registerUser)
authRouter.post('/login', loginUserValidationRules, loginUser)
authRouter.post('/logout', verifyJwt, logoutUser)
authRouter.get('/me', verifyJwt, getMe)
authRouter.delete('/delete-account', verifyJwt, deleteAccount)
authRouter.post('/refresh', refreshAccessToken)

export { authRouter }