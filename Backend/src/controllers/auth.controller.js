// const userModel = require("../models/user.model")
// const bcrypt = require("bcryptjs")
// const jwt = require("jsonwebtoken")
// const tokenBlacklistModel = require("../models/blacklist.model")

// const cookieOptions = {
//     httpOnly: true,
//     secure: true,
//     sameSite: "none",
//     path: "/",
// }

// function createToken(user) {
//     return jwt.sign(
//         { id: user._id, username: user.username },
//         process.env.JWT_SECRET,
//         { expiresIn: "1d" }
//     )
// }

// /**
//  * @name registerUserController
//  * @access Public
//  */
// async function registerUserController(req, res) {
//     try {
//         const { username, email, password } = req.body

//         if (!username || !email || !password) {
//             return res.status(400).json({
//                 message: "Please provide username, email and password"
//             })
//         }

//         const isUserAlreadyExists = await userModel.findOne({
//             $or: [{ username }, { email }]
//         })

//         if (isUserAlreadyExists) {
//             return res.status(400).json({
//                 message: "Account already exists with this email address or username"
//             })
//         }

//         const hash = await bcrypt.hash(password, 10)

//         const user = await userModel.create({
//             username,
//             email,
//             password: hash
//         })

//         const token = createToken(user)

//         res.cookie("token", token, {
//             ...cookieOptions,
//             maxAge: 24 * 60 * 60 * 1000,
//         })

//         return res.status(201).json({
//             message: "User registered successfully",
//             user: {
//                 id: user._id,
//                 username: user.username,
//                 email: user.email
//             }
//         })
//     } catch (err) {
//         console.error("Register error:", err)
//         return res.status(500).json({ message: "Server error" })
//     }
// }

// /**
//  * @name loginUserController
//  * @access Public
//  */
// async function loginUserController(req, res) {
//     try {
//         const { email, password } = req.body

//         if (!email || !password) {
//             return res.status(400).json({
//                 message: "Please provide email and password"
//             })
//         }

//         const user = await userModel.findOne({ email })

//         if (!user) {
//             return res.status(400).json({
//                 message: "Invalid email or password"
//             })
//         }

//         const isPasswordValid = await bcrypt.compare(password, user.password)

//         if (!isPasswordValid) {
//             return res.status(400).json({
//                 message: "Invalid email or password"
//             })
//         }

//         const token = createToken(user)

//         res.cookie("token", token, {
//             ...cookieOptions,
//             maxAge: 24 * 60 * 60 * 1000,
//         })

//         return res.status(200).json({
//             message: "User loggedIn successfully.",
//             user: {
//                 id: user._id,
//                 username: user.username,
//                 email: user.email
//             }
//         })
//     } catch (err) {
//         console.error("Login error:", err)
//         return res.status(500).json({ message: "Server error" })
//     }
// }

// /**
//  * @name logoutUserController
//  * @access Public
//  */
// async function logoutUserController(req, res) {
//     try {
//         const token = req.cookies.token

//         if (token) {
//             await tokenBlacklistModel.create({ token })
//         }

//         res.clearCookie("token", cookieOptions)

//         return res.status(200).json({
//             message: "User logged out successfully"
//         })
//     } catch (err) {
//         console.error("Logout error:", err)
//         return res.status(500).json({ message: "Server error" })
//     }
// }

// /**
//  * @name getMeController
//  * @access Private
//  */
// async function getMeController(req, res) {
//     try {
//         const user = await userModel.findById(req.user.id)

//         if (!user) {
//             return res.status(404).json({ message: "User not found" })
//         }

//         return res.status(200).json({
//             message: "User details fetched successfully",
//             user: {
//                 id: user._id,
//                 username: user.username,
//                 email: user.email
//             }
//         })
//     } catch (err) {
//         console.error("GetMe error:", err)
//         return res.status(500).json({ message: "Server error" })
//     }
// }

// module.exports = {
//     registerUserController,
//     loginUserController,
//     logoutUserController,
//     getMeController
// }


const userModel = require("../models/user.model")
const bcrypt = require("bcryptjs")
const jwt = require("jsonwebtoken")
const tokenBlacklistModel = require("../models/blacklist.model")

const cookieOptions = {
    httpOnly: true,
    secure: true,
    sameSite: "none",
    path: "/",
}

function createToken(user) {
    return jwt.sign(
        { id: user._id, username: user.username },
        process.env.JWT_SECRET,
        { expiresIn: "1d" }
    )
}

function getTokenFromRequest(req) {
    return req.cookies?.token || req.headers.authorization?.split(" ")[1]
}

async function registerUserController(req, res) {
    try {
        const { username, email, password } = req.body

        if (!username || !email || !password) {
            return res.status(400).json({
                message: "Please provide username, email and password"
            })
        }

        const isUserAlreadyExists = await userModel.findOne({
            $or: [{ username }, { email }]
        })

        if (isUserAlreadyExists) {
            return res.status(400).json({
                message: "Account already exists with this email address or username"
            })
        }

        const hash = await bcrypt.hash(password, 10)

        const user = await userModel.create({
            username,
            email,
            password: hash
        })

        const token = createToken(user)

        res.cookie("token", token, {
            ...cookieOptions,
            maxAge: 24 * 60 * 60 * 1000,
        })

        return res.status(201).json({
            message: "User registered successfully",
            token,
            user: {
                id: user._id,
                username: user.username,
                email: user.email
            }
        })
    } catch (err) {
        console.error("Register error:", err)
        return res.status(500).json({ message: "Server error" })
    }
}

async function loginUserController(req, res) {
    try {
        const { email, password } = req.body

        if (!email || !password) {
            return res.status(400).json({
                message: "Please provide email and password"
            })
        }

        const user = await userModel.findOne({ email })

        if (!user) {
            return res.status(400).json({ message: "Invalid email or password" })
        }

        const isPasswordValid = await bcrypt.compare(password, user.password)

        if (!isPasswordValid) {
            return res.status(400).json({ message: "Invalid email or password" })
        }

        const token = createToken(user)

        res.cookie("token", token, {
            ...cookieOptions,
            maxAge: 24 * 60 * 60 * 1000,
        })

        return res.status(200).json({
            message: "User loggedIn successfully.",
            token,
            user: {
                id: user._id,
                username: user.username,
                email: user.email
            }
        })
    } catch (err) {
        console.error("Login error:", err)
        return res.status(500).json({ message: "Server error" })
    }
}

async function logoutUserController(req, res) {
    try {
        const token = getTokenFromRequest(req)

        if (token) {
            await tokenBlacklistModel.create({ token })
        }

        res.clearCookie("token", cookieOptions)

        return res.status(200).json({ message: "User logged out successfully" })
    } catch (err) {
        console.error("Logout error:", err)
        return res.status(500).json({ message: "Server error" })
    }
}

async function getMeController(req, res) {
    try {
        const user = await userModel.findById(req.user.id)

        if (!user) {
            return res.status(404).json({ message: "User not found" })
        }

        return res.status(200).json({
            message: "User details fetched successfully",
            user: {
                id: user._id,
                username: user.username,
                email: user.email
            }
        })
    } catch (err) {
        console.error("GetMe error:", err)
        return res.status(500).json({ message: "Server error" })
    }
}

module.exports = {
    registerUserController,
    loginUserController,
    logoutUserController,
    getMeController
}