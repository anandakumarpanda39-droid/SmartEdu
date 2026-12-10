const express = require("express");
const fs = require("fs");
const path = require("path");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");

require("dotenv").config();

const router = express.Router();

const dataFolder = path.join(__dirname, "..", "data");
const attendanceFile = path.join(dataFolder, "attendance.json");
const studentsFile = path.join(dataFolder, "students.json");
const teachersFile = path.join(dataFolder, "teachers.json");
const notificationsFile = path.join(dataFolder, "notifications.json");

const JWT_SECRET = process.env.JWT_SECRET || "smartedu_secret_key";

// Create required files
if (!fs.existsSync(dataFolder)) {
  fs.mkdirSync(dataFolder, { recursive: true });
}

if (!fs.existsSync(attendanceFile)) {
  fs.writeFileSync(attendanceFile, "[]");
}

function getAttendance() {
  return JSON.parse(fs.readFileSync(attendanceFile, "utf8") || "[]");
}

function saveAttendance(data) {
  fs.writeFileSync(attendanceFile, JSON.stringify(data, null, 2));
}

function getStudents() {
  if (!fs.existsSync(studentsFile)) return [];
  return JSON.parse(fs.readFileSync(studentsFile, "utf8") || "[]");
}

function getTeachers() {
  if (!fs.existsSync(teachersFile)) return [];
  return JSON.parse(fs.readFileSync(teachersFile, "utf8") || "[]");
}

// TEST MODE: SMS and WhatsApp notifications
if (!fs.existsSync(notificationsFile)) {
  fs.writeFileSync(notificationsFile, "[]");
}

function createAbsentNotifications(student, date, teacher) {
  const notifications = JSON.parse(
    fs.readFileSync(notificationsFile, "utf8") || "[]"
  );

  const parentPhone = student.parentPhone || "";

  const message =
    `Dear Parent, your child ${student.name} was marked ABSENT on ${date}. - SmartEdu`;

  const channels = ["SMS", "WhatsApp"];

  const newNotifications = channels.map(channel => ({
    id: Date.now().toString() + channel,
    studentId: student.id,
    studentName: student.name,
    parentPhone: parentPhone,
    channel,
    message,
    status: "TEST MODE - Not Sent",
    teacherName: teacher.name,
    date,
    createdAt: new Date().toISOString()
  }));

  notifications.push(...newNotifications);

  fs.writeFileSync(
    notificationsFile,
    JSON.stringify(notifications, null, 2)
  );

  return newNotifications;
}
// Teacher Authentication
function verifyTeacher(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({
      success: false,
      message: "Teacher token required"
    });
  }

  try {
    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, JWT_SECRET);

    if (decoded.role !== "teacher") {
      return res.status(403).json({
        success: false,
        message: "Teacher access only"
      });
    }

    req.teacher = decoded;
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired teacher token"
    });
  }
}

// TEACHER LOGIN
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required"
      });
    }

    const teachers = getTeachers();

    const teacher = teachers.find(
      t => t.email.toLowerCase() === email.toLowerCase()
    );

    if (!teacher) {
      return res.status(401).json({
        success: false,
        message: "Invalid teacher email or password"
      });
    }

    const passwordMatch = await bcrypt.compare(
      password,
      teacher.password
    );

    if (!passwordMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid teacher email or password"
      });
    }

    const token = jwt.sign(
      {
        id: teacher.id,
        email: teacher.email,
        name: teacher.name,
        role: "teacher"
      },
      JWT_SECRET,
      { expiresIn: "1d" }
    );

    res.json({
      success: true,
      message: "Teacher login successful",
      token,
      teacher: {
        id: teacher.id,
        name: teacher.name,
        email: teacher.email,
        subject: teacher.subject
      }
    });
  } catch (error) {
    console.error("Teacher login error:", error);
    res.status(500).json({
      success: false,
      message: "Teacher login failed"
    });
  }
});

// TEST API
router.get("/test", (req, res) => {
  res.json({
    success: true,
    message: "Attendance API working successfully"
  });
});

// GET STUDENTS FOR TEACHER
router.get("/students", verifyTeacher, (req, res) => {
  res.json({
    success: true,
    students: getStudents()
  });
});

