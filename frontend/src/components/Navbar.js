// import React from "react";
// import { Navbar, Nav, Container, } from "react-bootstrap";
// import { Link, useLocation } from "react-router-dom";
// import "./Navbar.css"; // Import the CSS file

// const NavBar = () => {
//   const location = useLocation();

//   return (
//     <Navbar bg="dark" variant="dark" expand="lg" className="shadow-lg py-3">
//       <Container>
//         <Navbar.Brand as={Link} to="/" className="brand">
//           EaseCase-Dental Clinic
//         </Navbar.Brand>
//         <Navbar.Toggle aria-controls="basic-navbar-nav" />
//         <Navbar.Collapse id="basic-navbar-nav">
//           <Nav className="ms-auto">
//             <Nav.Link
//               as={Link}
//               to="/"
//               className={location.pathname === "/" ? "active-link" : ""}
//             >
//               Home
//             </Nav.Link>
//             <Nav.Link
//               as={Link}
//               to="/appointment"
//               className={location.pathname === "/login" ? "active-link" : ""}
//             >
//               Book Appointment
//             </Nav.Link>
//             <Nav.Link
//               as={Link}
//               to="/services"
//               className={location.pathname === "/services" ? "active-link" : ""}
//             >
//               Services
//             </Nav.Link>
//           {/* Admin Login Button */}
      
//             </Nav>

//         </Navbar.Collapse>
//       </Container>
//     </Navbar>
//   );
// };

// export default NavBar;

import React, { useContext } from "react";
import { Navbar, Nav, Container } from "react-bootstrap";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { FaUserCircle } from "react-icons/fa";
import { AuthContext } from "../context/AuthContext"; // Adjust path if needed
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "./Navbar.css";

const NavBar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useContext(AuthContext);

  const handleLogout = () => {
    logout();
    toast.success("Logged out successfully!");
    navigate("/");
  };

  return (
    <Navbar bg="dark" variant="dark" expand="lg" className="shadow-lg py-3">
      <Container>
        <Navbar.Brand as={Link} to="/" className="brand">
          EaseCase-Dental Clinic
        </Navbar.Brand>
        <Navbar.Toggle aria-controls="basic-navbar-nav" />
        <Navbar.Collapse id="basic-navbar-nav">
          <Nav className="ms-auto align-items-center">
            <Nav.Link
              as={Link}
              to="/"
              className={location.pathname === "/" ? "active-link" : ""}
            >
              Home
            </Nav.Link>
            <Nav.Link
              as={Link}
              to="/login"
              className={location.pathname === "/login" ? "active-link" : ""}
            >
              Book Appointment
            </Nav.Link>
            <Nav.Link
              as={Link}
              to="/services"
              className={location.pathname === "/services" ? "active-link" : ""}
            >
              Services
            </Nav.Link>

            {user ? (
              <>
                <Nav.Link
                  as={Link}
                  to="/profile"
                  className={
                    location.pathname === "/profile"
                      ? "active-link profile-icon"
                      : "profile-icon"
                  }
                >
                  <FaUserCircle size={22} />
                </Nav.Link>
                <Nav.Link onClick={handleLogout}>
                  Logout
                </Nav.Link>
              </>
            ) : (
              <Nav.Link
                as={Link}
                to="/login"
                className={location.pathname === "/login" ? "active-link" : ""}
              >
                Login / Signup
              </Nav.Link>
            )}
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
};

export default NavBar;