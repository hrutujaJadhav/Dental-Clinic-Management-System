import React from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import AdminDashboard from '../pages/Admin/AdminDashboard';
import Complaint from '../pages/Admin/OPDComplaint';
import LabReport from "../pages/Admin/LabReport"; 
import OPDReport from "../pages/Admin/OPDReport";  
import Homepage from "../pages/User/Homepage";
import Login from "../pages/User/Login";
import Register from "../pages/User/Register";  
// import Appointment from "../pages/User/Appointment";
import NavigationBar from "../components/Navbar";
import Services from "../pages/User/Services";
import OPDTransaction from "../pages/Admin/OPDTransaction"; 
import AdminLogin from '../pages/Admin/AdminLogin';
import Appointments from '../pages/Admin/Appointments';
import BookingSlots from '../pages/User/BookingSlots';
import Specialties from '../pages/User/Specialities';
import AdminUnavailability from '../pages/Admin/AdminUnavailability';
import Profile from "../pages/User/ProfilePage";


const AdminRoutes = () => {
  const location = useLocation();

  // Show Navigation Bar only on user-related pages, including booking
  const showNavBar = location.pathname.startsWith("/booking") || [
    "/", "/login", "/register", "/appointment", "/services", 
    "/admin-login", "/specialties", "/profile"
  ].includes(location.pathname);

  return (
    <>
      {showNavBar && <NavigationBar />}  {/* Navigation Bar for user pages and booking */}

      <Routes>
        {/* User Routes (With Navigation Bar) */}
        <Route path="/" element={<Homepage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/services" element={<Services />} />
        <Route path="/admin-login" element={<AdminLogin />} />
        <Route path="/booking/:specialty" element={<BookingSlots />} />
        <Route path="/specialties" element={<Specialties />} />
        <Route path="/profile" element={<Profile />} />

        {/* Admin Routes (Without Navigation Bar) */}
        <Route path="/dashboard" element={<AdminDashboard />} /> 
        <Route path="/opd-complaints" element={<Complaint />} /> 
        <Route path="/admin/opd-transactions" element={<OPDTransaction />} />
        <Route path="/admin/lab-report" element={<LabReport />} />
        <Route path="/admin/opd-report" element={<OPDReport />} />
        <Route path="/admin/appointments" element={<Appointments />} />
        <Route path="/admin/unavailability" element={<AdminUnavailability />} />
      </Routes>
    </>
  );
};

export default AdminRoutes;
