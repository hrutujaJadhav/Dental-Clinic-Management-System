import React, { useEffect, useState, useContext } from "react";
import axios from "axios";
import { Container, Row, Col, Card, Image, Table, Spinner, Alert, } from "react-bootstrap";
import { AuthContext } from "../../context/AuthContext";
import dayjs from "dayjs";

const ProfilePage = () => {
  const { user } = useContext(AuthContext);
  const [userInfo, setUserInfo] = useState({});
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!user || !user.email) {
      setError("Please log in to view your profile.");
      setLoading(false);
      return;
    }

    if (!user.token) {
      setError("Authentication token missing. Please log in again.");
      setLoading(false);
      return;
    }

    axios.defaults.headers.common["Authorization"] = `Bearer ${user.token}`;
    console.log("Fetching profile data for email:", user.email);

    const fetchData = async () => {
      try {
        const [userRes, apptRes] = await Promise.all([
          axios.get(`/api/profile/user/email/${user.email}`),
          axios.get(`/api/profile/appointments/email/${user.email}`)
          ,
        ]);
        console.log("User data:", userRes.data);
        console.log("Appointments data:", apptRes.data);
        setUserInfo(userRes.data);
        setAppointments(apptRes.data);
      } catch (error) {
        console.error("Error fetching profile or appointments:", error.message, error.response?.data);
        setError(
          error.response?.data?.message === "User not found"
            ? "Profile not found. Please ensure your account exists."
            : error.response?.data?.message || "Failed to load profile data. Please try again."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user]);

  if (loading) {
    return (
      <Container className="text-center mt-5">
        <Spinner animation="border" variant="primary" />
        <p className="mt-2">Loading your profile...</p>
      </Container>
    );
  }

  return (
    <Container className="mt-5 mb-5">
      {error && (
        <Alert variant="danger" onClose={() => setError(null)} dismissible>
          {error}
        </Alert>
      )}
      <Row>
        <Col md={4}>
          <Card className="shadow-sm p-4 bg-light rounded text-center">
            <Image
              src={userInfo.profile_picture || "https://placehold.co/150x150"}
              roundedCircle
              fluid
              className="mb-3 border border-primary"
              style={{ width: "120px", height: "120px", objectFit: "cover" }}
              onError={() => console.log("Failed to load profile picture")}
            />
            <h4 className="mb-1">{userInfo.name || "User Name"}</h4>
            <p className="text-muted mb-1">{userInfo.email || "N/A"}</p>
            <p className="mb-0">
              {userInfo.contact_number || "No contact number provided"}
            </p>
          </Card>
        </Col>

        <Col md={8}>
          <Card className="shadow-sm rounded">
            <Card.Header className="bg-primary text-white">
              <h5 className="mb-0">Your Appointments</h5>
            </Card.Header>
            <Card.Body>
              <Table striped bordered hover responsive className="mb-0">
                <thead className="table-dark text-center">
                  <tr>
                    <th>#</th>
                    <th>Date</th>
                    <th>Time</th>
                    <th>Specialty</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody className="text-center">
                  {appointments.length > 0 ? (
                    appointments.map((appt, idx) => (
                      <tr key={appt.id || idx}>
                        <td>{idx + 1}</td>
                        <td>
                          {appt.date
                            ? dayjs(appt.date).format("MMM D, YYYY")
                            : "N/A"}
                        </td>
                        <td>{appt.time_slot || "N/A"}</td>
                        <td>{appt.specialty || "N/A"}</td>
                        <td
                          className={`fw-semibold text-${appt.status === "Confirmed"
                            ? "success"
                            : appt.status === "Pending"
                              ? "warning"
                              : "secondary"
                            }`}
                        >
                          {appt.status || "Unknown"}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="5" className="text-muted py-4">
                        No appointments found.{" "}
                        <a href="/specialties" className="text-primary">
                          Book one today!
                        </a>
                      </td>
                    </tr>
                  )}
                </tbody>
              </Table>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default ProfilePage;