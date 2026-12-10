const express = require("express");
const fs = require("fs");
const path = require("path");
const jwt = require("jsonwebtoken");

const router = express.Router();

const JWT_SECRET = process.env.JWT_SECRET || "smartedu_secret_key";

const dataFolder = path.join(__dirname, "..", "data");
const studentsFile = path.join(dataFolder, "students.json");

if (!fs.existsSync(dataFolder)) {
  fs.mkdirSync(dataFolder, { recursive: true });
}

if (!fs.existsSync(studentsFile)) {
  fs.writeFileSync(studentsFile, "[]");
}

// ADMIN TOKEN VERIFICATION
function verifyAdmin(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({
      success: false,
      message: "Admin token required"
    });
  }

  const token = authHeader.split(" ")[1];

  try {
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
      message: "Invalid or expired admin token"
    });
  }
}

// FILE HELPERS
const getStudents = () => {
  return JSON.parse(fs.readFileSync(studentsFile, "utf8"));
};

const saveStudents = (students) => {
  fs.writeFileSync(studentsFile, JSON.stringify(students, null, 2));
};

// TEST API
router.get("/test", (req, res) => {
  res.json({
    success: true,
    message: "Student API working successfully"
  });
});

// GET ALL STUDENTS - ADMIN ONLY
router.get("/", verifyAdmin, (req, res) => {
  try {
    res.json({
      success: true,
      students: getStudents()
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Could not fetch students"
    });
  }
});

// ADD STUDENT - ADMIN ONLY
router.post("/", verifyAdmin, (req, res) => {
  try {
    const { name, email, phone, course, address } = req.body;

    if (!name?.trim() || !email?.trim() || !phone?.trim() || !course?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Name, email, phone and course are required"
      });
    }

    const students = getStudents();

    const cleanEmail = email.trim().toLowerCase();

    const existingStudent = students.find(
      student => student.email?.toLowerCase() === cleanEmail
    );

    if (existingStudent) {
      return res.status(409).json({
        success: false,
        message: "Student email already exists"
      });
    }

    const newStudent = {
      id: Date.now().toString(),
      name: name.trim(),
      email: cleanEmail,
      phone: phone.trim(),
      course: course.trim(),
      address: (address || "").trim(),
      createdAt: new Date().toISOString()
    };

    students.push(newStudent);
    saveStudents(students);

    res.status(201).json({
      success: true,
      message: "Student added successfully",
      student: newStudent
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Could not add student"
    });
  }
});

// UPDATE STUDENT - ADMIN ONLY
router.put("/:id", verifyAdmin, (req, res) => {
  try {
    const students = getStudents();

    const index = students.findIndex(
      student => student.id === req.params.id
    );

    if (index === -1) {
      return res.status(404).json({
        success: false,
        message: "Student not found"
      });
    }

    const { name, email, phone, course, address } = req.body;

    if (!name?.trim() || !email?.trim() || !phone?.trim() || !course?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Name, email, phone and course are required"
      });
    }

    const cleanEmail = email.trim().toLowerCase();

    const duplicateEmail = students.find(
      (student, i) =>
        i !== index && student.email?.toLowerCase() === cleanEmail
    );

    if (duplicateEmail) {
      return res.status(409).json({
        success: false,
        message: "Student email already exists"
      });
    }

    students[index] = {
      ...students[index],
      name: name.trim(),
      email: cleanEmail,
      phone: phone.trim(),
      course: course.trim(),
      address: (address || "").trim()
    };

    saveStudents(students);

    res.json({
      success: true,
      message: "Student updated successfully",
      student: students[index]
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Could not update student"
    });
  }
});

// DELETE STUDENT - ADMIN ONLY
router.delete("/:id", verifyAdmin, (req, res) => {
  try {
    const students = getStudents();

    const updatedStudents = students.filter(
      student => student.id !== req.params.id
    );

    if (updatedStudents.length === students.length) {
      return res.status(404).json({
        success: false,
        message: "Student not found"
      });
    }

    saveStudents(updatedStudents);

    res.json({
      success: true,
      message: "Student deleted successfully"
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Could not delete student"
    });
  }
});

module.exports = router;