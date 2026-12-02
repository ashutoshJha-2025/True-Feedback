import express from 'express'
import { messageContentValidation } from '../middleware/message.middleware.js'
import { addMessage } from '../controller/message.controller.js'

const messageRouter = express.Router()
messageRouter.post('/send-message', messageContentValidation, addMessage)

export { messageRouter }