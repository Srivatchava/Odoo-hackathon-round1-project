import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET || "transitops_dev_secret";

// Verifies the Bearer token and attaches { id, name, email, role } to req.user
export function authenticate(req, res, next) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;

  if (!token) {
    return res.status(401).json({ message: "Authentication required." });
  }

  try {
    const payload = jwt.verify(token, JWT_SECRET);
    req.user = payload;
    next();
  } catch (err) {
    return res.status(401).json({ message: "Invalid or expired token." });
  }
}

// Restricts a route to specific roles. Usage: requireRole("fleet_manager", "driver")
export function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: "Authentication required." });
    }
    if (!roles.includes(req.user.role)) {
      return res
        .status(403)
        .json({ message: "You do not have permission to perform this action." });
    }
    next();
  };
}

export { JWT_SECRET };
