import React, { useState, useEffect, useCallback } from "react";
import { Container, Row, Col, Button, Toast, ToastContainer, Alert } from "react-bootstrap";
import { useParams, useNavigate } from "react-router-dom";
import Calendar from "react-calendar";
import "react-calendar/dist/Calendar.css";

const BookingSlots = () => {
  const navigate = useNavigate();
  const { specialty } = useParams();
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedTime, setSelectedTime] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showToast, setShowToast] = useState(false);
  const [patientName, setPatientName] = useState("Guest");
  const [errorMessage, setErrorMessage] = useState(null);
  const [unavailableDates, setUnavailableDates] = useState([]);

  const fetchUnavailableDates = useCallback(async () => {
    try {
      console.log(`Fetching unavailability for ${specialty}`);
      const response = await fetch(`http://localhost:5000/api/unavailability/${specialty}`);
      console.log("Response status:", response.status);
      if (!response.ok) {
        throw new Error(`HTTP error: ${response.status} - ${response.statusText}`);
      }
      const data = await response.json();
      console.log("Raw API data:", data);
      const dates = data.map((item) => {
        const date = new Date(item.unavailable_date);
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, "0");
        const day = String(date.getDate()).padStart(2, "0");
        const dateStr = `${year}-${month}-${day}`;
        console.log(`Processed date: ${dateStr}`);
        return dateStr;
      });
      setUnavailableDates(dates);
      setLoading(false);
    } catch (error) {
      console.error("Fetch error:", error.message);
      setErrorMessage(`Failed to load availability: ${error.message}`);
      setLoading(false);
    }
  }, [specialty]);

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("user"));
    if (user?.name) {
      setPatientName(user.name);
    }
    fetchUnavailableDates();

    const intervalId = setInterval(() => {
      console.log("Polling for updates...");
      fetchUnavailableDates();
    }, 30000);

    return () => {
      console.log("Cleaning up interval...");
      clearInterval(intervalId);
    };
  }, [specialty, fetchUnavailableDates]);

  const specialtySchedules = {
    Orthodontics: {
      rule: "secondAndLastSunday",
      times: ["9:00 AM", "10:00 AM", "11:00 AM", "1:00 PM"],
      availabilityText: "Doctors are available on the second and last Sunday of every month.",
    },
    "Pediatric Dentistry": {
      rule: "everyDay",
      times: ["10:00 AM", "11:00 AM", "2:00 PM", "3:00 PM"],
      availabilityText: "Doctors are available every day unless marked unavailable by the admin.",
    },
    "Oral Surgery": {
      rule: "everyThursdayAndMonday",
      times: ["8:30 AM", "9:30 AM", "10:30 AM"],
      availabilityText: "Doctors are available every Monday and Thursday.",
    },
    Periodontics: {
      rule: "everyThreeDays",
      times: ["9:00 AM", "10:00 AM", "11:00 AM", "1:00 PM"],
      availabilityText: "Doctors are available every 4th day.",
    },
    Endodontics: {
      rule: "everySundayTuesdayFriday",
      times: ["10:00 AM", "12:00 PM", "2:00 PM", "4:00 PM"],
      availabilityText: "Doctors are available every Sunday, Tuesday, and Friday.",
    },
    Prosthodontics: {
      rule: "everyTenDays",
      times: ["9:00 AM", "11:00 AM", "1:00 PM"],
      availabilityText: "Doctors are available every 8th day.",
    },
  };

  const isSecondOrLastSunday = (date) => {
    const day = date.getDay();
    if (day !== 0) return false;
    const dateNum = date.getDate();
    const month = date.getMonth();
    const year = date.getFullYear();
    const lastDayOfMonth = new Date(year, month + 1, 0).getDate();
    return (dateNum >= 8 && dateNum <= 14) || dateNum > lastDayOfMonth - 7;
  };

  const isDateAvailable = (date) => {
    const today = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    const dateStr = `${year}-${month}-${day}`;

    if (date < today.setHours(0, 0, 0, 0) || unavailableDates.includes(dateStr)) {
      return false;
    }

    const schedule = specialtySchedules[specialty] || { rule: "none", times: [] };
    const dayName = date.toLocaleDateString("en-US", { weekday: "long" });
    const daysSinceToday = Math.floor((date - today) / (1000 * 60 * 60 * 24));

    switch (schedule.rule) {
      case "secondAndLastSunday":
        return isSecondOrLastSunday(date);
      case "everyDay":
        return true;
      case "everyAlternateDay":
        return daysSinceToday % 2 === 0;
      case "everyThursdayAndMonday":
        return dayName === "Thursday" || dayName === "Monday";
      case "everyThreeDays":
        return daysSinceToday % 4 === 0;
      case "everySundayTuesdayFriday":
        return dayName === "Sunday" || dayName === "Tuesday" || dayName === "Friday";
      case "everyTenDays":
        return daysSinceToday % 9 === 0;
      default:
        return false;
    }
  };

  const tileContent = ({ date, view }) => {
    if (view === "month") {
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, "0");
      const day = String(date.getDate()).padStart(2, "0");
      const dateStr = `${year}-${month}-${day}`;
      if (unavailableDates.includes(dateStr)) {
        return (
          <div className="text-center text-danger" style={{ fontSize: "12px" }}>
            Unavailable
          </div>
        );
      }
    }
    return null;
  };

  const timeSlots = specialtySchedules[specialty]?.times || [];
  const availabilityMessage = specialtySchedules[specialty]?.availabilityText || "No availability information available.";

  const handleDateChange = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    const dateStr = `${year}-${month}-${day}`;
    console.log("Selected date:", dateStr);
    setSelectedDate(dateStr);
    setSelectedTime(null);
  };

  const handleConfirmBooking = async () => {
    if (!selectedDate || !selectedTime) {
      alert("Please select a date and time.");
      return;
    }

    setLoading(true);
    setErrorMessage(null);

    const appointmentData = {
      patient_name: patientName,
      specialty,
      date: selectedDate,
      time_slot: selectedTime,
    };

    try {
      const response = await fetch("http://localhost:5000/api/appointments/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(appointmentData),
      });

      if (!response.ok) {
        let errorData;
        try {
          errorData = await response.json();
        } catch (jsonError) {
          throw new Error(`Server responded with status ${response.status}: ${response.statusText}`);
        }
        throw new Error(errorData.error || "Failed to book appointment");
      }

      const data = await response.json();
      console.log("Appointment booked:", data);
      setShowToast(true);

      setTimeout(() => {
        navigate("/");
      }, 2000);
    } catch (error) {
      console.error("Error:", error);
      setErrorMessage(`Failed to book appointment: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const isSelectedDateUnavailable = selectedDate && unavailableDates.includes(selectedDate);

  return (
    <div className="bg-light min-vh-100 d-flex justify-content-center align-items-center">
      <Container className="mt-4">
        <ToastContainer position="top-center" className="p-3">
          <Toast onClose={() => setShowToast(false)} show={showToast} delay={2000} autohide bg="success">
            <Toast.Body className="text-white fw-bold text-center">✅ Appointment Confirmed Successfully!</Toast.Body>
          </Toast>
          <Toast onClose={() => setErrorMessage(null)} show={!!errorMessage} delay={5000} autohide bg="danger">
            <Toast.Body className="text-white fw-bold text-center">{errorMessage}</Toast.Body>
          </Toast>
        </ToastContainer>

        <h3 className="text-center">Book Appointment for {specialty}</h3>
        <p className="text-center mt-2 text-muted">{availabilityMessage}</p>

        <div className="d-flex justify-content-center mt-3">
          {loading ? (
            <p>Loading availability...</p>
          ) : errorMessage ? (
            <Alert variant="danger">{errorMessage}</Alert>
          ) : (
            <Calendar
              onChange={handleDateChange}
              value={selectedDate ? new Date(selectedDate) : null}
              tileDisabled={({ date }) => !isDateAvailable(date)}
              tileContent={tileContent}
              minDate={new Date()}
            />
          )}
        </div>

        {selectedDate ? (
          isSelectedDateUnavailable ? (
            <Alert variant="warning" className="text-center mt-4">
              Doctor is unavailable on this day ({new Date(selectedDate).toLocaleDateString("en-GB")}).
            </Alert>
          ) : (
            <>
              <h5 className="text-center mt-4">Select a Time Slot</h5>
              <Row className="justify-content-center mt-2">
                {timeSlots.map((time, index) => (
                  <Col key={index} xs="auto">
                    <Button
                      variant={selectedTime === time ? "primary" : "outline-secondary"}
                      className="rounded-pill px-3 py-2"
                      onClick={() => setSelectedTime(time)}
                    >
                      {time}
                    </Button>
                  </Col>
                ))}
              </Row>
            </>
          )
        ) : (
          <p className="text-center mt-4">Please select a date to see available time slots.</p>
        )}

        {selectedDate && selectedTime && !isSelectedDateUnavailable && (
          <div className="text-center mt-4">
            <Button variant="success" size="lg" onClick={handleConfirmBooking} disabled={loading}>
              {loading ? "Booking..." : `Confirm Appointment (${selectedDate} at ${selectedTime})`}
            </Button>
          </div>
        )}
      </Container>
    </div>
  );
};

export default BookingSlots;