// GET ALL ATTENDANCE FOR TEACHER
router.get("/", verifyTeacher, (req, res) => {
  res.json({
    success: true,
    attendance: getAttendance()
  });
});

// MARK ONE STUDENT'S ATTENDANCE
router.post("/mark", verifyTeacher, (req, res) => {
  try {
    const { studentId, date, status } = req.body;

    if (!studentId || !date || !status) {
      return res.status(400).json({
        success: false,
        message: "Student ID, date and status are required"
      });
    }

    if (!["Present", "Absent"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Status must be Present or Absent"
      });
    }

    const student = getStudents().find(
      s => String(s.id) === String(studentId)
    );

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found"
      });
    }

    const records = getAttendance();

    const existingIndex = records.findIndex(
      r => String(r.studentId) === String(studentId) && r.date === date
    );

    const record = {
      studentId: student.id,
      studentName: student.name,
      date,
      status,
      teacherId: req.teacher.id,
      teacherName: req.teacher.name
    };

    if (existingIndex !== -1) {
      records[existingIndex] = record;
    } else {
      records.push(record);
    }

    saveAttendance(records);

    res.status(201).json({
      success: true,
      message: "Attendance saved successfully",
      attendance: record
    });
  } catch (error) {
    console.error("Attendance error:", error);
    res.status(500).json({
      success: false,
      message: "Could not save attendance"
    });
  }
});

// BULK MARK ATTENDANCE
router.post("/bulk", verifyTeacher, (req, res) => {
  try {
    const { date, attendance } = req.body;

    if (!date || !Array.isArray(attendance) || attendance.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Date and attendance list are required"
      });
    }

    const students = getStudents();
    const records = getAttendance();

    const updatedRecords = [];

    for (const item of attendance) {
      const { studentId, status } = item;

      if (!studentId || !["Present", "Absent"].includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Every student needs a valid ID and status"
        });
      }

      const student = students.find(
        s => String(s.id) === String(studentId)
      );

      if (!student) {
        return res.status(404).json({
          success: false,
          message: `Student not found: ${studentId}`
        });
      }

      const record = {
        studentId: student.id,
        studentName: student.name,
        date,
        status,
        teacherId: req.teacher.id,
        teacherName: req.teacher.name
      };

      const existingIndex = records.findIndex(
        r =>
          String(r.studentId) === String(studentId) &&
          r.date === date
      );

      if (existingIndex !== -1) {
        records[existingIndex] = record;
      } else {
        records.push(record);
      }

      updatedRecords.push(record);
    }

    saveAttendance(records);
    const generatedNotifications = [];

for (const record of updatedRecords) {
  if (record.status === "Absent") {
    const student = students.find(
      s => String(s.id) === String(record.studentId)
    );

    if (student) {
      const newNotifications = createAbsentNotifications(
        student,
        date,
        req.teacher
      );

      generatedNotifications.push(...newNotifications);
    }
  }
}

    res.status(200).json({
      success: true,
      message: "Bulk attendance saved successfully",
      totalMarked: updatedRecords.length,
      totalNotifications: generatedNotifications.length,
notifications: generatedNotifications,
      attendance: updatedRecords
    });

  } catch (error) {
    console.error("Bulk attendance error:", error);

    res.status(500).json({
      success: false,
      message: "Could not save bulk attendance"
    });
  }
});
// GET ATTENDANCE BY DATE
router.get("/date/:date", verifyTeacher, (req, res) => {
  const records = getAttendance().filter(
    r => r.date === req.params.date
  );

  res.json({
    success: true,
    attendance: records
  });
});

// GET STUDENT ATTENDANCE
router.get("/student/:studentId", verifyTeacher, (req, res) => {
  const records = getAttendance().filter(
    r => String(r.studentId) === req.params.studentId
  );

  res.json({
    success: true,
    attendance: records
  });
});

// GET PARENT NOTIFICATIONS
router.get("/notifications", verifyTeacher, (req, res) => {
  try {
    if (!fs.existsSync(notificationsFile)) {
      return res.json({
        success: true,
        total: 0,
        notifications: []
      });
    }

    const notifications = JSON.parse(
      fs.readFileSync(notificationsFile, "utf8") || "[]"
    );

    res.json({
      success: true,
      total: notifications.length,
      notifications
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Could not load notifications"
    });
  }
});
module.exports = router;