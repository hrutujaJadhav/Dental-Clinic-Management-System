import React, { useState, useEffect } from "react";
import { Container, Row, Col, Form, Button, Alert, Table } from "react-bootstrap";
import axios from "axios";
import Sidebar from "../../components/Sidebar";

const AdminUnavailability = () => {
  const [formData, setFormData] = useState({
    specialty: "",
    unavailable_date: "",
    reason: "",
  });
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [unavailabilityList, setUnavailabilityList] = useState([]);
  const [loadingList, setLoadingList] = useState(true);

  const specialties = [
    "Orthodontics",
    "Pediatric Dentistry",
    "Oral Surgery",
    "Periodontics",
    "Endodontics",
    "Prosthodontics",
  ];

  // Fetch unavailability records
  const fetchUnavailabilityList = async () => {
    setLoadingList(true);
    setError(null);
    try {
      const response = await axios.get("http://localhost:5000/api/unavailability/all");
      console.log("API Response:", response.data);
      const data = Array.isArray(response.data) ? response.data : [];
      setUnavailabilityList(data);
      if (data.length === 0) {
        console.log("No unavailability records found in the database.");
      }
    } catch (err) {
      const errorMessage = err.response?.data?.error || err.message;
      setError("Failed to fetch unavailability list: " + errorMessage);
      console.error("Fetch Error:", err);
    } finally {
      setLoadingList(false);
    }
  };

  // Fetch on component mount
  useEffect(() => {
    fetchUnavailabilityList();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    try {
      const response = await axios.post("http://localhost:5000/api/unavailability", formData);
      console.log("POST Response:", response.data);
      setSuccess(response.data.message);
      setFormData({ specialty: "", unavailable_date: "", reason: "" });
      fetchUnavailabilityList(); // Refresh the list after adding
    } catch (err) {
      const errorMessage = err.response?.data?.error || err.message;
      setError("Failed to add unavailability: " + errorMessage);
      console.error("POST Error:", errorMessage);
    }
  };

  // Format date to DD-MM-YYYY
  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-GB"); // Formats to DD/MM/YYYY
  };

  return (
    <Container fluid>
      <Row>
        <Col md={2} className="p-0">
          <Sidebar />
        </Col>
        <Col md={10} className="p-4">
          <h3 className="text-white p-3 rounded" style={{ backgroundColor: "#d63384" }}>
            ADD DOCTOR UNAVAILABILITY
          </h3>
          {error && (
            <Alert variant="danger" onClose={() => setError(null)} dismissible>
              {error}
            </Alert>
          )}
          {success && (
            <Alert variant="success" onClose={() => setSuccess(null)} dismissible>
              {success}
            </Alert>
          )}
          <Form onSubmit={handleSubmit} className="mb-4">
            <Form.Group className="mb-3">
              <Form.Label>Specialty</Form.Label>
              <Form.Select
                name="specialty"
                value={formData.specialty}
                onChange={handleChange}
                required
              >
                <option value="">Select Specialty</option>
                {specialties.map((spec) => (
                  <option key={spec} value={spec}>
                    {spec}
                  </option>
                ))}
              </Form.Select>
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Unavailable Date</Form.Label>
              <Form.Control
                type="date"
                name="unavailable_date"
                value={formData.unavailable_date}
                onChange={handleChange}
                min={new Date().toISOString().split("T")[0]}
                required
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Reason (Optional)</Form.Label>
              <Form.Control
                type="text"
                name="reason"
                value={formData.reason}
                onChange={handleChange}
              />
            </Form.Group>
            <Button variant="primary" type="submit">
              Add Unavailability
            </Button>
          </Form>

          <h3 className="text-white p-3 rounded" style={{ backgroundColor: "#d63384" }}>
            DOCTOR UNAVAILABILITY LIST
          </h3>
          {loadingList ? (
            <p>Loading unavailability list...</p>
          ) : unavailabilityList.length > 0 ? (
            <Table striped bordered hover>
              <thead>
                <tr>
                  <th>Specialty</th>
                  <th>Unavailable Date</th>
                  <th>Reason</th>
                </tr>
              </thead>
              <tbody>
                {unavailabilityList.map((item) => (
                  <tr key={item.id || Math.random()}>
                    <td>{item.specialty || "N/A"}</td>
                    <td>{formatDate(item.unavailable_date)}</td>
                    <td>{item.reason || "N/A"}</td>
                  </tr>
                ))}
              </tbody>
            </Table>
          ) : (
            <p>No unavailability records found.</p>
          )}
        </Col>
      </Row>
    </Container>
  );
};

export default AdminUnavailability;