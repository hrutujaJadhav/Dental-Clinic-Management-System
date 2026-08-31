import React, { useState, useEffect } from "react";
import { Container, Row, Col, Table, Spinner, Alert, Button, Card, Form } from "react-bootstrap";
import axios from "axios";
import { toast } from "react-toastify";
import Sidebar from "../../components/Sidebar";

const OPDTransaction = () => {
  const [transactions, setTransactions] = useState([]);
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [formData, setFormData] = useState({
    patient_id: "",
    patient_type: "",
    date: "",
    note: "",
    total: "",
    paid: "",
    transaction_id: ""
  });

  useEffect(() => {
    fetchTransactions();
    fetchPatients();
  }, []);

  const fetchTransactions = async () => {
    setLoading(true);
    try {
      const response = await axios.get("http://localhost:5000/api/transactions");
      setTransactions(response.data);
    } catch (err) {
      setError("Failed to fetch transactions: " + err.message);
      console.error("Fetch transactions error:", err);
    } finally {
      setLoading(false);
    }
  };

  const fetchPatients = async () => {
    try {
      const response = await axios.get("http://localhost:5000/api/patients");
      setPatients(response.data);
    } catch (err) {
      toast.error("Failed to fetch patients: " + err.message);
      console.error("Fetch patients error:", err);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === "patient_id") {
      if (value) {
        const [id, patientType] = value.split('-');
        setFormData((prevData) => ({
          ...prevData,
          patient_id: id,
          patient_type: patientType
        }));
      } else {
        setFormData((prevData) => ({
          ...prevData,
          patient_id: "",
          patient_type: ""
        }));
      }
    } else {
      setFormData((prevData) => ({
        ...prevData,
        [name]: value
      }));
    }
  };

  const calculatePending = (total, paid) => {
    const t = parseFloat(total) || 0;
    const p = parseFloat(paid) || 0;
    return (t - p).toFixed(2);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const total = parseFloat(formData.total) || 0;
    const paid = parseFloat(formData.paid) || 0;

    if (!formData.transaction_id && !total) {
      toast.error("Total amount is required for new transactions");
      return;
    }

    if (formData.transaction_id && !paid) {
      toast.error("Paid amount is required when adding a payment");
      return;
    }

    try {
      if (formData.transaction_id) {
        // Adding payment to an existing transaction
        const existingTransaction = transactions.find((t) => t.id === parseInt(formData.transaction_id));
        const newPaid = (parseFloat(existingTransaction.paid) || 0) + paid;
        if (newPaid > parseFloat(existingTransaction.total)) {
          toast.error("Total paid amount cannot exceed the total bill");
          return;
        }
        await axios.post("http://localhost:5000/api/add-transaction", {
          ...formData,
          paid: paid
        });
        toast.success("Payment added successfully");
      } else {
        // New transaction
        if (paid > total) {
          toast.error("Paid amount cannot exceed Total amount for new transactions");
          return;
        }
        await axios.post("http://localhost:5000/api/add-transaction", formData);
        toast.success("Transaction added successfully");
      }
      fetchTransactions();
      setFormData({
        patient_id: "",
        patient_type: "",
        date: "",
        note: "",
        total: "",
        paid: "",
        transaction_id: ""
      });
    } catch (err) {
      toast.error("Error processing transaction or payment: " + err.message);
      console.error("Submit error:", err);
    }
  };

  const handleAddPayment = (trx) => {
    const today = new Date();
    const localDate = today.getFullYear() + '-' + 
                     String(today.getMonth() + 1).padStart(2, '0') + '-' + 
                     String(today.getDate()).padStart(2, '0');
    setFormData({
      patient_id: trx.patient_id,
      patient_type: trx.patient_type,
      date: localDate, // Manually format the date in local timezone
      note: "",
      total: "",
      paid: "",
      transaction_id: trx.id
    });
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this transaction?")) return;

    try {
      const response = await axios.delete(`http://localhost:5000/api/delete-transaction/${id}`);
      if (response.status === 200) {
        toast.success("Transaction deleted successfully");
        fetchTransactions();
      }
    } catch (err) {
      toast.error("Error deleting transaction: " + err.message);
      console.error("Delete error:", err);
    }
  };

  // Function to format date manually
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.getFullYear() + '-' + 
           String(date.getMonth() + 1).padStart(2, '0') + '-' + 
           String(date.getDate()).padStart(2, '0');
  };

  return (
    <Container fluid>
      <Row>
        <Col md={2} className="p-0">
          <Sidebar />
        </Col>
        <Col md={10} className="p-4">
          <Card className="shadow-sm">
            <Card.Header className="d-flex justify-content-between align-items-center">
              <h3 className="mb-0">OPD Transactions</h3>
              <Button variant="primary" onClick={fetchTransactions} disabled={loading}>
                {loading ? <Spinner animation="border" size="sm" /> : "Refresh"}
              </Button>
            </Card.Header>
            <Card.Body>
              <Form onSubmit={handleSubmit} className="mb-4">
                <Row>
                  <Col md={4}>
                    <Form.Group>
                      <Form.Label>Patient</Form.Label>
                      <Form.Control
                        as="select"
                        name="patient_id"
                        value={formData.patient_id ? `${formData.patient_id}-${formData.patient_type}` : ""}
                        onChange={handleChange}
                        required
                      >
                        <option value="">Select Patient</option>
                        {patients.map((patient) => (
                          <option key={`${patient.id}-${patient.patient_type}`} value={`${patient.id}-${patient.patient_type}`}>
                            {patient.patient_name}
                          </option>
                        ))}
                      </Form.Control>
                    </Form.Group>
                  </Col>
                  <Col md={4}>
                    <Form.Group>
                      <Form.Label>Date</Form.Label>
                      <Form.Control type="date" name="date" value={formData.date} onChange={handleChange} required />
                    </Form.Group>
                  </Col>
                  <Col md={4}>
                    <Form.Group>
                      <Form.Label>Total</Form.Label>
                      <Form.Control
                        type="number"
                        name="total"
                        value={formData.total}
                        onChange={handleChange}
                        disabled={formData.transaction_id} // Disable total if adding payment
                        required={!formData.transaction_id}
                      />
                    </Form.Group>
                  </Col>
                </Row>
                <Row className="mt-3">
                  <Col md={4}>
                    <Form.Group>
                      <Form.Label>Paid (New Payment)</Form.Label>
                      <Form.Control
                        type="number"
                        name="paid"
                        value={formData.paid}
                        onChange={handleChange}
                        required={formData.transaction_id} // Required when adding payment
                      />
                    </Form.Group>
                  </Col>
                  <Col md={4}>
                    <Form.Group>
                      <Form.Label>Pending</Form.Label>
                      <Form.Control
                        type="number"
                        value={
                          formData.transaction_id
                            ? calculatePending(
                                transactions.find((t) => t.id === parseInt(formData.transaction_id))?.total || 0,
                                (transactions.find((t) => t.id === parseInt(formData.transaction_id))?.paid || 0) + (parseFloat(formData.paid) || 0)
                              )
                            : calculatePending(formData.total, formData.paid)
                        }
                        readOnly
                      />
                    </Form.Group>
                  </Col>
                </Row>
                <Row className="mt-3">
                  <Col md={6}>
                    <Form.Group>
                      <Form.Label>Note</Form.Label>
                      <Form.Control as="textarea" rows={2} name="note" value={formData.note} onChange={handleChange} />
                    </Form.Group>
                  </Col>
                  <Col md={6} className="d-flex align-items-end">
                    <Button variant="success" type="submit">
                      {formData.transaction_id ? "Add Payment" : "Add Transaction"}
                    </Button>
                  </Col>
                </Row>
              </Form>
              {loading ? (
                <Spinner animation="border" role="status" />
              ) : error ? (
                <Alert variant="danger">{error}</Alert>
              ) : (
                <Table striped bordered hover>
                  <thead>
                    <tr>
                      <th>Patient</th>
                      <th>Date</th>
                      <th>Note</th>
                      <th>Total</th>
                      <th>Paid</th>
                      <th>Pending</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {transactions.map((trx) => (
                      <tr key={trx.id}>
                        <td>{trx.patient_name}</td>
                        <td>{formatDate(trx.date)}</td>
                        <td>{trx.note}</td>
                        <td>{trx.total}</td>
                        <td>{trx.paid}</td>
                        <td>{trx.pending}</td>
                        <td>
                          <Button
                            variant="info"
                            size="sm"
                            className="me-2"
                            onClick={() => handleAddPayment(trx)}
                            disabled={parseFloat(trx.pending) <= 0} // Disable if no pending balance
                          >
                            Add Payment
                          </Button>
                          <Button
                            variant="danger"
                            size="sm"
                            onClick={() => handleDelete(trx.id)}
                          >
                            Delete
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default OPDTransaction;