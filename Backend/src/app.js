import express from 'express'
import cookieParser from 'cookie-parser'
import cors from 'cors'
import morgan from 'morgan'
import { authRouter } from './routes/auth.routes.js'
import { messageRouter } from './routes/message.routes.js'

const app = express()
app.use(express.json())
app.use(cookieParser())
app.use(morgan('dev'))
app.set("trust proxy", 1);
app.use(cors({
    origin: process.env.CORS_ORIGIN,
    credentials: true
}))

app.use('/api/auth', authRouter)
app.use('/api/feedback', messageRouter)

export { app }