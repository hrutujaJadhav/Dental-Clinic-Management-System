import React from 'react';
import { NavLink } from 'react-router-dom';
import { ListGroup } from 'react-bootstrap';
import { FaTachometerAlt, FaFileAlt, FaClipboardList, FaCalendarAlt, FaSignOutAlt, FaFolder, FaMoneyBillWave ,FaCalendarTimes} from 'react-icons/fa';
import './Sidebar.css';

const Sidebar = () => {
  return (
    <div className="sidebar d-flex flex-column min-vh-100 p-3">
      <div className="sidebar-header text-white text-center py-3">
        <h5 className="mb-0">SmileEase Dashboard</h5>
      </div>
      <ListGroup variant="flush" className="sidebar-menu">
        <NavLink to="/dashboard" className={({ isActive }) => isActive ? "sidebar-item active" : "sidebar-item"}>
          <FaTachometerAlt className="me-2" /> Dashboard
        </NavLink>
        <NavLink to="/opd-complaints" className={({ isActive }) => isActive ? "sidebar-item active" : "sidebar-item"}>
          <FaFileAlt className="me-2" /> OPD Complaints
        </NavLink>
        <NavLink to="/admin/opd-transactions" className={({ isActive }) => isActive ? "sidebar-item active" : "sidebar-item"}>
          <FaClipboardList className="me-2" /> OPD Transaction
        </NavLink>
       
        <NavLink to="/admin/lab-report" className={({ isActive }) => isActive ? "sidebar-item active" : "sidebar-item"}>
          <FaFileAlt className="me-2" /> Lab Report
        </NavLink>
        <NavLink to="/admin/appointments" className={({ isActive }) => (isActive ? "sidebar-item active" : "sidebar-item")}>
          <FaCalendarAlt className="me-2" /> Appointments
        </NavLink>
        <NavLink to="/admin/unavailability" className={({ isActive }) => isActive ? "sidebar-item active" : "sidebar-item"}>
          <FaCalendarTimes className="me-2" /> Doctor Unavailability
        </NavLink>
        
        
        {/* <NavLink to="/admin/master" className={({ isActive }) => isActive ? "sidebar-item active" : "sidebar-item"}>
          <FaFolder className="me-2" /> MASTER
          <NavLink to="/admin/opd-report" className={({ isActive }) => isActive ? "sidebar-item active" : "sidebar-item"}>
          <FaFileAlt className="me-2" /> OPD Report
        </NavLink>
        <NavLink to="/admin/queue-report" className={({ isActive }) => isActive ? "sidebar-item active" : "sidebar-item"}>
          <FaClipboardList className="me-2" /> Queue Report
        </NavLink>
        </NavLink>
        <NavLink to="/admin/transaction" className={({ isActive }) => isActive ? "sidebar-item active" : "sidebar-item"}>
          <FaMoneyBillWave className="me-2" /> Transaction
        </NavLink> */}
        <NavLink to="/" className="sidebar-item logout">
          <FaSignOutAlt className="me-2" /> Log Out
        </NavLink>
      </ListGroup>
    </div>
  );
};

export default Sidebar;