// Input validation and sanitization middleware
import validator from 'validator';

/**
 * Validates and sanitizes email input
 */
export const validateEmail = (req, res, next) => {
    const { email } = req.body;

    if (!email) {
        return res.status(400).json({
            message: "Email is required",
            error: true,
            success: false
        });
    }

    if (!validator.isEmail(email)) {
        return res.status(400).json({
            message: "Invalid email format",
            error: true,
            success: false
        });
    }

    // Sanitize email
    req.body.email = validator.normalizeEmail(email);
    next();
};

/**
 * Validates password strength
 */
export const validatePassword = (req, res, next) => {
    const { password } = req.body;

    if (!password) {
        return res.status(400).json({
            message: "Password is required",
            error: true,
            success: false
        });
    }

    if (password.length < 8) {
        return res.status(400).json({
            message: "Password must be at least 8 characters long",
            error: true,
            success: false
        });
    }

    // Check for at least one letter and one number
    const hasLetter = /[a-zA-Z]/.test(password);
    const hasNumber = /[0-9]/.test(password);

    if (!hasLetter || !hasNumber) {
        return res.status(400).json({
            message: "Password must contain both letters and numbers",
            error: true,
            success: false
        });
    }

    next();
};

/**
 * Validates name input
 */
export const validateName = (req, res, next) => {
    const { name } = req.body;

    if (!name) {
        return res.status(400).json({
            message: "Name is required",
            error: true,
            success: false
        });
    }

    // Sanitize name
    const sanitizedName = validator.escape(name.trim());

    if (sanitizedName.length < 2 || sanitizedName.length > 50) {
        return res.status(400).json({
            message: "Name must be between 2 and 50 characters",
            error: true,
            success: false
        });
    }

    req.body.name = sanitizedName;
    next();
};

/**
 * Sanitizes string inputs to prevent XSS
 */
export const sanitizeStrings = (req, res, next) => {
    const fieldsToSanitize = ['name', 'description', 'unit', 'address_line', ' city', 'state', 'country', 'pincode'];

    fieldsToSanitize.forEach(field => {
        if (req.body[field] && typeof req.body[field] === 'string') {
            req.body[field] = validator.escape(req.body[field].trim());
        }
    });

    next();
};

/**
 * Validates MongoDB ObjectId
 */
export const validateObjectId = (paramName = '_id') => {
    return (req, res, next) => {
        const id = req.body[paramName] || req.params[paramName] || req.query[paramName];

        if (!id) {
            return res.status(400).json({
                message: `${paramName} is required`,
                error: true,
                success: false
            });
        }

        // MongoDB ObjectId validation (24 hex characters)
        if (!/^[0-9a-fA-F]{24}$/.test(id)) {
            return res.status(400).json({
                message: `Invalid ${paramName} format`,
                error: true,
                success: false
            });
        }

        next();
    };
};

/**
 * Validates numeric inputs
 */
export const validateNumber = (fieldName, min = 0, max = Number.MAX_SAFE_INTEGER) => {
    return (req, res, next) => {
        const value = req.body[fieldName];

        if (value === undefined || value === null) {
            return next();
        }

        const num = Number(value);

        if (isNaN(num)) {
            return res.status(400).json({
                message: `${fieldName} must be a valid number`,
                error: true,
                success: false
            });
        }

        if (num < min || num > max) {
            return res.status(400).json({
                message: `${fieldName} must be between ${min} and ${max}`,
                error: true,
                success: false
            });
        }

        req.body[fieldName] = num;
        next();
    };
};
