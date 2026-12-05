import { body, validationResult } from 'express-validator'
import jwt from 'jsonwebtoken'
import { User } from '../models/user.model.js'

const verifyJwt = async (req, res, next) => {
    try {
        const token = req.cookies?.accessToken || req.header("Authorization")?.replace("Bearer ", "")

        if (!token) {
            return res.status(401).json({
                code: 'ACCESS_TOKEN_MISSING',
                message: 'Unauthorized request, token is missing'
            })
        }

        const decodedToken = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET)
        const user = await User.findById(decodedToken?._id).select("-passwordHash -refreshToken")

        if (!user || user.isDeleted) {
            return res.status(401).json({
                message: 'Invalid Access Token'
            });
        }

        req.user = user;
        next()
    } catch (error) {
        const isExpired = error instanceof jwt.TokenExpiredError
        return res.status(401).json({
            code: isExpired ? 'ACCESS_TOKEN_EXPIRED' : 'INVALID_ACCESS_TOKEN',
            message: isExpired ? 'Access token has expired' : 'Invalid access token',
        });
    }
}


async function validateResult(req, res, next) {
    const errors = validationResult(req)
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() })
    }
    next()
}

const registeredUserValidationRules = [
    body('fullName')
        .isString()
        .withMessage('Username must be a string')
        .isLength({ min: 3, max: 20 })
        .withMessage('Username must be between 3 and 20 characters'),
    body('email')
        .isEmail()
        .withMessage('Invalid email format'),
    body('password')
        .isLength({ min: 8 })
        .withMessage('Password must be at least 8 characters long'),
    validateResult
]

const loginUserValidationRules = [
    body('email')
        .isEmail()
        .withMessage('Invalid email format'),
    body('password')
        .isLength({ min: 8 })
        .withMessage('Password must be at least 8 characters long'),
    validateResult
]

export { registeredUserValidationRules, loginUserValidationRules, verifyJwt }