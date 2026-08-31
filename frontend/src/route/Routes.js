import React from "react";
import { Routes, Route } from "react-router-dom";
import Homepage from "../pages/User/Homepage";
import Login from "../pages/User/Login";
import Register from "../pages/User/Register";  // Add Register route
import Appointment from "../pages/User/Appointment";
import NavigationBar from "../components/Navbar";
import Services from "../pages/User/Services";
import Profile from "../pages/User/Profile";

const UserRoutes = () => {
  return (
    <>
      <NavigationBar />
      <Routes>
        <Route path="/" element={<Homepage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} /> {/* New Register route */}
        <Route path="/appointment" element={<Appointment />} />
        <Route path="/services" element={<Services />} />
        <Route path="/profile" element={<Profile />} />
      </Routes>
    </>
  );
};

export default UserRoutes;
