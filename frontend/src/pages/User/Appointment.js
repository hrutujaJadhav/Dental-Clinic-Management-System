import React, { useState, useEffect } from "react";
import { Container, Form, Button, Card } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import { jwtDecode } from "jwt-decode";

const Appointment = () => {
  const [user, setUser] = useState(null);
  const navigate = useNavigate();
  const [appointment, setAppointment] = useState({
    patientName: "",
    email: "",
    date: "",
  });

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/login");
    } else {
      try {
        const decoded = jwtDecode(token);
        setUser(decoded);
        setAppointment((prev) => ({ ...prev, email: decoded.email }));
      } catch (error) {
        console.log("Invalid or expired token");
        localStorage.removeItem("token");
        navigate("/login");
      }
    }
  }, [navigate]);

  const handleChange = (e) => {
    setAppointment({ ...appointment, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch("http://localhost:5000/api/appointment", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify(appointment),
      });

      const data = await response.json();
      if (response.ok) {
        alert("Your appointment has been booked.");
        setAppointment({ patientName: "", email: user.email, date: "" });
        setTimeout(() => {
          navigate("/");
        }, 500);
      } else {
        alert(data.message || "Failed to book appointment");
      }
    } catch (error) {
      console.error("Error:", error);
      alert("Something went wrong");
    }
  };

  return (
    <Container className="d-flex justify-content-center align-items-center vh-100">
      <Card className="shadow p-4 w-50">
        <Card.Body>
          <h2 className="text-center mb-4">Book an Appointment</h2>
          <Form onSubmit={handleSubmit}>
            <Form.Group className="mb-3">
              <Form.Label>Name</Form.Label>
              <Form.Control
                type="text"
                name="patientName"
                placeholder="Enter your name"
                value={appointment.patientName}
                onChange={handleChange}
                required
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Email</Form.Label>
              <Form.Control type="email" name="email" value={appointment.email} readOnly />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Date</Form.Label>
              <Form.Control
                type="date"
                name="date"
                value={appointment.date}
                onChange={handleChange}
                required
              />
            </Form.Group>
            <Button variant="primary" type="submit" className="w-100">
              Submit
            </Button>
          </Form>
        </Card.Body>
      </Card>
    </Container>
  );
};

export default Appointment;
