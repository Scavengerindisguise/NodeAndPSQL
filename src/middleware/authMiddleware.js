const jwt = require("jsonwebtoken");
const { prisma } = require("../config/db");

// Read token from request
// Check if token is valid
const authMiddleware = async (req, res, next) => {
  let token;
  if (req.headers.authorization && req.headers.authorization) {
    token = req.headers.authorization.split(" ")[1];
  } else if (req.cookies?.jwt) {
    token = req.cookies.jwt;
  }
  if (!token) {
    return res.status(401).json({ error: "Not Authorized, no token provided" });
  }

  try {
    // Verify token and extract user Id
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    console.log(decoded);
    const user = await prisma.user.findUnique({
      where: { id: decoded.id },
    });
    console.log(user);
    if (!user) {
      return res.status(401).json({ error: "User no longer exists" });
    }
    req.user = user;
    next();
  } catch (err) {
    return res.status(401).json({ error: "Not Authorized, token failed" });
  }
};

module.exports = authMiddleware;
