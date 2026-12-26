
const authorize = (...allowedRoles) => {
    return (req, res, next) => {

        // Check whether user is logged in
        if (!req.user) {
            return res.status(401).json({
                message: 'Please login first'
            });
        }

        // Check user's role
        if (!allowedRoles.includes(req.user.role)) {
            return res.status(403).json({
                message: 'You do not have permission to access this resource'
            });
        }

        // Allow access
        next();
    };
};

module.exports = { authorize };
