// Store for tracking request counts (in-memory, use Redis in production)
const requestCounts = new Map();

/**
 * Simple rate limiter middleware
 * For production, use express-rate-limit package or Redis
 */
export const createRateLimiter = ({ windowMs = 15 * 60 * 1000, max = 5, message = 'Too many requests' }) => {
    return (req, res, next) => {
        const identifier = req.ip || req.connection.remoteAddress;
        const currentTime = Date.now();

        if (!requestCounts.has(identifier)) {
            requestCounts.set(identifier, {
                count: 1,
                resetTime: currentTime + windowMs
            });
            return next();
        }

        const userData = requestCounts.get(identifier);

        // Reset if window has passed
        if (currentTime > userData.resetTime) {
            requestCounts.set(identifier, {
                count: 1,
                resetTime: currentTime + windowMs
            });
            return next();
        }

        // Increment count
        userData.count++;

        // Check if limit exceeded
        if (userData.count > max) {
            const retryAfter = Math.ceil((userData.resetTime - currentTime) / 1000);
            res.setHeader('Retry-After', retryAfter);
            return res.status(429).json({
                message: message,
                error: true,
                success: false,
                retryAfter: retryAfter
            });
        }

        next();
    };
};

// Cleanup old entries every 10 minutes
setInterval(() => {
    const currentTime = Date.now();
    for (const [key, value] of requestCounts.entries()) {
        if (currentTime > value.resetTime) {
            requestCounts.delete(key);
        }
    }
}, 10 * 60 * 1000);

// Specific rate limiters for different endpoints
export const loginLimiter = createRateLimiter({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 5, // 5 attempts
    message: 'Too many login attempts, please try again after 15 minutes'
});

export const registerLimiter = createRateLimiter({
    windowMs: 60 * 60 * 1000, // 1 hour
    max: 3, // 3 registrations
    message: 'Too many registration attempts, please try again later'
});

export const otpLimiter = createRateLimiter({
    windowMs: 60 * 60 * 1000, // 1 hour
    max: 3, // 3 OTP requests
    message: 'Too many OTP requests, please try again after an hour'
});

export const apiLimiter = createRateLimiter({
    windowMs: 1 * 60 * 1000, // 1 minute
    max: 100, // 100 requests per minute
    message: 'Too many requests, please slow down'
});
