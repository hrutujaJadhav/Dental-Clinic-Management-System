import React, { useEffect, useState } from "react";
import axios from "axios";
import { Table, Button, Container, Row, Col, Alert } from "react-bootstrap";
import Sidebar from "../../components/Sidebar";

const Appointments = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchAppointments();
  }, []);

  const fetchAppointments = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await axios.get("http://localhost:5000/api/admin/appointments");
      console.log("API Response:", response.data);
      setAppointments(response.data);
    } catch (err) {
      setError("Failed to fetch appointments. Please try again later.");
      console.error("Error fetching appointments:", err.response ? err.response.data : err.message);
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (id, status) => {
    try {
      const response = await axios.put(
        `http://localhost:5000/api/admin/appointments/${id}/status`,
        { status: status }
      );
      console.log("Update Response:", response.data);
      fetchAppointments();
    } catch (err) {
      const errorMessage = err.response ? err.response.data.error : err.message;
      setError(`Failed to update appointment status: ${errorMessage}`);
      console.error("Error updating status:", err.response ? err.response.data : err);
    }
  };

  if (loading) {
    return <div className="p-4">Loading appointments...</div>;
  }

  return (
    <Container fluid>
      <Row>
        <Col md={2} className="p-0">
          <Sidebar />
        </Col>
        <Col md={10} className="p-4">
          <h2>Booked Appointments</h2>
          {error && <Alert variant="danger" onClose={() => setError(null)} dismissible>{error}</Alert>}
          <Table striped bordered hover>
            <thead>
              <tr>
                <th>ID</th>
                <th>Patient Name</th>
                <th>Specialty</th>
                <th>Date</th>
                <th>Time Slot</th>
                <th>Created At</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {appointments.length > 0 ? (
                appointments.map((appointment) => (
                  <tr key={appointment.id}>
                    <td>{appointment.id}</td>
                    <td>{appointment.patient_name}</td>
                    <td>{appointment.specialty}</td>
                    <td>{appointment.date}</td>
                    <td>{appointment.time_slot}</td>
                    <td>{new Date(appointment.created_at).toLocaleString()}</td>
                    <td>{appointment.status}</td>
                    <td>
                      {appointment.status === "pending" && (
                        <>
                          <Button
                            variant="success"
                            size="sm"
                            className="me-2"
                            onClick={() => updateStatus(appointment.id, "appointed")}
                          >
                            Appointed
                          </Button>
                          <Button
                            variant="danger"
                            size="sm"
                            onClick={() => updateStatus(appointment.id, "cancelled")}
                          >
                            Cancel
                          </Button>
                        </>
                      )}
                      {appointment.status === "appointed" && (
                        <span className="text-success">✔ Appointed</span>
                      )}
                      {appointment.status === "cancelled" && (
                        <span className="text-danger">❌ Cancelled</span>
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="8" className="text-center">
                    No appointments found.
                  </td>
                </tr>
              )}
            </tbody>
          </Table>
        </Col>
      </Row>
    </Container>
  );
};

export default Appointments;