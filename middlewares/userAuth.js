import jwt from "jsonwebtoken";
import fs from "fs";
import path from "path";

const publicKey = fs.readFileSync(path.join("keys", "public.key"), "utf8");

const verifyToken = async (req, res, next) => {
    const accessToken = req.cookies.accessToken;
    if (!accessToken) {
        return res.status(401).json({error: "No access token or token expired!"});
    }
    try {
        const decoded = jwt.verify(accessToken, publicKey, {
            algorithms: ["RS256"],
        });
        req.user = {  userId: decoded.userId, Role: decoded.userRole};
        next();
    } catch (err) {
        res.status(500).json({error: "No token or token expired!"});
    }
};

export default verifyToken;