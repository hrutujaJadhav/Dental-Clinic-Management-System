import React, { useState, useEffect } from "react";
import { Form, Button, Table, Row, Col, Card, Nav, Toast, ToastContainer } from "react-bootstrap";
import axios from "axios";
import Sidebar from "../../components/Sidebar";

const LabReport = () => {
  const [labReports, setLabReports] = useState([]);
  const [patients, setPatients] = useState([]);
  const [activeTab, setActiveTab] = useState("add");
  const [formData, setFormData] = useState({
    date: "",
    ipd_opd: "OPD",
    patient_name: "",
    photo: null,
    remark: "",
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showSuccessToast, setShowSuccessToast] = useState(false);

  useEffect(() => {
    const fetchReports = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await axios.get("http://localhost:5000/api/lab-reports");
        console.log("Lab Reports Response:", response.data);
        setLabReports(Array.isArray(response.data) ? response.data : []);
      } catch (error) {
        console.error("Error fetching lab reports:", error.response?.data || error.message);
        setError(error.response?.data?.error || "Failed to fetch lab reports. Please try again later.");
        setLabReports([]);
      } finally {
        setLoading(false);
      }
    };
    fetchReports();
  }, []);

  useEffect(() => {
    const fetchPatients = async () => {
      try {
        const response = await axios.get("http://localhost:5000/api/patients");
        setPatients(response.data);
      } catch (error) {
        console.error("Error fetching patients:", error.response?.data || error.message);
        setPatients([]);
      }
    };
    fetchPatients();
  }, []);

  const handleTabChange = (tab) => {
    setActiveTab(tab);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === "patient_name") {
      if (value) {
        const [id, patientType] = value.split('-');
        setFormData((prevData) => ({
          ...prevData,
          patient_name: value,
          patient_id: id,
          patient_type: patientType,
        }));
        console.log("Selected patient:", { id, patient_type: patientType });
      } else {
        setFormData((prevData) => ({
          ...prevData,
          patient_name: "",
          patient_id: "",
          patient_type: "",
        }));
      }
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  const handleFileChange = (e) => {
    setFormData({ ...formData, photo: e.target.files[0] });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const formDataToSend = new FormData();
    formDataToSend.append("date", formData.date);
    formDataToSend.append("ipd_opd", formData.ipd_opd);
    formDataToSend.append("patient_name", formData.patient_name);
    formDataToSend.append("remark", formData.remark);
    if (formData.photo) {
      formDataToSend.append("photo", formData.photo);
    }

    try {
      const response = await axios.post("http://localhost:5000/api/lab-reports", formDataToSend, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      const newReport = response.data.report; // Get the new report from the response
      setLabReports((prevReports) => (newReport ? [...prevReports, newReport] : prevReports));
      setFormData({ date: "", ipd_opd: "OPD", patient_name: "", photo: null, remark: "" });
      setError(null);
      setShowSuccessToast(true); // Show success toast
    } catch (error) {
      console.error("Error submitting lab report:", error.response?.data || error.message);
      setError(error.response?.data?.error || "Failed to submit lab report. Please try again.");
    }
  };

  return (
    <Row className="m-0">
      <Col md={2} className="p-0">
        <Sidebar />
      </Col>
      <Col md={10} className="p-4">
        <h5 className="text-white p-3 rounded" style={{ backgroundColor: "#d63384" }}>
          LAB REPORTS
        </h5>

        <Card>
          <Card.Body>
            <Nav variant="tabs" activeKey={activeTab} onSelect={handleTabChange}>
              <Nav.Item>
                <Nav.Link eventKey="add">Add</Nav.Link>
              </Nav.Item>
              <Nav.Item>
                <Nav.Link eventKey="details">Details</Nav.Link>
              </Nav.Item>
            </Nav>

            {error && <div className="alert alert-danger mt-3" role="alert">{error}</div>}

            {activeTab === "add" && (
              <Form onSubmit={handleSubmit} className="mt-3">
                <Row>
                  <Col md={6}>
                    <Form.Label>Date</Form.Label>
                    <Form.Control type="date" name="date" value={formData.date} onChange={handleChange} required />
                  </Col>
                  <Col md={6}>
                    <Form.Label>IPD/OPD</Form.Label>
                    <Form.Select name="ipd_opd" value={formData.ipd_opd} onChange={handleChange}>
                      <option value="OPD">OPD</option>
                      <option value="IPD">IPD</option>
                    </Form.Select>
                  </Col>
                </Row>
                <Row className="mt-3">
                  <Col md={6}>
                    <Form.Label>Patient Name</Form.Label>
                    <Form.Select name="patient_name" value={formData.patient_name} onChange={handleChange} required>
                      <option value="">Select Patient</option>
                      {patients.map((patient) => (
                        <option key={`${patient.id}-${patient.patient_type}`} value={`${patient.id}-${patient.patient_type}`}>
                          {patient.patient_name}
                        </option>
                      ))}
                    </Form.Select>
                  </Col>
                  <Col md={6}>
                    <Form.Label>Photo</Form.Label>
                    <Form.Control type="file" accept="image/*" onChange={handleFileChange} />
                  </Col>
                </Row>
                <Row className="mt-3">
                  <Col md={12}>
                    <Form.Label>Remark</Form.Label>
                    <Form.Control as="textarea" name="remark" value={formData.remark} onChange={handleChange} />
                  </Col>
                </Row>
                <Button variant="success" type="submit" className="mt-3">Submit</Button>
              </Form>
            )}

            {activeTab === "details" && (
              <Table striped bordered hover className="mt-3">
                <thead className="bg-secondary text-white">
                  <tr>
                    <th>#</th>
                    <th>DATE</th>
                    <th>IPD/OPD</th>
                    <th>PATIENT NAME</th>
                    <th>PHOTO/Xray</th>
                    <th>REMARK</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr><td colSpan="6" className="text-center">Loading...</td></tr>
                  ) : labReports.length > 0 ? (
                    labReports.map((item, index) => (
                      <tr key={item.id}>
                        <td>{index + 1}</td>
                        <td>{item.date || "N/A"}</td>
                        <td>{item.ipd_opd || "N/A"}</td>
                        <td>{item.patient_name || "Unknown"}</td>
                        <td>{item.photo ? <img src={`http://localhost:5000${item.photo}`} alt="Patient" style={{ width: "50px" }} /> : "No Image"}</td>
                        <td>{item.remark || "N/A"}</td>
                      </tr>
                    ))
                  ) : (
                    <tr><td colSpan="6" className="text-center">No lab reports found.</td></tr>
                  )}
                </tbody>
              </Table>
            )}

            {/* Toast Container for Success Message */}
            <ToastContainer position="top-center" className="p-3">
              <Toast
                onClose={() => setShowSuccessToast(false)}
                show={showSuccessToast}
                delay={3000}
                autohide
                bg="success"
              >
                <Toast.Body className="text-white">Report added successfully!</Toast.Body>
              </Toast>
            </ToastContainer>
          </Card.Body>
        </Card>
      </Col>
    </Row>
  );
};

export default LabReport;