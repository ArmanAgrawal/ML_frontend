import axios from "axios";

const API = axios.create({
  baseURL: "https://ml-frontend.vercel.app",
});

export default API;