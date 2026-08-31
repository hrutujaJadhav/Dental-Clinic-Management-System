import React from "react";
import { useNavigate } from "react-router-dom";
import { Card, Button, Container, Row, Col } from "react-bootstrap";

// Specialty list with patient-friendly descriptions and public folder paths
const specialties = [
  {
    name: "Pediatric Dentistry",
    image: "/assets/pediatric-dentistry.jpg",
    description: "Dental care for kids, including cleanings and cavity fillings.",
  },
  
  {
    name: "Orthodontics",
    image: "/assets/orthodontics.jpg",
    description: "Fix crooked teeth or jaw alignment with braces or aligners.",
  },
  {
    name: "Oral Surgery",
    image: "/assets/oral-surgery.jpg",
    description: "Tooth extractions, implants, or jaw surgery.",
  },
  {
    name: "Periodontics",
    image: "/assets/periodontics.jpg",
    description: "Treat gum disease or get gum grafts and implants.",
  },
  {
    name: "Endodontics",
    image: "/assets/endodontics.jpg",
    description: "Root canals to save infected or damaged teeth.",
  },
  {
    name: "Prosthodontics",
    image: "/assets/prosthodontics.jpg",
    description: "Replace or restore teeth with crowns, bridges, or dentures.",
  },
];

const Specialties = () => {
  const navigate = useNavigate();

  return (
    <Container className="text-center my-5">
      <h2 className="mb-4">Select a Specialty</h2>
      <Row>
        {specialties.map((specialty, index) => (
          <Col key={index} md={4} className="mb-4">
            <Card className="shadow-sm">
              <Card.Img
                variant="top"
                src={specialty.image}
                className="p-3"
                style={{ width: "150px", height: "150px", objectFit: "cover" }}
              />
              <Card.Body>
                <Card.Title>{specialty.name}</Card.Title>
                <Card.Text>{specialty.description}</Card.Text>
                <Button variant="primary" onClick={() => navigate(`/booking/${specialty.name}`)}>
                  View Slots
                </Button>
              </Card.Body>
            </Card>
          </Col>
        ))}
      </Row>
    </Container>
  );
};

export default Specialties;