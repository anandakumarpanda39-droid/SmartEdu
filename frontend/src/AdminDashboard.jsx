import { useEffect, useState } from "react";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

const getToken = () => localStorage.getItem("smartedu_admin_token");

const authHeaders = () => {
  const token = getToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
};

function AdminDashboard() {
  const [dashboard, setDashboard] = useState({
    totalStudents: 0,
    totalRegisteredUsers: 0,
    totalCourses: 0,
  });

  const [students, setStudents] = useState([]);
  const [studentForm, setStudentForm] = useState({
    name: "",
    email: "",
    phone: "",
    course: "",
    address: "",
  });

  const [editingStudentId, setEditingStudentId] = useState(null);
  const [studentMessage, setStudentMessage] = useState("");
  const [studentError, setStudentError] = useState("");
  const [savingStudent, setSavingStudent] = useState(false);

  const [fees, setFees] = useState([]);
  const [studentId, setStudentId] = useState("");
  const [totalFees, setTotalFees] = useState("");
  const [paidAmount, setPaidAmount] = useState("");
  const [feeMessage, setFeeMessage] = useState("");
  const [feeError, setFeeError] = useState("");
  const [savingFees, setSavingFees] = useState(false);

  const [payments, setPayments] = useState([]);
  const [paymentError, setPaymentError] = useState("");
  const [downloadingId, setDownloadingId] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const readResponse = async (response) => {
    const text = await response.text();

    try {
      return JSON.parse(text);
    } catch {
      throw new Error("Server valid JSON response deuni.");
    }
  };

  const checkToken = () => {
    if (!getToken()) {
      setError("Admin login required. Please login again.");
      return false;
    }
    return true;
  };

  // LOAD DASHBOARD
  const loadDashboard = async () => {
    if (!checkToken()) {
      setLoading(false);
      return;
    }

    try {
      const response = await fetch(`${API}/api/admin/dashboard`, {
        headers: { ...authHeaders() },
      });

      const data = await readResponse(response);

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to load dashboard");
      }

      setDashboard(data.dashboard);
      setError("");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // LOAD STUDENTS
  const loadStudents = async () => {
    if (!checkToken()) return;

    try {
      const response = await fetch(`${API}/api/students`, {
        headers: { ...authHeaders() },
      });

      const data = await readResponse(response);

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to load students");
      }

      setStudents(data.students || []);
      setStudentError("");
    } catch (err) {
      setStudentError(err.message);
    }
  };

  // LOAD FEES
  const loadFees = async () => {
    if (!checkToken()) return;

    try {
      const response = await fetch(`${API}/api/fees`, {
        headers: { ...authHeaders() },
      });

      const data = await readResponse(response);

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to load fees");
      }

      setFees(data.fees || []);
      setFeeError("");
    } catch (err) {
      setFeeError(err.message);
    }
  };

  // LOAD PAYMENTS
  const loadPayments = async () => {
    if (!checkToken()) return;

    try {
      const response = await fetch(`${API}/api/payments`, {
        headers: { ...authHeaders() },
      });

      const data = await readResponse(response);

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to load payments");
      }

      setPayments(data.payments || []);
      setPaymentError("");
    } catch (err) {
      setPaymentError(err.message);
    }
  };

  // DOWNLOAD PDF RECEIPT
  const downloadReceipt = async (payment) => {
    if (!checkToken()) return;

    try {
      setDownloadingId(payment.id);
      setPaymentError("");

      const response = await fetch(
        `${API}/api/payments/${payment.id}/receipt/pdf`,
        {
          method: "GET",
          headers: { ...authHeaders() },
        }
      );

      if (!response.ok) {
        const data = await readResponse(response);
        throw new Error(data.message || "PDF download failed");
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = url;
      link.download = `SmartEdu-Receipt-${payment.id}.pdf`;

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.URL.revokeObjectURL(url);
    } catch (err) {
      setPaymentError(err.message);
    } finally {
      setDownloadingId(null);
    }
  };

  // STUDENT FORM CHANGE
  const handleStudentChange = (e) => {
    setStudentForm({
      ...studentForm,
      [e.target.name]: e.target.value,
    });
  };

  // RESET STUDENT FORM
  const resetStudentForm = () => {
    setStudentForm({
      name: "",
      email: "",
      phone: "",
      course: "",
      address: "",
    });

    setEditingStudentId(null);
  };

  // ADD OR UPDATE STUDENT
  const saveStudent = async (e) => {
    e.preventDefault();

    setStudentMessage("");
    setStudentError("");

    if (!checkToken()) return;

    if (
      !studentForm.name.trim() ||
      !studentForm.email.trim() ||
      !studentForm.phone.trim() ||
      !studentForm.course.trim()
    ) {
      setStudentError("Please fill all required student details.");
      return;
    }

    try {
      setSavingStudent(true);

      const isEditing = editingStudentId !== null;

      const url = isEditing
        ? `${API}/api/students/${editingStudentId}`
        : `${API}/api/students`;

      const response = await fetch(url, {
        method: isEditing ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
          ...authHeaders(),
        },
        body: JSON.stringify(studentForm),
      });

      const data = await readResponse(response);

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to save student");
      }

      setStudentMessage(
        isEditing
          ? "Student updated successfully!"
          : "Student added successfully!"
      );

      resetStudentForm();
      await loadStudents();
      await loadDashboard();
    } catch (err) {
      setStudentError(err.message);
    } finally {
      setSavingStudent(false);
    }
  };

  // EDIT STUDENT
  const editStudent = (student) => {
    setStudentForm({
      name: student.name || "",
      email: student.email || "",
      phone: student.phone || "",
      course: student.course || "",
      address: student.address || "",
    });

    setEditingStudentId(student.id);
    setStudentMessage("");
    setStudentError("");

    document.getElementById("student-management")?.scrollIntoView({
      behavior: "smooth",
    });
  };

  // DELETE STUDENT
  const deleteStudent = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this student?"
    );

    if (!confirmDelete) return;
    if (!checkToken()) return;

    setStudentMessage("");
    setStudentError("");

    try {
      const response = await fetch(`${API}/api/students/${id}`, {
        method: "DELETE",
        headers: { ...authHeaders() },
      });

      const data = await readResponse(response);

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to delete student");
      }

      setStudentMessage("Student deleted successfully!");

      await loadStudents();
      await loadDashboard();
    } catch (err) {
      setStudentError(err.message);
    }
  };

  // SAVE STUDENT FEES
  const saveFees = async (e) => {
    e.preventDefault();

    setFeeMessage("");
    setFeeError("");

    if (!checkToken()) return;

    if (!studentId.trim() || totalFees === "" || paidAmount === "") {
      setFeeError("Please fill all fee details.");
      return;
    }

    if (
      Number(totalFees) < 0 ||
      Number(paidAmount) < 0 ||
      Number(paidAmount) > Number(totalFees)
    ) {
      setFeeError("Paid amount cannot be greater than total fees.");
      return;
    }

    try {
      setSavingFees(true);

      const response = await fetch(`${API}/api/fees/set`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...authHeaders(),
        },
        body: JSON.stringify({
          studentId: studentId.trim(),
          totalFees: Number(totalFees),
          paidAmount: Number(paidAmount),
        }),
      });

      const data = await readResponse(response);

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Could not save fees");
      }

      setFeeMessage("Student fees saved successfully!");

      setStudentId("");
      setTotalFees("");
      setPaidAmount("");

      await loadFees();
    } catch (err) {
      setFeeError(err.message);
    } finally {
      setSavingFees(false);
    }
  };

  // REFRESH ALL DATA
  const refreshAll = () => {
    loadDashboard();
    loadStudents();
    loadFees();
    loadPayments();
  };

  useEffect(() => {
    loadDashboard();
    loadStudents();
    loadFees();
    loadPayments();
  }, []);

  const money = (amount) =>
    `₹${Number(amount || 0).toLocaleString("en-IN")}`;

  return (
    <div className="admin-dashboard-page">
      <div className="admin-dashboard-container">

        {/* HEADER */}
        <header className="admin-welcome-banner">
          <div>
            <span className="admin-eyebrow">
              SMARTEDU ADMINISTRATION
            </span>
            <h1>Admin Dashboard</h1>
            <p>
              Manage your students, courses and fee records from one place.
            </p>
          </div>
          <div className="admin-banner-icon">🎓</div>
        </header>

        {/* OVERVIEW */}
        <div className="admin-dashboard-toolbar">
          <div>
            <h2>Overview</h2>
            <p>Here is what's happening in your institution.</p>
          </div>

          <button
            className="admin-refresh-btn"
            onClick={refreshAll}
            disabled={loading}
          >
            ↻ {loading ? "Refreshing..." : "Refresh Dashboard"}
          </button>
        </div>

        {loading && (
          <div className="admin-info-message">
            Loading dashboard data...
          </div>
        )}

        {error && (
          <div className="admin-error-message">{error}</div>
        )}

        <div className="admin-stats-grid">
          <div className="admin-stat-card stat-blue">
            <div className="admin-stat-top">
              <span>Total Students</span>
              <div className="admin-stat-icon">👨‍🎓</div>
            </div>
            <h3>{dashboard.totalStudents}</h3>
            <p>Students in the system</p>
          </div>

          <div className="admin-stat-card stat-purple">
            <div className="admin-stat-top">
              <span>Registered Users</span>
              <div className="admin-stat-icon">👥</div>
            </div>
            <h3>{dashboard.totalRegisteredUsers}</h3>
            <p>Total registered accounts</p>
          </div>

          <div className="admin-stat-card stat-green">
            <div className="admin-stat-top">
              <span>Total Courses</span>
              <div className="admin-stat-icon">📚</div>
            </div>
            <h3>{dashboard.totalCourses}</h3>
            <p>Available learning courses</p>
          </div>
        </div>

        {/* STUDENT MANAGEMENT */}
        <section
          className="admin-panel-card"
          id="student-management"
          style={{ marginTop: "30px" }}
        >
          <div className="admin-section-heading">
            <div>
              <span className="admin-section-kicker">STUDENT RECORDS</span>
              <h2>Student Management</h2>
              <p>Add, update and delete student details.</p>
            </div>
            <div className="admin-section-icon">👨‍🎓</div>
          </div>

          <form className="admin-fees-form" onSubmit={saveStudent}>
            <div className="admin-form-field">
              <label>Student Name *</label>
              <input
                name="name"
                value={studentForm.name}
                onChange={handleStudentChange}
                placeholder="Enter student name"
                required
              />
            </div>

            <div className="admin-form-field">
              <label>Email *</label>
              <input
                name="email"
                type="email"
                value={studentForm.email}
                onChange={handleStudentChange}
                placeholder="Enter email"
                required
              />
            </div>

            <div className="admin-form-field">
              <label>Phone *</label>
              <input
                name="phone"
                value={studentForm.phone}
                onChange={handleStudentChange}
                placeholder="Enter phone number"
                required
              />
            </div>

            <div className="admin-form-field">
              <label>Course *</label>
              <input
                name="course"
                value={studentForm.course}
                onChange={handleStudentChange}
                placeholder="Example: C Programming"
                required
              />
            </div>

            <div className="admin-form-field">
              <label>Address</label>
              <input
                name="address"
                value={studentForm.address}
                onChange={handleStudentChange}
                placeholder="Enter address"
              />
            </div>

            <button
              type="submit"
              className="admin-save-fees-btn"
              disabled={savingStudent}
            >
              {savingStudent
                ? "Saving Student..."
                : editingStudentId !== null
                  ? "Update Student"
                  : "＋ Add Student"}
            </button>

            {editingStudentId !== null && (
              <button
                type="button"
                className="admin-refresh-btn"
                onClick={resetStudentForm}
              >
                Cancel Edit
              </button>
            )}
          </form>

          {studentMessage && (
            <div className="admin-success-message">
              ✓ {studentMessage}
            </div>
          )}

          {studentError && (
            <div className="admin-error-message">
              {studentError}
            </div>
          )}

          <div
            className="admin-section-heading"
            style={{ marginTop: "30px" }}
          >
            <div>
              <h2>All Students</h2>
              <p>Registered student details.</p>
            </div>
            <div className="admin-record-count">
              {students.length} Students
            </div>
          </div>

          <div className="admin-table-wrapper">
            <table className="admin-fees-table">
              <thead>
                <tr>
                  <th>Student ID</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Course</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {students.map((student) => (
                  <tr key={student.id}>
                    <td>{student.id}</td>
                    <td>{student.name}</td>
                    <td>{student.email}</td>
                    <td>{student.phone}</td>
                    <td>{student.course}</td>
                    <td>
                      <button
                        type="button"
                        onClick={() => editStudent(student)}
                        style={{
                          padding: "7px 12px",
                          margin: "3px",
                          background: "#4f46e5",
                          color: "white",
                          border: "none",
                          borderRadius: "6px",
                          cursor: "pointer",
                        }}
                      >
                        Edit
                      </button>

                      <button
                        type="button"
                        onClick={() => deleteStudent(student.id)}
                        style={{
                          padding: "7px 12px",
                          margin: "3px",
                          background: "#dc2626",
                          color: "white",
                          border: "none",
                          borderRadius: "6px",
                          cursor: "pointer",
                        }}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}

                {students.length === 0 && (
                  <tr>
                    <td colSpan="6" className="admin-empty-records">
                      No students found. Add your first student above.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* FEES MANAGEMENT */}
        <section className="admin-panel-card">
          <div className="admin-section-heading">
            <div>
              <span className="admin-section-kicker">FINANCE</span>
              <h2>Fees Management</h2>
              <p>Set and update student fee details.</p>
            </div>
            <div className="admin-section-icon">💳</div>
          </div>

          <form className="admin-fees-form" onSubmit={saveFees}>
            <div className="admin-form-field">
              <label htmlFor="admin-student-id">Student ID</label>
              <input
                id="admin-student-id"
                value={studentId}
                onChange={(e) => setStudentId(e.target.value)}
                placeholder="Enter student ID"
                required
              />
            </div>

            <div className="admin-form-field">
              <label htmlFor="admin-total-fees">Total Fees (₹)</label>
              <input
                id="admin-total-fees"
                type="number"
                min="0"
                value={totalFees}
                onChange={(e) => setTotalFees(e.target.value)}
                placeholder="Enter total fees"
                required
              />
            </div>

            <div className="admin-form-field">
              <label htmlFor="admin-paid-amount">Paid Amount (₹)</label>
              <input
                id="admin-paid-amount"
                type="number"
                min="0"
                value={paidAmount}
                onChange={(e) => setPaidAmount(e.target.value)}
                placeholder="Enter paid amount"
                required
              />
            </div>

            <button
              type="submit"
              className="admin-save-fees-btn"
              disabled={savingFees}
            >
              {savingFees ? "Saving Fees..." : "＋ Save Student Fees"}
            </button>
          </form>

          {feeMessage && (
            <div className="admin-success-message">
              ✓ {feeMessage}
            </div>
          )}

          {feeError && (
            <div className="admin-error-message">{feeError}</div>
          )}
        </section>

        {/* FEES RECORDS */}
        <section className="admin-panel-card admin-records-panel">
          <div className="admin-section-heading">
            <div>
              <span className="admin-section-kicker">STUDENT FINANCE</span>
              <h2>Student Fees Records</h2>
              <p>Review total fees, payments and pending balances.</p>
            </div>
            <div className="admin-record-count">
              {fees.length} Records
            </div>
          </div>

          <div className="admin-table-wrapper">
            <table className="admin-fees-table">
              <thead>
                <tr>
                  <th>Student ID</th>
                  <th>Total Fees</th>
                  <th>Paid Amount</th>
                  <th>Remaining</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {fees.map((fee) => (
                  <tr key={fee.studentId}>
                    <td className="admin-student-id">{fee.studentId}</td>
                    <td>{money(fee.totalFees)}</td>
                    <td>{money(fee.paidAmount)}</td>
                    <td>{money(fee.remainingAmount)}</td>
                    <td>
                      <span
                        className={`admin-status-badge ${
                          fee.status === "Paid"
                            ? "status-paid"
                            : fee.status === "Partial"
                              ? "status-partial"
                              : "status-unpaid"
                        }`}
                      >
                        {fee.status}
                      </span>
                    </td>
                  </tr>
                ))}

                {fees.length === 0 && (
                  <tr>
                    <td colSpan="5" className="admin-empty-records">
                      No fees records found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* PAYMENT HISTORY AND PDF RECEIPTS */}
        <section className="admin-panel-card admin-records-panel">
          <div className="admin-section-heading">
            <div>
              <span className="admin-section-kicker">PAYMENT RECORDS</span>
              <h2>Payment History</h2>
              <p>View payments and download fee receipts.</p>
            </div>
            <div className="admin-record-count">
              {payments.length} Payments
            </div>
          </div>

          {paymentError && (
            <div className="admin-error-message">{paymentError}</div>
          )}

          <div className="admin-table-wrapper">
            <table className="admin-fees-table">
              <thead>
                <tr>
                  <th>Receipt No.</th>
                  <th>Student ID</th>
                  <th>Amount</th>
                  <th>Method</th>
                  <th>Date</th>
                  <th>Status</th>
                  <th>Receipt</th>
                </tr>
              </thead>

              <tbody>
                {payments.map((payment) => (
                  <tr key={payment.id}>
                    <td>{payment.receiptNo || `SMARTEDU-${payment.id}`}</td>
                    <td>{payment.studentId}</td>
                    <td>{money(payment.amount)}</td>
                    <td>{payment.paymentMethod}</td>
                    <td>{payment.paymentDate}</td>
                    <td>{payment.paymentStatus || "Success"}</td>
                    <td>
                      <button
                        type="button"
                        onClick={() => downloadReceipt(payment)}
                        disabled={downloadingId === payment.id}
                        style={{
                          padding: "8px 12px",
                          background: "#4f46e5",
                          color: "white",
                          border: "none",
                          borderRadius: "6px",
                          cursor: "pointer",
                        }}
                      >
                        {downloadingId === payment.id
                          ? "Downloading..."
                          : "⬇ Download PDF"}
                      </button>
                    </td>
                  </tr>
                ))}

                {payments.length === 0 && (
                  <tr>
                    <td colSpan="7" className="admin-empty-records">
                      No payment records found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* FOOTER */}
        <footer className="admin-dashboard-footer">
          SmartEdu Administration Panel
          <span>Designed &amp; Developed by Amanda Kumar Panda</span>
        </footer>

      </div>
    </div>
  );
}

export default AdminDashboard;