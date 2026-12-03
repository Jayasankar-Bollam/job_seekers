// const jwt = require("jsonwebtoken")
// const tokenBlacklistModel = require("../models/blacklist.model")

// // async function authUser(req, res, next) {
// //     try {
// //         const token = req.cookies?.token

// //         if (!token) {
// //             return res.status(401).json({
// //                 message: "Token not provided."
// //             })
// //         }

// //         const isTokenBlacklisted = await tokenBlacklistModel.findOne({ token })

// //         if (isTokenBlacklisted) {
// //             return res.status(401).json({
// //                 message: "Token is invalid."
// //             })
// //         }

// //         const decoded = jwt.verify(token, process.env.JWT_SECRET)
// //         req.user = decoded

// //         return next()
// //     } catch (err) {
// //         if (err.name === "JsonWebTokenError" || err.name === "TokenExpiredError") {
// //             return res.status(401).json({
// //                 message: "Invalid token."
// //             })
// //         }

// //         console.error("Auth middleware error:", err)
// //         return res.status(500).json({ message: "Server error" })
// //     }
// // }

// async function authUser(req, res, next) {
//     try {
//         const token = req.cookies?.token;

//         console.log("Token received:", !!token);
//         console.log("JWT_SECRET exists:", !!process.env.JWT_SECRET);

//         if (!token) {
//             return res.status(401).json({
//                 message: "Token not provided."
//             });
//         }

//         const isTokenBlacklisted =
//             await tokenBlacklistModel.findOne({ token });

//         console.log("Token blacklisted:", !!isTokenBlacklisted);

//         if (isTokenBlacklisted) {
//             return res.status(401).json({
//                 message: "Token is invalid."
//             });
//         }

//         const decoded = jwt.verify(
//             token,
//             process.env.JWT_SECRET
//         );

//         console.log("Decoded user ID:", decoded.id);

//         req.user = decoded;
//         return next();

//     } catch (err) {
//         console.error("Authentication error:", err.name, err.message);

//         if (
//             err.name === "JsonWebTokenError" ||
//             err.name === "TokenExpiredError"
//         ) {
//             return res.status(401).json({
//                 message: "Invalid token."
//             });
//         }

//         return res.status(500).json({
//             message: "Server error"
//         });
//     }
// }

// module.exports = { authUser }


const jwt = require("jsonwebtoken")
const tokenBlacklistModel = require("../models/blacklist.model")

async function authUser(req, res, next) {
    const token = req.cookies?.token || req.headers.authorization?.split(" ")[1]

    if (!token) {
        return res.status(401).json({ message: "Token not provided." })
    }

    const isTokenBlacklisted = await tokenBlacklistModel.findOne({ token })

    if (isTokenBlacklisted) {
        return res.status(401).json({ message: "Token is invalid." })
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET)
        req.user = decoded
        next()
    } catch (err) {
        return res.status(401).json({ message: "Invalid token." })
    }
}

module.exports = { authUser }