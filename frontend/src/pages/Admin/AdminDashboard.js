import React, { useEffect, useState } from 'react';
import { Container, Row, Col, Table, Form, Button, Badge, Modal } from 'react-bootstrap';
import Sidebar from '../../components/Sidebar';

const AdminDashboard = () => {
    const [queue, setQueue] = useState([]);
    const [search, setSearch] = useState('');
    const [show, setShow] = useState(false);
    const [newPatient, setNewPatient] = useState({ name: '', address: '', visit_number: '', date: '' });

    useEffect(() => {
        fetchQueue();
    }, []);

    const fetchQueue = async () => {
        try {
            const response = await fetch('http://localhost:5000/api/queue');
            const data = await response.json();
            setQueue(data);
        } catch (error) {
            console.error("Failed to fetch queue", error);
        }
    };

    const handleAddPatient = async () => {
        const { name, address, visit_number, date } = newPatient;

        if (!name.trim() || !address.trim() || !visit_number.trim() || !date.trim()) {
            alert("All fields are required!");
            return;
        }

        try {
            const response = await fetch('http://localhost:5000/api/queue', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name: name.trim(),
                    address: address.trim(),
                    visit_number: visit_number.trim(),
                    date: date.trim()
                })
            });

            const result = await response.json();

            if (response.ok) {
                alert("Patient added successfully!");
                setShow(false);
                setNewPatient({ name: '', address: '', visit_number: '', date: '' });
                fetchQueue(); 
            } else {
                alert(result.message || "Failed to add patient.");
            }
        } catch (error) {
            console.error("Error adding patient", error);
            alert("Something went wrong. Please try again.");
        }
    };

    return (
        <Container fluid>
            <Row>
                {/* Sidebar Column */}
                <Col md={2} className="p-0">
                    <Sidebar />
                </Col>

                {/* Main Content Column */}
                <Col md={10} className="p-4 main-content">
                    <div className="d-flex justify-content-between align-items-center mb-3">
                        <h4>Dashboard</h4>
                        <Badge bg="danger">Admin</Badge>
                    </div>

                    <div className="alert alert-danger text-danger p-3">
                        <h5 className="mb-0">Patient Registration</h5>
                    </div>

                    <div className="d-flex justify-content-between mb-3">
                        <Button variant="primary" onClick={() => setShow(true)}>
                            + Add Patient
                        </Button>
                        <Form.Control 
                            type="text" 
                            placeholder="Search by Name..." 
                            style={{ maxWidth: '300px' }}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>

                    <Table striped bordered hover className="text-center">
                        <thead className="bg-dark text-white">
                            <tr>
                                <th>#</th>
                                <th>Name</th>
                                <th>Address</th>
                                <th>Visit Number</th>
                                <th>Date</th>
                            </tr>
                        </thead>
                        <tbody>
                            {queue.length > 0 ? (
                                queue
                                    .filter(item => item.name.toLowerCase().includes(search.toLowerCase()))
                                    .map((item, index) => (
                                        <tr key={index}>
                                            <td>{index + 1}</td>
                                            <td>{item.name}</td>
                                            <td>{item.address}</td>
                                            <td>{item.visit_number}</td>
                                            <td>{new Date(item.date).toLocaleDateString()}</td>
                                        </tr>
                                    ))
                            ) : (
                                <tr>
                                    <td colSpan="5" className="text-muted">No patients found</td>
                                </tr>
                            )}
                        </tbody>
                    </Table>

                    {/* Modal for Adding Patient */}
                    <Modal show={show} onHide={() => setShow(false)} centered>
                        <Modal.Header closeButton>
                            <Modal.Title>Add Patient</Modal.Title>
                        </Modal.Header>
                        <Modal.Body>
                            <Form>
                                <Form.Group className="mb-3">
                                    <Form.Label>Name</Form.Label>
                                    <Form.Control 
                                        type="text" 
                                        value={newPatient.name} 
                                        onChange={(e) => setNewPatient({ ...newPatient, name: e.target.value })} 
                                    />
                                </Form.Group>
                                <Form.Group className="mb-3">
                                    <Form.Label>Address</Form.Label>
                                    <Form.Control 
                                        type="text" 
                                        value={newPatient.address} 
                                        onChange={(e) => setNewPatient({ ...newPatient, address: e.target.value })} 
                                    />
                                </Form.Group>
                                <Form.Group className="mb-3">
                                    <Form.Label>Visit Number</Form.Label>
                                    <Form.Control 
                                        type="number" 
                                        value={newPatient.visit_number} 
                                        onChange={(e) => setNewPatient({ ...newPatient, visit_number: e.target.value })} 
                                    />
                                </Form.Group>
                                <Form.Group className="mb-3">
                                    <Form.Label>Date</Form.Label>
                                    <Form.Control 
                                        type="date" 
                                        value={newPatient.date} 
                                        onChange={(e) => setNewPatient({ ...newPatient, date: e.target.value })} 
                                    />
                                </Form.Group>
                            </Form>
                        </Modal.Body>
                        <Modal.Footer>
                            <Button variant="secondary" onClick={() => setShow(false)}>Close</Button>
                            <Button variant="primary" onClick={handleAddPatient}>Add Patient</Button>
                        </Modal.Footer>
                    </Modal>
                </Col>
            </Row>
        </Container>
    );
};

export default AdminDashboard;