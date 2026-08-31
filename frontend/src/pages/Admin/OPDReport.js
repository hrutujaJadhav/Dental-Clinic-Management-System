import React, { useEffect, useState } from "react";
import axios from "axios";
import { Container, Row, Col, Table, Button, Form, Collapse } from "react-bootstrap";
import { FaTrash, FaFilePdf, FaPlus, FaChevronDown, FaChevronUp } from "react-icons/fa";
import Sidebar from "../../components/Sidebar";

const OPDReport = () => {
  const [reports, setReports] = useState([]);
  const [search, setSearch] = useState("");
  const [expandedRows, setExpandedRows] = useState([]); // Track expanded rows

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/opd-reports");
      setReports(res.data);
    } catch (err) {
      console.error("Error fetching OPD reports:", err);
    }
  };

  const handleDelete = async (opdId) => {
    if (window.confirm("Are you sure you want to delete this OPD transaction?")) {
      try {
        await axios.delete(`http://localhost:5000/api/opd-reports/${opdId}`);
        setReports(reports.filter((report) => report.opd_id !== opdId));
      } catch (err) {
        console.error("Error deleting OPD report:", err);
        alert("Failed to delete OPD report");
      }
    }
  };

  const toggleRow = (opdId) => {
    setExpandedRows((prev) =>
      prev.includes(opdId) ? prev.filter((id) => id !== opdId) : [...prev, opdId]
    );
  };

  return (
    <div className="d-flex">
      {/* Sidebar */}
      <Sidebar />

      {/* Main Content */}
      <div
        style={{
          marginLeft: "250px", // Offset to match sidebar width
          width: "calc(100% - 250px)", // Adjust width to fill remaining space
        }}
      >
        <Container fluid className="p-4">
          {/* Header */}
          <Row className="mb-3">
            <Col>
              <h4 className="bg-danger text-white p-2 rounded text-center">
                OPD TRANSACTION DETAILS
              </h4>
            </Col>
          </Row>

          {/* Navigation Tabs */}
          <Row className="mb-3">
            <Col>
              <div className="d-flex">
                <Button variant="danger" className="me-2">
                  Details
                </Button>
                <Button variant="outline-danger" className="me-2">
                  Between Date
                </Button>
                <Button variant="outline-danger">Pending Payment</Button>
              </div>
            </Col>
          </Row>

          {/* Search Bar */}
          <Row className="mb-3">
            <Col md={4}>
              <Form.Control
                type="text"
                placeholder="Search on Name..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </Col>
          </Row>

          {/* OPD Report Table */}
          <Row>
            <Col>
              <Table bordered hover responsive>
                <thead className="bg-dark text-white text-center">
                  <tr>
                    <th>Date</th>
                    <th>Patient Name</th>
                    <th>Contact</th>
                    <th>Total</th>
                    <th>Payment</th>
                    <th>Discount</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {reports
                    .filter((report) =>
                      report.patient.name.toLowerCase().includes(search.toLowerCase())
                    )
                    .map((report) => (
                      <React.Fragment key={report.opd_id}>
                        {/* Main Row */}
                        <tr className="text-center">
                          <td>{report.opd_date}</td>
                          <td>{report.patient.name}</td>
                          <td>{report.patient.contact}</td>
                          <td>{report.total}</td>
                          <td>{report.payment}</td>
                          <td>{report.discount}</td>
                          <td>
                            <Button
                              variant="primary"
                              size="sm"
                              className="me-1"
                              onClick={() => toggleRow(report.opd_id)}
                            >
                              {expandedRows.includes(report.opd_id) ? (
                                <FaChevronUp />
                              ) : (
                                <FaChevronDown />
                              )}
                            </Button>
                            <Button variant="primary" size="sm" className="me-1">
                              <FaPlus />
                            </Button>
                            <Button
                              variant="danger"
                              size="sm"
                              className="me-1"
                              onClick={() => handleDelete(report.opd_id)}
                            >
                              <FaTrash />
                            </Button>
                            <Button variant="info" size="sm">
                              <FaFilePdf />
                            </Button>
                          </td>
                        </tr>

                        {/* Expanded Row */}
                        <tr>
                          <td colSpan="7">
                            <Collapse in={expandedRows.includes(report.opd_id)}>
                              <div className="p-3">
                                <h6>Patient Details</h6>
                                <p>
                                  <strong>ID:</strong> {report.patient.id} <br />
                                  <strong>Name:</strong> {report.patient.name} <br />
                                  <strong>Contact:</strong> {report.patient.contact}
                                </p>

                                <h6>OPD Transaction Details</h6>
                                <p>
                                  <strong>Date:</strong> {report.opd_date} <br />
                                  <strong>Note:</strong> {report.opd_note} <br />
                                  <strong>Total:</strong> {report.total} <br />
                                  <strong>Payment:</strong> {report.payment} <br />
                                  <strong>Discount:</strong> {report.discount}
                                </p>

                                <h6>Lab Reports</h6>
                                {report.lab_reports.length > 0 ? (
                                  <Table bordered size="sm">
                                    <thead>
                                      <tr>
                                        <th>ID</th>
                                        <th>Date</th>
                                        <th>IPD/OPD</th>
                                        <th>Remark</th>
                                        <th>Patient Type</th>
                                        <th>Photo</th>
                                      </tr>
                                    </thead>
                                    <tbody>
                                      {report.lab_reports.map((lab) => (
                                        <tr key={lab.id}>
                                          <td>{lab.id}</td>
                                          <td>{lab.date}</td>
                                          <td>{lab.ipd_opd}</td>
                                          <td>{lab.remark}</td>
                                          <td>{lab.patient_type}</td>
                                          <td>
                                            {lab.photo ? (
                                              <a href={lab.photo} target="_blank" rel="noopener noreferrer">
                                                View Photo
                                              </a>
                                            ) : (
                                              "--"
                                            )}
                                          </td>
                                        </tr>
                                      ))}
                                    </tbody>
                                  </Table>
                                ) : (
                                  <p>No lab reports available.</p>
                                )}

                                <h6>Treatments</h6>
                                {report.treatments.length > 0 ? (
                                  <Table bordered size="sm">
                                    <thead>
                                      <tr>
                                        <th>ID</th>
                                        <th>Treatment Name</th>
                                        <th>Description</th>
                                        <th>Date</th>
                                        <th>Department</th>
                                      </tr>
                                    </thead>
                                    <tbody>
                                      {report.treatments.map((treatment) => (
                                        <tr key={treatment.id}>
                                          <td>{treatment.id}</td>
                                          <td>{treatment.name}</td>
                                          <td>{treatment.description}</td>
                                          <td>{treatment.date}</td>
                                          <td>{treatment.department}</td>
                                        </tr>
                                      ))}
                                    </tbody>
                                  </Table>
                                ) : (
                                  <p>No treatments available.</p>
                                )}
                              </div>
                            </Collapse>
                          </td>
                        </tr>
                      </React.Fragment>
                    ))}
                </tbody>
              </Table>
            </Col>
          </Row>
        </Container>
      </div>
    </div>
  );
};

export default OPDReport;