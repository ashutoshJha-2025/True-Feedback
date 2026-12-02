import express from 'express'
import { messageContentValidation } from '../middleware/message.middleware.js'
import { addMessage, toggleAcceptMessages, deleteMessage } from '../controller/message.controller.js'
import { verifyJwt } from '../middleware/user.middleware.js'

const messageRouter = express.Router()
messageRouter.post('/send-message', messageContentValidation, addMessage)
messageRouter.patch("/accept-messages", verifyJwt, toggleAcceptMessages);
messageRouter.delete("/delete/:id", verifyJwt, deleteMessage);

export { messageRouter }