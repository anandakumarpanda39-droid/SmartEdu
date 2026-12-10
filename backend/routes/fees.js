const express = require("express");
const fs = require("fs");
const path = require("path");
const jwt = require("jsonwebtoken");

const router = express.Router();
console.log("FEES ROUTES LOADED");
const dataFolder = path.join(__dirname, "../data");
const feesFile = path.join(dataFolder, "fees.json");

if (!fs.existsSync(dataFolder)) {
  fs.mkdirSync(dataFolder, { recursive: true });
}

if (!fs.existsSync(feesFile)) {
  fs.writeFileSync(feesFile, "[]");
}

function getFees() {
  return JSON.parse(fs.readFileSync(feesFile, "utf8") || "[]");
}

function saveFees(fees) {
  fs.writeFileSync(feesFile, JSON.stringify(fees, null, 2));
}

// Verify Admin
function verifyAdmin(req, res, next) {
  const token = req.headers.authorization?.split(" ")[1];

  if (!token) {
    return res.status(401).json({
      success: false,
      message: "Admin token required"
    });
  }

  try {
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET || "smartedu_secret_key"
    );

    if (decoded.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Admin access required"
      });
    }

    req.admin = decoded;
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Invalid admin token"
    });
  }
}

// Add or update student fees
router.post("/set", verifyAdmin, (req, res) => {
  try {
    const { studentId, totalFees, paidAmount } = req.body;

    if (!studentId || totalFees === undefined || paidAmount === undefined) {
      return res.status(400).json({
        success: false,
        message: "Student ID, total fees and paid amount are required"
      });
    }

    const total = Number(totalFees);
    const paid = Number(paidAmount);

    if (
      !Number.isFinite(total) ||
      !Number.isFinite(paid) ||
      total < 0 ||
      paid < 0 ||
      paid > total
    ) {
      return res.status(400).json({
        success: false,
        message: "Enter valid fee amounts"
      });
    }

    const fees = getFees();
    const existingIndex = fees.findIndex(
      fee => String(fee.studentId) === String(studentId)
    );

    const feeRecord = {
      studentId: String(studentId),
      totalFees: total,
      paidAmount: paid,
      remainingAmount: total - paid,
      status: paid === 0 ? "Unpaid" : paid === total ? "Paid" : "Partial",
      updatedAt: new Date().toISOString()
    };

    if (existingIndex >= 0) {
      fees[existingIndex] = feeRecord;
    } else {
      fees.push(feeRecord);
    }

    saveFees(fees);

    res.status(200).json({
      success: true,
      message: "Student fees saved successfully",
      fees: feeRecord
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Could not save fees"
    });
  }
});

// View all student fees
router.get("/", verifyAdmin, (req, res) => {
  try {
    res.json({
      success: true,
      total: getFees().length,
      fees: getFees()
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Could not load fees"
    });
  }
});

module.exports = router;