import api from "./api";

export const login = (data) => api.post("/auth/login", data);
export const getProfile = () => api.get("/profile");
export const updateProfile = (data) => api.put("/profile", data);
