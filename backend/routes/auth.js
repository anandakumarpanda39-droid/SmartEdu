console.log("AUTH ROUTES LOADED");

const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const fs = require("fs");
const path = require("path");

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || "smartedu_secret_key";

const dataFolder = path.join(__dirname, "..", "data");
const usersFile = path.join(dataFolder, "users.json");
const progressFile = path.join(dataFolder, "progress.json");

// Create data folder and files
if (!fs.existsSync(dataFolder)) {
  fs.mkdirSync(dataFolder, { recursive: true });
}

if (!fs.existsSync(usersFile)) {
  fs.writeFileSync(usersFile, "[]");
}

if (!fs.existsSync(progressFile)) {
  fs.writeFileSync(progressFile, "{}");
}

const getUsers = () =>
  JSON.parse(fs.readFileSync(usersFile, "utf8"));

const getProgress = () =>
  JSON.parse(fs.readFileSync(progressFile, "utf8"));

const saveProgress = (data) =>
  fs.writeFileSync(progressFile, JSON.stringify(data, null, 2));

// TEST API
router.get("/test", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Auth API working successfully"
  });
});

// AUTHENTICATION MIDDLEWARE
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers.authorization;
  const token = authHeader && authHeader.split(" ")[1];

  if (!token) {
    return res.status(401).json({
      success: false,
      message: "Login required"
    });
  }

  jwt.verify(token, JWT_SECRET, (error, user) => {
    if (error) {
      return res.status(403).json({
        success: false,
        message: "Invalid or expired token"
      });
    }

    req.user = user;
    next();
  });
};

// SIGNUP API
router.post("/signup", async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "All fields are required"
      });
    }

    const users = getUsers();

    const existingUser = users.find(
      user => user.email.toLowerCase() === email.toLowerCase()
    );

    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "Email already registered"
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = {
      id: Date.now().toString(),
      name,
      email,
      password: hashedPassword
    };

    users.push(newUser);

    fs.writeFileSync(usersFile, JSON.stringify(users, null, 2));

    const token = jwt.sign({ id: newUser.id }, JWT_SECRET);

    res.status(201).json({
      success: true,
      message: "Signup successful",
      token,
      user: {
        id: newUser.id,
        name: newUser.name,
        email: newUser.email
      }
    });
  } catch (error) {
    console.error("Signup error:", error);

    res.status(500).json({
      success: false,
      message: "Signup failed"
    });
  }
});

// LOGIN API
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required"
      });
    }

    const users = getUsers();

    const user = users.find(
      user => user.email.toLowerCase() === email.toLowerCase()
    );

    if (!user) {
      return res.status(400).json({
        success: false,
        message: "User not found"
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(400).json({
        success: false,
        message: "Invalid password"
      });
    }

    const token = jwt.sign({ id: user.id }, JWT_SECRET);

    res.json({
      success: true,
      message: "Login successful",
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email
      }
    });
  } catch (error) {
    console.error("Login error:", error);

    res.status(500).json({
      success: false,
      message: "Login failed"
    });
  }
});

// GET STUDENT LEARNING PROGRESS
router.get("/progress", authenticateToken, (req, res) => {
  try {
    const progress = getProgress();
    const studentProgress = progress[req.user.id] || {};

    res.json({
      success: true,
      progress: studentProgress
    });
  } catch (error) {
    console.error("Get progress error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to get learning progress"
    });
  }
});

// SAVE STUDENT LEARNING PROGRESS
router.put("/progress", authenticateToken, (req, res) => {
  try {
    const { courseId, completedLessons } = req.body;

    if (
      courseId === undefined ||
      !Array.isArray(completedLessons) ||
      !completedLessons.every(
        lesson => Number.isInteger(lesson) && lesson >= 0
      )
    ) {
      return res.status(400).json({
        success: false,
        message: "Valid courseId and completedLessons are required"
      });
    }

    const progress = getProgress();

    if (!progress[req.user.id]) {
      progress[req.user.id] = {};
    }

    progress[req.user.id][String(courseId)] = {
      completedLessons,
      updatedAt: new Date().toISOString()
    };

    saveProgress(progress);

    res.json({
      success: true,
      message: "Learning progress saved successfully",
      progress: progress[req.user.id][String(courseId)]
    });
  } catch (error) {
    console.error("Save progress error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to save learning progress"
    });
  }
});

module.exports = router;