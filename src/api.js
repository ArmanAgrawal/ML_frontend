import axios from "axios";

const API = axios.create({
  baseURL: "https://diabetesprediction-t82b.onrender.com",
});

export default API;