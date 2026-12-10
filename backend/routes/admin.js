const express = require("express");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const fs = require("fs");
const path = require("path");

require("dotenv").config();

const router = express.Router();
console.log("ADMIN ROUTES LOADED");

const dataFolder = path.join(__dirname, "..", "data");
const usersFile = path.join(dataFolder, "users.json");
const studentsFile = path.join(dataFolder, "students.json");
const teachersFile = path.join(dataFolder, "teachers.json");

const JWT_SECRET = process.env.JWT_SECRET || "smartedu_secret_key";

// Create teachers.json if it does not exist
if (!fs.existsSync(dataFolder)) {
  fs.mkdirSync(dataFolder, { recursive: true });
}

if (!fs.existsSync(teachersFile)) {
  fs.writeFileSync(teachersFile, "[]");
}

function readTeachers() {
  return JSON.parse(fs.readFileSync(teachersFile, "utf8") || "[]");
}

function saveTeachers(teachers) {
  fs.writeFileSync(teachersFile, JSON.stringify(teachers, null, 2));
}

// Admin Login
router.post("/login", (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required"
      });
    }

    const adminEmail = process.env.ADMIN_EMAIL;
    const adminPassword = process.env.ADMIN_PASSWORD;

    if (!adminEmail || !adminPassword) {
      return res.status(500).json({
        success: false,
        message: "Admin credentials are not configured in .env"
      });
    }

    if (
      email.toLowerCase() !== adminEmail.toLowerCase() ||
      password !== adminPassword
    ) {
      return res.status(401).json({
        success: false,
        message: "Invalid admin email or password"
      });
    }

    const token = jwt.sign(
      { email: adminEmail, role: "admin" },
      JWT_SECRET,
      { expiresIn: "1d" }
    );

    res.json({
      success: true,
      message: "Admin login successful",
      token,
      admin: {
        email: adminEmail,
        role: "admin"
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Admin login failed"
    });
  }
});

// Verify Admin
function verifyAdmin(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({
      success: false,
      message: "Admin token required"
    });
  }

  try {
    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, JWT_SECRET);

    if (decoded.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Admin access only"
      });
    }

    req.admin = decoded;
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired token"
    });
  }
}

// Create Teacher Account (Admin only)
router.post("/teachers", verifyAdmin, async (req, res) => {
  try {
    const { name, email, password, subject } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Name, email and password are required"
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Password must contain at least 6 characters"
      });
    }

    const teachers = readTeachers();

    const existingTeacher = teachers.find(
      teacher => teacher.email.toLowerCase() === email.toLowerCase()
    );

    if (existingTeacher) {
      return res.status(409).json({
        success: false,
        message: "Teacher email already exists"
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newTeacher = {
      id: Date.now().toString(),
      name,
      email: email.toLowerCase(),
      password: hashedPassword,
      subject: subject || "",
      createdAt: new Date().toISOString()
    };

    teachers.push(newTeacher);
    saveTeachers(teachers);

    res.status(201).json({
      success: true,
      message: "Teacher account created successfully",
      teacher: {
        id: newTeacher.id,
        name: newTeacher.name,
        email: newTeacher.email,
        subject: newTeacher.subject
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to create teacher account"
    });
  }
});

// Get All Teachers (Admin only)
router.get("/teachers", verifyAdmin, (req, res) => {
  try {
    const teachers = readTeachers();

    const safeTeachers = teachers.map(teacher => ({
      id: teacher.id,
      name: teacher.name,
      email: teacher.email,
      subject: teacher.subject,
      createdAt: teacher.createdAt
    }));

    res.json({
      success: true,
      teachers: safeTeachers
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to load teachers"
    });
  }
});

// Admin Dashboard
router.get("/dashboard", verifyAdmin, (req, res) => {
  try {
    let students = [];
    let users = [];

    if (fs.existsSync(studentsFile)) {
      students = JSON.parse(fs.readFileSync(studentsFile, "utf8") || "[]");
    }

    if (fs.existsSync(usersFile)) {
      users = JSON.parse(fs.readFileSync(usersFile, "utf8") || "[]");
    }

    if (!Array.isArray(students)) students = [];
    if (!Array.isArray(users)) users = [];

    res.json({
      success: true,
      message: "Admin dashboard data loaded",
      dashboard: {
        totalStudents: students.length,
        totalRegisteredUsers: users.length,
        totalTeachers: readTeachers().length,
        totalCourses: 6
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to load dashboard data"
    });
  }
});

module.exports = router;