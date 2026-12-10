const express = require("express");
const fs = require("fs");
const path = require("path");
const jwt = require("jsonwebtoken");
const PDFDocument = require("pdfkit");

const router = express.Router();

console.log("PAYMENTS ROUTES LOADED");
router.get("/test-pdf", (req, res) => {
  res.send("PDF ROUTE IS WORKING");
});
const dataFolder = path.join(__dirname, "../data");
const feesFile = path.join(dataFolder, "fees.json");
const paymentsFile = path.join(dataFolder, "payments.json");

if (!fs.existsSync(dataFolder)) {
  fs.mkdirSync(dataFolder, { recursive: true });
}

if (!fs.existsSync(paymentsFile)) {
  fs.writeFileSync(paymentsFile, "[]");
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

function getPayments() {
  return JSON.parse(fs.readFileSync(paymentsFile, "utf8") || "[]");
}

function savePayments(payments) {
  fs.writeFileSync(paymentsFile, JSON.stringify(payments, null, 2));
}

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

// Record cash or offline payment
router.post("/cash", verifyAdmin, (req, res) => {
  try {
    const { studentId, amount, paymentDate, note } = req.body;
    const paymentAmount = Number(amount);

    if (
      !studentId ||
      !Number.isFinite(paymentAmount) ||
      paymentAmount <= 0 ||
      !paymentDate
    ) {
      return res.status(400).json({
        success: false,
        message: "Student ID, valid amount and payment date are required"
      });
    }

    const fees = getFees();

    const feeIndex = fees.findIndex(
      fee => String(fee.studentId) === String(studentId)
    );

    if (feeIndex === -1) {
      return res.status(404).json({
        success: false,
        message: "Student fee record not found"
      });
    }

    const fee = fees[feeIndex];

    if (paymentAmount > Number(fee.remainingAmount)) {
      return res.status(400).json({
        success: false,
        message: "Payment cannot exceed remaining fees"
      });
    }

    const receiptNo = "SMARTEDU-" + Date.now().toString();

    const payment = {
      id: Date.now().toString(),
      receiptNo,
      studentId: String(studentId),
      amount: paymentAmount,
      paymentMethod: "Cash",
      paymentDate,
      paymentStatus: "Success",
      note: note || "",
      recordedBy: req.admin.email || "Admin",
      createdAt: new Date().toISOString()
    };

    fee.paidAmount = Number(fee.paidAmount) + paymentAmount;
    fee.remainingAmount = Number(fee.totalFees) - fee.paidAmount;
    fee.status = fee.remainingAmount === 0 ? "Paid" : "Partial";
    fee.updatedAt = new Date().toISOString();

    const payments = getPayments();
    payments.push(payment);

    saveFees(fees);
    savePayments(payments);

    res.status(201).json({
      success: true,
      message: "Cash payment recorded successfully",
      payment,
      updatedFees: fee
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Could not record payment"
    });
  }
});

// Get all payment records
router.get("/", verifyAdmin, (req, res) => {
  try {
    const payments = getPayments();

    res.json({
      success: true,
      total: payments.length,
      payments
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Could not load payments"
    });
  }
});

// Get student's current fee status
router.get("/student/:studentId/status", verifyAdmin, (req, res) => {
  try {
    const fees = getFees();

    const fee = fees.find(
      item => String(item.studentId) === String(req.params.studentId)
    );

    if (!fee) {
      return res.status(404).json({
        success: false,
        message: "Student fee record not found"
      });
    }

    res.json({
      success: true,
      feeStatus: fee
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Could not load fee status"
    });
  }
});

// Download PDF receipt
router.get("/:id/receipt/pdf", verifyAdmin, (req, res) => {
  try {
    const payments = getPayments();

    const payment = payments.find(
      item => String(item.id) === String(req.params.id)
    );

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: "Payment receipt not found"
      });
    }

    const fees = getFees();

    const fee = fees.find(
      item => String(item.studentId) === String(payment.studentId)
    );

    const doc = new PDFDocument({ margin: 50 });

    const filename = `SmartEdu-Receipt-${payment.id}.pdf`;

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="${filename}"`
    );

    doc.pipe(res);

    doc.fontSize(26).fillColor("#4338ca")
      .text("SmartEdu", { align: "center" });

    doc.moveDown(0.5);
    doc.fontSize(12).fillColor("#555555")
      .text("STUDENT FEE PAYMENT RECEIPT", { align: "center" });

    doc.moveDown(1.5);
    doc.strokeColor("#4338ca").lineWidth(2)
      .moveTo(50, doc.y).lineTo(545, doc.y).stroke();

    doc.moveDown(1.5);

    const details = [
      ["Receipt Number", payment.receiptNo || `SMARTEDU-${payment.id}`],
      ["Payment ID", payment.id],
      ["Student ID", payment.studentId],
      ["Amount Paid", `Rs. ${Number(payment.amount).toLocaleString("en-IN")}`],
      ["Payment Method", payment.paymentMethod],
      ["Payment Date", payment.paymentDate],
      ["Payment Status", payment.paymentStatus || "Success"],
      ["Total Fees", fee ? `Rs. ${fee.totalFees}` : "Not available"],
      ["Total Paid", fee ? `Rs. ${fee.paidAmount}` : "Not available"],
      ["Remaining Amount", fee ? `Rs. ${fee.remainingAmount}` : "Not available"],
      ["Fee Status", fee ? fee.status : "Unknown"],
      ["Recorded By", payment.recordedBy || "Admin"]
    ];

    details.forEach(([label, value]) => {
      doc.font("Helvetica-Bold").fontSize(11).fillColor("#222222")
        .text(`${label}:`, 60, doc.y, { continued: true });

      doc.font("Helvetica").fillColor("#444444")
        .text(` ${value}`);
      doc.moveDown(0.8);
    });

    if (payment.note) {
      doc.moveDown();
      doc.font("Helvetica-Bold").text("Note:");
      doc.font("Helvetica").text(payment.note);
    }

    doc.moveDown(2);
    doc.strokeColor("#cccccc").lineWidth(1)
      .moveTo(50, doc.y).lineTo(545, doc.y).stroke();

    doc.moveDown();
    doc.fontSize(10).fillColor("#666666")
      .text("Thank you for choosing SmartEdu.", { align: "center" });

    doc.end();

  } catch (error) {
    if (!res.headersSent) {
      res.status(500).json({
        success: false,
        message: "Could not generate PDF receipt"
      });
    }
  }
});

// Get payment receipt in JSON format
router.get("/:id/receipt", verifyAdmin, (req, res) => {
  try {
    const payments = getPayments();

    const payment = payments.find(
      item => String(item.id) === String(req.params.id)
    );

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: "Payment receipt not found"
      });
    }

    const fees = getFees();

    const fee = fees.find(
      item => String(item.studentId) === String(payment.studentId)
    );

    const receipt = {
      receiptNo: payment.receiptNo || "SMARTEDU-" + payment.id,
      paymentId: payment.id,
      studentId: payment.studentId,
      amountPaid: payment.amount,
      paymentMethod: payment.paymentMethod,
      paymentDate: payment.paymentDate,
      paymentStatus: payment.paymentStatus || "Success",
      note: payment.note || "",
      recordedBy: payment.recordedBy || "Admin",
      totalFees: fee ? fee.totalFees : null,
      totalPaid: fee ? fee.paidAmount : null,
      remainingAmount: fee ? fee.remainingAmount : null,
      feeStatus: fee ? fee.status : "Unknown"
    };

    res.json({
      success: true,
      message: "Payment receipt loaded successfully",
      receipt
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Could not generate receipt"
    });
  }
});

module.exports = router;