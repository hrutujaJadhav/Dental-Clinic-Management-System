// // src/components/Login.js
// import React, { useState, useContext } from "react";
// import { Container, Form, Button, Row, Col, Card } from "react-bootstrap";
// import { loginUser, setAuthToken } from "../../api/api";
// import { toast } from "react-toastify";
// import { useNavigate, Link } from "react-router-dom";
// import { AuthContext } from "../../context/AuthContext"; // ✅ Import AuthContext

// const Login = () => {
//   const [user, setUser] = useState({ email: "", password: "" });
//   const navigate = useNavigate();
//   const { login } = useContext(AuthContext); // ✅ Get login from context

//   const handleChange = (e) => {
//     setUser({ ...user, [e.target.name]: e.target.value });
//   };

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     if (!user.email || !user.password) {
//       toast.error("Please enter email and password");
//       return;
//     }

//     try {
//       const res = await loginUser({ email: user.email, password: user.password });

//       // ✅ Set token for requests
//       setAuthToken(res.token);

//       // ✅ Save user in context (not just localStorage)
//       const fullUser = { ...res.user, token: res.token };
//       login(fullUser); // This sets context and localStorage

//       if (res.user.isAdmin) {
//         toast.success("Admin login successful!");
//         navigate("/dashboard");
//       } else {
//         toast.success("Login successful!");
//         navigate("/specialties");
//       }
//     } catch (error) {
//       toast.error(error.message || "Invalid credentials");
//     }
//   };

//   return (
//     <Container className="d-flex justify-content-center align-items-center vh-100">
//       <Col md={6}>
//         <Card className="shadow-lg p-4">
//           <h2 className="text-center">Login</h2>
//           <Form onSubmit={handleSubmit}>
//             <Form.Group className="mb-3">
//               <Form.Label>Email</Form.Label>
//               <Form.Control
//                 type="email"
//                 name="email"
//                 value={user.email}
//                 onChange={handleChange}
//                 required
//                 autoComplete="email"
//               />
//             </Form.Group>
//             <Form.Group className="mb-3">
//               <Form.Label>Password</Form.Label>
//               <Form.Control
//                 type="password"
//                 name="password"
//                 value={user.password}
//                 onChange={handleChange}
//                 required
//                 autoComplete="current-password"
//               />
//             </Form.Group>
//             <Button variant="primary" type="submit" className="w-100">
//               Login
//             </Button>
//           </Form>
//           <Row className="mt-3 text-center">
//             <Col>
//               <Link to="/register">Don't have an account? Sign up</Link>
//             </Col>
//           </Row>
//         </Card>
//       </Col>
//     </Container>
//   );
// };

// export default Login;


import React, { useState, useContext } from "react";
import { Container, Form, Button, Row, Col, Card } from "react-bootstrap";
import { loginUser, setAuthToken } from "../../api/api";
import { toast } from "react-toastify";
import { useNavigate, Link } from "react-router-dom";
import { AuthContext } from "../../context/AuthContext"; // ✅ Import AuthContext

const Login = () => {
  const [user, setUser] = useState({ email: "", password: "" });
  const navigate = useNavigate();
  const { login } = useContext(AuthContext); // ✅ Get login from context

  const handleChange = (e) => {
    setUser({ ...user, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user.email || !user.password) {
      toast.error("Please enter email and password");
      return;
    }

    try {
      const res = await loginUser({ email: user.email, password: user.password });

      // ✅ Set token for requests
      setAuthToken(res.token);

      // ✅ Save user in context (not just localStorage)
      const fullUser = { ...res.user, token: res.token };
      login(fullUser); // This sets context and localStorage

      if (res.user.isAdmin) {
        toast.success("Admin login successful!");
        navigate("/dashboard");
      } else {
        toast.success("Login successful!");
        navigate("/specialties");
      }
    } catch (error) {
      toast.error(error.message || "Invalid credentials");
    }
  };

  return (
    <Container className="d-flex justify-content-center align-items-center vh-100">
      <Col md={6}>
        <Card className="shadow-lg p-4">
          <h2 className="text-center">Login</h2>
          <Form onSubmit={handleSubmit}>
            <Form.Group className="mb-3">
              <Form.Label>Email</Form.Label>
              <Form.Control
                type="email"
                name="email"
                value={user.email}
                onChange={handleChange}
                required
                autoComplete="email"
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Password</Form.Label>
              <Form.Control
                type="password"
                name="password"
                value={user.password}
                onChange={handleChange}
                required
                autoComplete="current-password"
              />
            </Form.Group>
            <Button variant="primary" type="submit" className="w-100">
              Login
            </Button>
          </Form>
          <Row className="mt-3 text-center">
            <Col>
              <Link to="/register">Don't have an account? Sign up</Link>
            </Col>
          </Row>
        </Card>
      </Col>
    </Container>
  );
};

export default Login;