import { body, validationResult } from 'express-validator'

async function validateResult(req, res, next) {
    const errors = validationResult(req)
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() })
    }
    next()
}

const messageContentValidation = [
    body('link')
        .isString()
        .withMessage('Link must be a string')
        .bail()
        .trim()
        .notEmpty()
        .withMessage('Link is required')
        .bail()
        .custom((value) => {
            const normalizedLink = /^https?:\/\//i.test(value)
                ? value
                : `https://${value}`;
            const url = new URL(normalizedLink);
            const pathSegments = url.pathname.split('/').filter(Boolean);
            const sharePathIndex = pathSegments.indexOf('u1');

            return sharePathIndex >= 0 && Boolean(pathSegments[sharePathIndex + 1]);
        })
        .withMessage('Link must contain a profile share token'),
    body('content')
        .isString()
        .withMessage('Message content must be a string')
        .bail()
        .trim()
        .notEmpty()
        .withMessage('Message content is required')
        .bail()
        .isLength({ max: 1000 })
        .withMessage('Message must be 1000 characters or fewer'),
    validateResult
]

export { messageContentValidation }