import axios from "axios";

// API endpoints are public routing information, not credentials. Keeping this
// default here means the frontend can be built without a frontend .env file.
export const API_BASE_URL = import.meta.env.DEV
  ? "http://localhost:5000/api"
  : "https://blogsphere-3vrd.onrender.com/api";

export const SOCKET_BASE_URL = new URL(API_BASE_URL).origin;

const API = axios.create({ baseURL: API_BASE_URL });
API.interceptors.request.use(config => { const token = localStorage.getItem("token"); if (token) config.headers.Authorization = `Bearer ${token}`; return config; });
export default API;
