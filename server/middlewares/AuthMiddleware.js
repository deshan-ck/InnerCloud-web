import jwt from "jsonwebtoken";

export const verifyToken = (req, res, next) => {
  try {
    let token = req.cookies.jwt;
    
    // If no token, return error
    if (!token) {
      console.log("No token found in cookies");
      return res.status(401).send("You are not authenticated!");
    }
    
    // JWT tokens are always strings, so just use it directly
    // The backend sets it as a plain string with res.cookie()
    jwt.verify(token, process.env.JWT_KEY, async (err, payload) => {
      if (err) {
        console.log("Token verification failed:", err.message);
        return res.status(403).send("Token is not valid!");
      }
      req.userId = payload?.userId ? parseInt(payload.userId) : undefined;
      req.userRole = payload?.role;
      next();
    });
  } catch (error) {
    console.log("Auth middleware error:", error);
    return res.status(500).send("Authentication error");
  }
};
