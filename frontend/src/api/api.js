import axios from "axios";

const API_URL = "http://localhost:5000/api/auth";

export const registerUser = async (userData) => {
  try {
    const response = await axios.post(`${API_URL}/register`, userData, {
      headers: { "Content-Type": "application/json" },
    });
    return response.data; // { message: "User registered successfully" }
  } catch (error) {
    const errorMsg = error.response?.data?.message || "Registration failed";
    console.error("Error during registration:", errorMsg);
    throw new Error(errorMsg);
  }
};

export const loginUser = async (credentials) => {
  try {
    const response = await axios.post(`${API_URL}/login`, credentials, {
      headers: { "Content-Type": "application/json" },
    });
    return response.data; // { token, user: { id, email } }
  } catch (error) {
    const errorMsg = error.response?.data?.message || "Login failed";
    console.error("Error during login:", errorMsg);
    throw new Error(errorMsg);
  }
};

export const setAuthToken = (token) => {
  if (token) {
    localStorage.setItem("token", token);
    axios.defaults.headers.common["Authorization"] = `Bearer ${token}`;
  } else {
    localStorage.removeItem("token");
    delete axios.defaults.headers.common["Authorization"];
  }
};