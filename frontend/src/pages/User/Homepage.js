import React from "react";
import {Container,Row,Col,Button,Card,Carousel, Badge, ListGroup,} from "react-bootstrap";
import { NavLink } from "react-router-dom";

const Homepage = () => {
  return (
    <div>
      {/* Hero Section with Container */}
      <Container
        fluid
        className="bg-primary text-white py-5 mb-0"
        style={{ background: "linear-gradient(135deg, #007bff, #00d4ff)" }}
      >
        <Container className="text-center py-5">
          <h1 className="display-4 fw-bold">Welcome to Our Dental Clinic</h1>
          <p className="lead">Your Smile, Our Priority. Experience Top-Notch Dental Care!</p>
          <NavLink to="/login">
            <Button variant="outline-light" size="lg" className="mt-3 px-4 py-2">
              Book an Appointment
            </Button>
          </NavLink>
        </Container>
      </Container>

      {/* Services Carousel */}
      <Container className="my-5">
        <h2 className="text-center mb-4">Our Services</h2>
        <Carousel className="shadow-sm">
        <Carousel.Item>
            <img
              className="d-block w-100"
              src="/assets/denatl.jpg"
              alt="Dental Implants"
              style={{ maxHeight: "400px", objectFit: "cover" }}
            />
            <Carousel.Caption className="bg-dark bg-opacity-50 rounded">
              <h3>Dental Implants</h3>
              <p>Restore your smile with durable and natural-looking implants.</p>
            </Carousel.Caption>
          </Carousel.Item>
          <Carousel.Item>
            <img
              className="d-block w-100"
              src="/assets/teeth-whiten.jpg"
              alt="Teeth Whitening"
              style={{ maxHeight: "400px", objectFit: "cover" }}
            />
            <Carousel.Caption className="bg-dark bg-opacity-50 rounded">
              <h3>Teeth Whitening</h3>
              <p>Brighten your smile with our safe and effective whitening treatments.</p>
            </Carousel.Caption>
          </Carousel.Item>
          
          <Carousel.Item>
            <img
              className="d-block w-100"
              src="/assets/orthodontic.jpg"
              alt="Orthodontics"
              style={{ maxHeight: "400px", objectFit: "cover" }}
            />
            <Carousel.Caption className="bg-dark bg-opacity-50 rounded">
              <h3>Orthodontics</h3>
              <p>Straighten your teeth with braces or Invisalign options.</p>
            </Carousel.Caption>
          </Carousel.Item>
        </Carousel>
      </Container>

      {/* Features Section */}
      <Container className="my-5">
        <h2 className="text-center mb-4">Why Choose Us?</h2>
        <Row className="text-center">
          <Col md={4} className="mb-4">
            <Card className="shadow-sm border-0 h-100">
              <Card.Body>
                <Card.Title className="text-primary">
                  <span role="img" aria-label="tooth">🦷</span> Expert Dentists
                </Card.Title>
                <Card.Text>Our skilled team delivers world-class dental care.</Card.Text>
              </Card.Body>
            </Card>
          </Col>
          <Col md={4} className="mb-4">
            <Card className="shadow-sm border-0 h-100">
              <Card.Body>
                <Card.Title className="text-primary">
                  <span role="img" aria-label="microscope">🔬</span> Advanced Technology
                </Card.Title>
                <Card.Text>State-of-the-art equipment for precise treatments.</Card.Text>
              </Card.Body>
            </Card>
          </Col>
          <Col md={4} className="mb-4">
            <Card className="shadow-sm border-0 h-100">
              <Card.Body>
                <Card.Title className="text-primary">
                  <span role="img" aria-label="calendar">📅</span> Easy Appointments
                </Card.Title>
                <Card.Text>Book online effortlessly in just a few clicks.</Card.Text>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>

      {/* Testimonials Section */}
      <Container fluid className="bg-light py-5">
        <Container>
          <h2 className="text-center mb-4">What Our Patients Say</h2>
          <Row>
            <Col md={6} className="mb-4">
              <Card className="shadow-sm border-0">
                <Card.Body>
                  <Card.Text>
                    "The staff was so friendly, and my dental cleaning was painless!"
                  </Card.Text>
                  <Card.Footer className="text-muted">
                    - Sarah M. <Badge bg="success" className="ms-2">5 Stars</Badge>
                  </Card.Footer>
                </Card.Body>
              </Card>
            </Col>
            <Col md={6} className="mb-4">
              <Card className="shadow-sm border-0">
                <Card.Body>
                  <Card.Text>
                    "Best dental clinic I’ve been to. Highly recommend their implants!"
                  </Card.Text>
                  <Card.Footer className="text-muted">
                    - John D. <Badge bg="success" className="ms-2">5 Stars</Badge>
                  </Card.Footer>
                </Card.Body>
              </Card>
            </Col>
          </Row>
        </Container>
      </Container>

      {/* Footer Section */}
      <Container fluid className="bg-dark text-white py-4 mt-5">
        <Container>
          <Row>
            <Col md={4} className="mb-3">
              <h5>About Us</h5>
              <p>
                We are a premier dental clinic dedicated to providing exceptional care with a personal touch.
              </p>
            </Col>
            <Col md={4} className="mb-3">
              <h5>Contact Info</h5>
              <ListGroup variant="flush">
                <ListGroup.Item className="bg-dark text-white border-0">
                  Phone: +91 3984983438
                </ListGroup.Item>
                <ListGroup.Item className="bg-dark text-white border-0">
                  Email: info@dentalclinic.com
                </ListGroup.Item>
                <ListGroup.Item className="bg-dark text-white border-0">
                  Address: 123 Pune, Dental City
                </ListGroup.Item>
              </ListGroup>
            </Col>
            <Col md={4} className="text-center">
              <h5>Quick Links</h5>
              <NavLink to="/appointment" className="d-block text-white mb-2 text-decoration-none">
                Book Appointment
              </NavLink>
              <NavLink to="/login" className="d-block text-white text-decoration-none">
                Login
              </NavLink>
            </Col>
          </Row>
        </Container>
      </Container>
    </div>
  );
};

export default Homepage;