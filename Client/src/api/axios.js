import axios from "axios";

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL,
    // NOTE: Do NOT set a default Content-Type here.
    // For JSON requests, axios sets it automatically.
    // For FormData (file uploads), the browser must set
    // "multipart/form-data; boundary=..." — a hardcoded
    // default would override the boundary and break uploads.
    timeout: 10000
});

api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem("token");
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

export default api;