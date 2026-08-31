import React from "react";
import { Container, Row, Col, Card } from "react-bootstrap";
import { FaTooth, FaSmile, FaTeethOpen, FaToothbrush, FaUserMd, FaPlusCircle } from "react-icons/fa";

const services = [
  { id: 1, title: "General Checkup", icon: <FaUserMd />, description: "Routine checkups to maintain your oral health." },
  { id: 2, title: "Teeth Whitening", icon: <FaSmile />, description: "Brighten your smile with professional whitening treatments." },
  { id: 3, title: "Root Canal Treatment", icon: <FaTooth />, description: "Pain-free root canal treatments to save your natural tooth." },
  { id: 4, title: "Braces & Orthodontics", icon: <FaTeethOpen />, description: "Straighten misaligned teeth with modern braces." },
//   { id: 5, title: "Pediatric Dentistry", icon: <FaToothbrush />, description: "Special dental care for children and teens." },
  { id: 6, title: "Emergency Dental Care", icon: <FaPlusCircle />, description: "Immediate assistance for dental emergencies." },
];

const Services = () => {
  return (
    <Container className="mt-5">
      <h2 className="text-center mb-4">Our Services</h2>
      <Row>
        {services.map((service) => (
          <Col key={service.id} md={4} className="mb-4">
            <Card className="text-center shadow-sm p-3">
              <Card.Body>
                <div className="service-icon text-primary" style={{ fontSize: "2rem" }}>
                  {service.icon}
                </div>
                <Card.Title className="mt-3">{service.title}</Card.Title>
                <Card.Text>{service.description}</Card.Text>
              </Card.Body>
            </Card>
          </Col>
        ))}
      </Row>
    </Container>
  );
};

export default Services;
