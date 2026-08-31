// backend/routes/auth.js
const express = require("express");
const router = express.Router();
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const db = require("../db");

const JWT_SECRET = "1a2bb3ccc4dddd1a2bb3ccc4dddd";

router.post("/login", async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: "Please enter all fields" });
  }

  try {
    // Check admins table first
    let query = "SELECT * FROM admins WHERE email = ?";
    db.query(query, [email], async (err, adminResults) => {
      if (err) return res.status(500).json({ message: "Database error" });

      if (adminResults.length > 0) {
        const admin = adminResults[0];
        const isMatch = await bcrypt.compare(password, admin.password);
        if (!isMatch) return res.status(400).json({ message: "Invalid credentials" });

        const token = jwt.sign({ id: admin.id, email: admin.email, isAdmin: true }, JWT_SECRET, {
          expiresIn: "1d",
        });
        return res.json({ token, user: { id: admin.id, email: admin.email, isAdmin: true } });
      }

      // Check users table if not an admin
      query = "SELECT * FROM users WHERE email = ?";
      db.query(query, [email], async (err, userResults) => {
        if (err) return res.status(500).json({ message: "Database error" });
        if (userResults.length === 0) {
          return res.status(400).json({ message: "User not found" });
        }

        const user = userResults[0];
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(400).json({ message: "Invalid credentials" });

        const token = jwt.sign({ id: user.id, email: user.email, isAdmin: false }, JWT_SECRET, {
          expiresIn: "1d",
        });
        res.json({
          token,
          user: { id: user.id, name: user.name, email: user.email, isAdmin: false },
        });
      });
    });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

router.post("/register", async (req, res) => {
  const { name, email, password, contactNumber } = req.body;

  if (!name || !email || !password || !contactNumber) {
    return res.status(400).json({ message: "Please enter all fields" });
  }

  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    const query = "INSERT INTO users (name, email, password, contact_number) VALUES (?, ?, ?, ?)";

    db.query(query, [name, email, hashedPassword, contactNumber], (err, results) => {
      if (err) {
        if (err.code === "ER_DUP_ENTRY") {
          return res.status(400).json({ message: "Email already registered" });
        }
        return res.status(500).json({ message: "Database error" });
      }

      const user = { id: results.insertId, email };
      const token = jwt.sign({ id: user.id, email: user.email, isAdmin: false }, JWT_SECRET, {
        expiresIn: "1d",
      });

      res.status(201).json({ message: "User registered successfully", token, user });
    });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

const authMiddleware = (req, res, next) => {
  const token = req.header("Authorization")?.replace("Bearer ", "");
  if (!token) return res.status(401).json({ message: "Access denied" });

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    res.status(400).json({ message: "Invalid token" });
  }
};

router.get("/profile", authMiddleware, (req, res) => {
  res.json({ message: "Access granted", user: req.user });
});

module.exports = router;