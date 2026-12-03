// import axios from "axios"


// const api = axios.create({
//     baseURL: "http://localhost:3000",
//     withCredentials: true
// })

// export async function register({ username, email, password }) {

//     try {
//         const response = await api.post('/api/auth/register', {
//             username, email, password
//         })

//         return response.data

//     } catch (err) {

//         console.log(err)

//     }

// }

// export async function login({ email, password }) {

//     try {

//         const response = await api.post("/api/auth/login", {
//             email, password
//         })

//         return response.data

//     } catch (err) {
//         console.log(err)
//     }

// }

// export async function logout() {
//     try {

//         const response = await api.get("/api/auth/logout")

//         return response.data

//     } catch (err) {

//     }
// }

// export async function getMe() {

//     try {

//         const response = await api.get("/api/auth/get-me")

//         return response.data

//     } catch (err) {
//         console.log(err)
//     }

// }

// import axios from "axios";

// const api = axios.create({
//     baseURL: import.meta.env.VITE_API_URL || (
//         import.meta.env.DEV
//             ? "http://localhost:3000"
//             : ""
//     ),
//     withCredentials: true,
// });

// export const login = async ({ email, password }) => {
//     const response = await api.post("/api/auth/login", {
//         email,
//         password
//     });

//     return response.data;
// };

// export const register = async ({ username, email, password }) => {
//     const response = await api.post("/api/auth/register", {
//         username,
//         email,
//         password
//     });

//     return response.data;
// };

// export const logout = async () => {
//     const response = await api.get("/api/auth/logout");

//     return response.data;
// };

// export const getMe = async () => {
//     const response = await api.get("/api/auth/get-me");

//     return response.data;
// };

import axios from "axios";

const api = axios.create({
   baseURL: import.meta.env.VITE_API_URL || (
    import.meta.env.DEV
        ? "http://localhost:3000"
        : "https://interview-resume-ai-pied.onrender.com"
),
    withCredentials: true,
});

// Send the saved token with every request
api.interceptors.request.use((config) => {
    const token = localStorage.getItem("token");
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
});

export const login = async ({ email, password }) => {
    const response = await api.post("/api/auth/login", {
        email,
        password
    });

    if (response.data.token) {
        localStorage.setItem("token", response.data.token);
    }

    return response.data;
};

export const register = async ({ username, email, password }) => {
    const response = await api.post("/api/auth/register", {
        username,
        email,
        password
    });

    if (response.data.token) {
        localStorage.setItem("token", response.data.token);
    }

    return response.data;
};

export const logout = async () => {
    try {
        const response = await api.get("/api/auth/logout");
        return response.data;
    } finally {
        localStorage.removeItem("token");
    }
};

export const getMe = async () => {
    const response = await api.get("/api/auth/get-me");

    return response.data;
};