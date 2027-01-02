import axios from "axios";

const defaultUrl = import.meta.env.DEV
  ? "http://localhost:5000/api"
  : "https://blogsphere-3vrd.onrender.com/api";

export const API_BASE_URL = (import.meta.env.VITE_API_URL || defaultUrl).replace(/\/+$/, "");
export const SOCKET_BASE_URL = new URL(API_BASE_URL, window.location.origin).origin;

const API = axios.create({ baseURL: API_BASE_URL });
API.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});
export default API;
