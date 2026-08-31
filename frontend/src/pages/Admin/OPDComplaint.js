import React, { useState, useEffect } from "react";
import { Form, Button, Table, Row, Col, Card, Nav, Toast, ToastContainer } from "react-bootstrap";
import axios from "axios";
import Sidebar from "../../components/Sidebar";

const OPDComplaint = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [complaints, setComplaints] = useState([]);
  const [patients, setPatients] = useState([]);
  const [activeTab, setActiveTab] = useState("add");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [filteredComplaints, setFilteredComplaints] = useState([]);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState("");
  const [toastVariant, setToastVariant] = useState("success");

  const [newComplaint, setNewComplaint] = useState({
    patient_id: "",
    patient_type: "",
    prescription_no: "",
    complaint_text: "",
    follow_up_date: "",
  });

  useEffect(() => {
    fetchComplaints();
    fetchPatients();
  }, []);

  const fetchComplaints = async () => {
    try {
      const response = await axios.get("http://localhost:5000/api/opd-complaints");
      setComplaints(response.data);
    } catch (error) {
      console.error("Error fetching complaints:", error.response?.data || error.message);
      setToastMessage(error.response?.data?.error || "Failed to fetch complaints");
      setToastVariant("danger");
      setShowToast(true);
    }
  };

  const fetchPatients = async () => {
    try {
      const response = await axios.get("http://localhost:5000/api/opd-complaints/patients");
      setPatients(response.data);
    } catch (error) {
      console.error("Error fetching patients:", error.response?.data || error.message);
      setToastMessage(error.response?.data?.error || "Failed to fetch patients");
      setToastVariant("danger");
      setShowToast(true);
    }
  };

  const handleTabChange = (tab) => setActiveTab(tab);

  const handleFilterByDate = () => {
    const filteredData = complaints.filter((item) => {
      const complaintDate = new Date(item.date_time);
      return complaintDate >= new Date(fromDate) && complaintDate <= new Date(toDate);
    });
    setFilteredComplaints(filteredData);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    if (name === "patient_id") {
      if (value) {
        const [id, patientType] = value.split('-');
        setNewComplaint({
          ...newComplaint,
          patient_id: id,
          patient_type: patientType
        });
        console.log("Selected patient:", { id, patient_type: patientType });
      } else {
        setNewComplaint({
          ...newComplaint,
          patient_id: "",
          patient_type: ""
        });
      }
    } else {
      setNewComplaint({ ...newComplaint, [name]: value });
    }
  };

  const handleSaveComplaint = async () => {
    try {
      const { patient_id, patient_type, ...rest } = newComplaint;
      const id = patient_id.split('-')[0]; // Extract id from composite value
      const payload = { patient_id: id, patient_type, ...rest };
      const response = await axios.post("http://localhost:5000/api/opd-complaints", payload);
      setToastMessage(response.data.message);
      setToastVariant("success");
      setShowToast(true);
      setNewComplaint({
        patient_id: "",
        patient_type: "",
        prescription_no: "",
        complaint_text: "",
        follow_up_date: ""
      });
      fetchComplaints(); // Refresh the complaints list
    } catch (error) {
      console.error("Error saving complaint:", error.response?.data || error.message);
      setToastMessage(error.response?.data?.error || "Failed to save complaint");
      setToastVariant("danger");
      setShowToast(true);
    }
  };

  return (
    <Row className="m-0">
      <Col md={2} className="p-0">
        <Sidebar />
      </Col>

      <Col md={10} className="p-4">
        <h5 className="text-white p-3 rounded" style={{ backgroundColor: "#d63384" }}>
          OPD : COMPLAINTS TREATMENT DETAILS
        </h5>

        <ToastContainer position="top-center" className="p-3">
          <Toast onClose={() => setShowToast(false)} show={showToast} delay={3000} autohide bg={toastVariant}>
            <Toast.Body className="text-white">{toastMessage}</Toast.Body>
          </Toast>
        </ToastContainer>

        <Card>
          <Card.Body>
            <Nav variant="tabs" activeKey={activeTab} onSelect={handleTabChange}>
              <Nav.Item>
                <Nav.Link eventKey="add">ADD</Nav.Link>
              </Nav.Item>
              <Nav.Item>
                <Nav.Link eventKey="details">Details</Nav.Link>
              </Nav.Item>
              <Nav.Item>
                <Nav.Link eventKey="betweenDate">Between Date</Nav.Link>
              </Nav.Item>
            </Nav>

            {activeTab === "add" && (
              <Form className="mt-4">
                <Row>
                  <Col md={6}>
                    <Form.Group>
                      <Form.Label>Patient Name</Form.Label>
                      <Form.Select
                        name="patient_id"
                        value={newComplaint.patient_id ? `${newComplaint.patient_id}-${newComplaint.patient_type}` : ""}
                        onChange={handleInputChange}
                      >
                        <option value="">Select Patient</option>
                        {patients.map((patient) => (
                          <option key={`${patient.id}-${patient.patient_type}`} value={`${patient.id}-${patient.patient_type}`}>
                            {patient.patient_name}
                          </option>
                        ))}
                      </Form.Select>
                    </Form.Group>
                  </Col>
                  <Col md={6}>
                    <Form.Group>
                      <Form.Label>Prescription No</Form.Label>
                      <Form.Control
                        type="text"
                        name="prescription_no"
                        placeholder="Enter prescription number"
                        value={newComplaint.prescription_no}
                        onChange={handleInputChange}
                      />
                    </Form.Group>
                  </Col>
                </Row>

                <Row className="mt-3">
                  <Col md={6}>
                    <Form.Group>
                      <Form.Label>Complaint</Form.Label>
                      <Form.Control
                        as="textarea"
                        rows={3}
                        name="complaint_text"
                        placeholder="Enter complaint details"
                        value={newComplaint.complaint_text}
                        onChange={handleInputChange}
                      />
                    </Form.Group>
                  </Col>
                  <Col md={6}>
                    <Form.Group>
                      <Form.Label>Follow-up Date</Form.Label>
                      <Form.Control
                        type="date"
                        name="follow_up_date"
                        value={newComplaint.follow_up_date}
                        onChange={handleInputChange}
                      />
                    </Form.Group>
                  </Col>
                </Row>

                <Button variant="success" className="mt-3" onClick={handleSaveComplaint}>
                  Save Complaint
                </Button>
              </Form>
            )}

            {activeTab === "details" && (
              <>
                <Row className="mt-3">
                  <Col md={6}>
                    <Form.Control
                      type="text"
                      placeholder="Search On Name..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </Col>
                </Row>

                <Table striped bordered hover className="mt-4">
                  <thead className="bg-secondary text-white">
                    <tr>
                      <th>#</th>
                      <th>PATIENT NAME</th>
                      <th>PRESCRIPTION NO</th>
                      <th>COMPLAINT</th>
                      <th>FOLLOW UP DATE</th>
                    </tr>
                  </thead>
                  <tbody>
                    {complaints
                      .filter(item => item.patient_name.toLowerCase().includes(searchTerm.toLowerCase()))
                      .map((item, index) => (
                        <tr key={`${item.id}-${item.patient_type}`}>
                          <td>{index + 1}</td>
                          <td>{item.patient_name}</td>
                          <td>{item.prescription_no}</td>
                          <td>{item.treatments}</td>
                          <td>{item.follow_up_date}</td>
                        </tr>
                      ))}
                  </tbody>
                </Table>
              </>
            )}

            {activeTab === "betweenDate" && (
              <>
                <Row className="mt-3">
                  <Col md={3}>
                    <Form.Group>
                      <Form.Label>From Date</Form.Label>
                      <Form.Control
                        type="date"
                        value={fromDate}
                        onChange={(e) => setFromDate(e.target.value)}
                      />
                    </Form.Group>
                  </Col>
                  <Col md={3}>
                    <Form.Group>
                      <Form.Label>To Date</Form.Label>
                      <Form.Control
                        type="date"
                        value={toDate}
                        onChange={(e) => setToDate(e.target.value)}
                      />
                    </Form.Group>
                  </Col>
                  <Col md={2} className="d-flex align-items-end">
                    <Button variant="primary" onClick={handleFilterByDate}>
                      Filter
                    </Button>
                  </Col>
                </Row>

                <Table striped bordered hover className="mt-4">
                  <thead className="bg-secondary text-white">
                    <tr>
                      <th>#</th>
                      <th>PATIENT NAME</th>
                      <th>PRESCRIPTION NO</th>
                      <th>COMPLAINT</th>
                      <th>FOLLOW UP DATE</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredComplaints.map((item, index) => (
                      <tr key={`${item.id}-${item.patient_type}`}>
                        <td>{index + 1}</td>
                        <td>{item.patient_name}</td>
                        <td>{item.prescription_no}</td>
                        <td>{item.treatments}</td>
                        <td>{item.follow_up_date}</td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              </>
            )}
          </Card.Body>
        </Card>
      </Col>
    </Row>
  );
};

export default OPDComplaint;