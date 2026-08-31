import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

const Logout = () => {
  const navigate = useNavigate();

  useEffect(() => {
    // Clear local storage
    localStorage.removeItem("userToken");
    localStorage.removeItem("userData"); // optional if you're storing user info
    // Redirect to homepage or login
    navigate("/login");
  }, [navigate]);

  return null;
};

export default Logout;