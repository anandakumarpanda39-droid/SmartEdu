import { useEffect, useState } from 'react'
import './App.css'
import CourseLearning from './courselearning'
import AdminLogin from './AdminLogin'
import AdminDashboard from './AdminDashboard'

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000'

const courses = [
  {
    id: 1,
    title: 'C Programming',
    icon: '💻',
    description: 'Learn programming fundamentals and problem solving.',
    level: 'Beginner',
    duration: '6 Weeks'
  },
  {
    id: 2,
    title: 'Python Programming',
    icon: '🐍',
    description: 'Learn Python from basics to advanced concepts.',
    level: 'Beginner',
    duration: '8 Weeks'
  },
  {
    id: 3,
    title: 'Java Programming',
    icon: '☕',
    description: 'Learn Java and Object Oriented Programming.',
    level: 'Beginner',
    duration: '8 Weeks'
  },
  {
    id: 4,
    title: 'Web Development',
    icon: '🌐',
    description: 'Learn HTML, CSS, JavaScript and React.',
    level: 'Beginner',
    duration: '10 Weeks'
  },
  {
    id: 5,
    title: 'AI & Machine Learning',
    icon: '🤖',
    description: 'Explore Artificial Intelligence and Machine Learning.',
    level: 'Intermediate',
    duration: '12 Weeks'
  }
]

function getToday() {
  const today = new Date()
  const year = today.getFullYear()
  const month = String(today.getMonth() + 1).padStart(2, '0')
  const day = String(today.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function App() {
  const [backendStatus, setBackendStatus] = useState('Checking...')
  const [page, setPage] = useState('home')
  const [selectedCourse, setSelectedCourse] = useState(null)
  const [isSignup, setIsSignup] = useState(false)

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [studentEmail, setStudentEmail] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  const [teacherEmail, setTeacherEmail] = useState('')
  const [teacherPassword, setTeacherPassword] = useState('')
  const [teacherMessage, setTeacherMessage] = useState('')
  const [teacherLoading, setTeacherLoading] = useState(false)
  const [teacher, setTeacher] = useState(null)

  const [students, setStudents] = useState([])
  const [attendance, setAttendance] = useState({})
  const [attendanceDate, setAttendanceDate] = useState(getToday())
  const [attendanceMessage, setAttendanceMessage] = useState('')
  const [attendanceLoading, setAttendanceLoading] = useState(false)
  const [report, setReport] = useState([])

  const [enrolledCourses, setEnrolledCourses] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('smartedu_courses')) || []
    } catch {
      return []
    }
  })

  useEffect(() => {
    fetch(`${API}/api/health`)
      .then((res) => {
        if (!res.ok) throw new Error('Backend error')
        return res.json()
      })
      .then((data) => setBackendStatus(data.message))
      .catch(() => setBackendStatus('Backend not connected'))
  }, [])

  async function handleSubmit(e) {
    e.preventDefault()
    setMessage('')
    setLoading(true)

    const endpoint = isSignup ? 'signup' : 'login'
    const body = isSignup
      ? { name, email, password }
      : { email, password }

    try {
      const response = await fetch(`${API}/api/auth/${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Something went wrong')
      }

      if (isSignup) {
        setMessage(data.message || 'Signup successful')
        setIsSignup(false)
      } else {
        if (data.token) {
          localStorage.setItem('smartedu_token', data.token)
        }

        setStudentEmail(email)
        setPage('dashboard')
        setMessage('')
      }

      setName('')
      setEmail('')
      setPassword('')
    } catch (error) {
      setMessage(error.message)
    } finally {
      setLoading(false)
    }
  }

  async function handleTeacherLogin(e) {
    e.preventDefault()
    setTeacherMessage('')
    setTeacherLoading(true)

    try {
      const response = await fetch(`${API}/api/attendance/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: teacherEmail,
          password: teacherPassword
        })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Teacher login failed')
      }

      localStorage.setItem('smartedu_teacher_token', data.token)
      setTeacher(data.teacher)
      setTeacherPassword('')
      setAttendanceDate(getToday())
      setPage('teacher-dashboard')
    } catch (error) {
      setTeacherMessage(error.message)
    } finally {
      setTeacherLoading(false)
    }
  }

  async function loadTeacherAttendance(date) {
    const token = localStorage.getItem('smartedu_teacher_token')

    if (!token) {
      setPage('teacher-login')
      return
    }

    setAttendanceLoading(true)
    setAttendanceMessage('')

    try {
      const headers = {
        Authorization: `Bearer ${token}`
      }

      const [studentsResponse, reportResponse] = await Promise.all([
        fetch(`${API}/api/attendance/students`, { headers }),
        fetch(`${API}/api/attendance/date/${date}`, { headers })
      ])

      const studentsData = await studentsResponse.json()
      const reportData = await reportResponse.json()

      if (!studentsResponse.ok) {
        throw new Error(studentsData.message || 'Unable to load students')
      }

      if (!reportResponse.ok) {
        throw new Error(reportData.message || 'Unable to load attendance')
      }

      setStudents(studentsData.students || [])
      setReport(reportData.attendance || [])

      const savedStatuses = {}

      ;(reportData.attendance || []).forEach((record) => {
        savedStatuses[String(record.studentId)] = record.status
      })

      setAttendance(savedStatuses)
    } catch (error) {
      setAttendanceMessage(error.message)
    } finally {
      setAttendanceLoading(false)
    }
  }

  useEffect(() => {
    if (page === 'teacher-dashboard') {
      loadTeacherAttendance(attendanceDate)
    }
  }, [page, attendanceDate])

  function markStudent(studentId, status) {
    setAttendance((previous) => ({
      ...previous,
      [String(studentId)]: status
    }))
  }

  function markAllPresent() {
    const updated = {}

    students.forEach((student) => {
      updated[String(student.id)] = 'Present'
    })

    setAttendance(updated)
  }

  function markAllAbsent() {
    const updated = {}

    students.forEach((student) => {
      updated[String(student.id)] = 'Absent'
    })

    setAttendance(updated)
  }

  async function saveAttendance() {
    const token = localStorage.getItem('smartedu_teacher_token')

    if (!token) {
      setPage('teacher-login')
      return
    }

    const attendanceList = students.map((student) => ({
      studentId: String(student.id),
      status: attendance[String(student.id)] || 'Absent'
    }))

    if (attendanceList.length === 0) {
      setAttendanceMessage('No students available.')
      return
    }

    setAttendanceLoading(true)
    setAttendanceMessage('')

    try {
      const response = await fetch(`${API}/api/attendance/bulk`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          date: attendanceDate,
          attendance: attendanceList
        })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to save attendance')
      }

      await loadTeacherAttendance(attendanceDate)

setAttendanceMessage(
  `Success! ${data.totalMarked} students attendance saved.`
)
    } catch (error) {
      setAttendanceMessage(error.message)
    } finally {
      setAttendanceLoading(false)
    }
  }

  function enrollCourse(course) {
    if (enrolledCourses.some((item) => item.id === course.id)) {
      return
    }

    const updatedCourses = [...enrolledCourses, course]
    setEnrolledCourses(updatedCourses)

    localStorage.setItem('smartedu_courses', JSON.stringify(updatedCourses))
  }

  function logout() {
    localStorage.removeItem('smartedu_token')
    setPage('home')
    setStudentEmail('')
    setMessage('')
    setIsSignup(false)
  }

  function adminLoginSuccess() {
    setPage('admin-dashboard')
  }

  function adminLogout() {
    localStorage.removeItem('smartedu_admin_token')
    setPage('home')
  }

  function teacherLogout() {
    localStorage.removeItem('smartedu_teacher_token')
    setTeacher(null)
    setStudents([])
    setAttendance({})
    setReport([])
    setPage('home')
  }

  const presentCount = students.filter(
    (student) => attendance[String(student.id)] === 'Present'
  ).length

  const absentCount = students.filter(
    (student) => attendance[String(student.id)] === 'Absent'
  ).length

  return (
    <div className="app">
      {/* NAVBAR */}
      <nav className="navbar">
        <h2 onClick={() => setPage('home')}>🎓 SmartEdu</h2>

        <div className="nav-links">
          <a href="#home" onClick={(e) => {
            e.preventDefault()
            setPage('home')
          }}>Home</a>

          <a href="#courses" onClick={(e) => {
            e.preventDefault()
            setPage('courses')
          }}>Courses</a>

          <a href="#about" onClick={(e) => {
            e.preventDefault()
            setPage('home')
          }}>About</a>

          {page === 'dashboard' || page === 'courses' || page === 'learning' ? (
            <button className="login-btn" onClick={logout}>Logout</button>
          ) : page === 'admin-dashboard' ? (
            <button className="login-btn" onClick={adminLogout}>Admin Logout</button>
          ) : page === 'teacher-dashboard' ? (
            <button className="login-btn" onClick={teacherLogout}>Teacher Logout</button>
          ) : (
            <>
              <button className="login-btn" onClick={() => {
                setPage('auth')
                setIsSignup(false)
                setMessage('')
              }}>Login</button>

              <button className="login-btn" onClick={() => {
                setPage('admin-login')
                setMessage('')
              }}>Admin Login</button>

              <button className="login-btn" onClick={() => {
                setPage('teacher-login')
                setTeacherMessage('')
              }}>Teacher Login</button>
            </>
          )}
        </div>
      </nav>

     {/* HOME PAGE */}
      {page === 'home' && (
        <>
          <section className="hero smart-hero" id="home">
            <div className="hero-copy">
              <div className="hero-badge">
                <span className="badge-dot"></span>
                SMART LEARNING PLATFORM
              </div>

              <h1>
                Learn Smarter.
                <br />
                <span>Build Your Future.</span>
              </h1>

              <p>
                Discover new skills, learn programming, explore Artificial
                Intelligence and take the next step towards your dream career
                with SmartEdu.
              </p>

              <div className="hero-actions">
                <button
                  className="start-btn hero-main-btn"
                  onClick={() => setPage('courses')}
                >
                  Explore Courses <span>→</span>
                </button>

                <button
                  className="hero-secondary-btn"
                  onClick={() => {
                    setPage('auth')
                    setIsSignup(true)
                    setMessage('')
                  }}
                >
                  Create Free Account
                </button>
              </div>

              <div className="hero-trust">
                <span>✓ Beginner Friendly</span>
                <span>✓ Learn at Your Pace</span>
              </div>
            </div>

            <div className="hero-art">
              <div className="orbit orbit-one"></div>
              <div className="orbit orbit-two"></div>

              <div className="learning-window">
                <div className="window-top">
                  <div className="window-dots">
                    <i></i><i></i><i></i>
                  </div>
                  <span>SmartEdu Learning</span>
                  <span className="window-status">● LIVE</span>
                </div>

                <div className="window-content">
                  <div className="learning-icon">🎓</div>
                  <span className="window-eyebrow">YOUR NEXT CHAPTER</span>
                  <h3>Skills that move you forward.</h3>
                  <p>Every expert was once a beginner.</p>

                  <div className="window-progress-heading">
                    <span>Your learning journey</span>
                    <strong>Start today</strong>
                  </div>

                  <div className="window-progress">
                    <span></span>
                  </div>

                  <div className="window-tags">
                    <span>💻 Coding</span>
                    <span>🤖 AI</span>
                    <span>🌐 Web</span>
                  </div>
                </div>
              </div>

              <div className="floating-card floating-top">
                <span>🚀</span>
                <div>
                  <strong>Keep Growing</strong>
                  <small>One lesson at a time</small>
                </div>
              </div>

              <div className="floating-card floating-bottom">
                <span>✨</span>
                <div>
                  <strong>Learn New Skills</strong>
                  <small>Build your future</small>
                </div>
              </div>
            </div>
          </section>

          <section className="quick-stats">
            <div className="stat-item">
              <span className="stat-icon">📚</span>
              <div>
                <h3>05</h3>
                <p>Learning Courses</p>
              </div>
            </div>

            <div className="stat-item">
              <span className="stat-icon">🎯</span>
              <div>
                <h3>03</h3>
                <p>Learning Categories</p>
              </div>
            </div>

            <div className="stat-item">
              <span className="stat-icon">🌟</span>
              <div>
                <h3>01</h3>
                <p>Your Learning Journey</p>
              </div>
            </div>
          </section>

          <section className="courses home-categories" id="courses">
            <div className="section-heading">
              <span className="section-label">WHAT YOU CAN LEARN</span>
              <h2>Explore Learning Categories</h2>
              <p>
                Choose your interest and start developing skills that matter.
              </p>
            </div>

            <div className="course-container">
              <div className="course-card category-card">
                <div className="category-icon">💻</div>
                <h3>Programming</h3>
                <p>Learn C, Python and Java with beginner-friendly lessons.</p>
                <button onClick={() => setPage('courses')}>
                  Explore <span>→</span>
                </button>
              </div>

              <div className="course-card category-card">
                <div className="category-icon">🤖</div>
                <h3>Artificial Intelligence</h3>
                <p>Discover AI and Machine Learning concepts.</p>
                <button onClick={() => setPage('courses')}>
                  Explore <span>→</span>
                </button>
              </div>

              <div className="course-card category-card">
                <div className="category-icon">🌐</div>
                <h3>Web Development</h3>
                <p>Build websites using HTML, CSS, JavaScript and React.</p>
                <button onClick={() => setPage('courses')}>
                  Explore <span>→</span>
                </button>
              </div>
            </div>

            <button
              className="start-btn all-courses-btn"
              onClick={() => setPage('courses')}
            >
              View All Courses →
            </button>
          </section>

          <section className="why-section" id="about">
            <div className="section-heading">
              <span className="section-label">WHY SMARTEDU</span>
              <h2>Learning Made Simple</h2>
              <p>Everything you need to make progress in one place.</p>
            </div>

            <div className="feature-grid">
              <div className="feature-card">
                <span>📖</span>
                <h3>Easy Learning</h3>
                <p>Simple lessons designed to help beginners understand.</p>
              </div>

              <div className="feature-card">
                <span>📊</span>
                <h3>Track Progress</h3>
                <p>Keep track of your learning journey and completed lessons.</p>
              </div>

              <div className="feature-card">
                <span>🏆</span>
                <h3>Build Skills</h3>
                <p>Practice concepts and grow your technical knowledge.</p>
              </div>
            </div>
          </section>
        </>
      )}

      {/* STUDENT LOGIN AND SIGNUP */}
      {page === 'auth' && (
        <section className="auth-section student-auth">
          <div className="student-decoration student-decoration-one"></div>
          <div className="student-decoration student-decoration-two"></div>

          <form className="auth-form student-auth-form" onSubmit={handleSubmit}>
            <div className="student-login-icon">
              {isSignup ? '🎓' : '👋'}
            </div>

            <span className="student-login-label">
              SMARTEDU STUDENT PORTAL
            </span>

            <h2>{isSignup ? 'Create Your Account' : 'Welcome Back!'}</h2>

            <p className="student-description">
              {isSignup
                ? 'Join SmartEdu and start your learning journey today.'
                : 'Login to continue your learning journey.'}
            </p>

            {isSignup && (
              <div className="student-field">
                <label htmlFor="student-name">Full Name</label>
                <input
                  id="student-name"
                  type="text"
                  placeholder="Enter your full name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
            )}

            <div className="student-field">
              <label htmlFor="student-email">Email Address</label>
              <input
                id="student-email"
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="student-field">
              <label htmlFor="student-password">Password</label>
              <input
                id="student-password"
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <button
              type="submit"
              className="student-submit-btn"
              disabled={loading}
            >
              {loading
                ? 'Please wait...'
                : isSignup
                  ? 'Create My Account →'
                  : 'Login to My Account →'}
            </button>

            {message && (
              <p className="student-message">{message}</p>
            )}

            <p className="student-switch">
              {isSignup
                ? 'Already have an account?'
                : "Don't have an account?"}

              <button
                type="button"
                onClick={() => {
                  setIsSignup(!isSignup);
                  setMessage('');
                }}
              >
                {isSignup ? ' Login' : ' Sign Up'}
              </button>
            </p>

            <button
              type="button"
              className="student-back-btn"
              onClick={() => setPage('home')}
            >
              ← Back to Home
            </button>

            <div className="student-secure-note">
              🔒 Your learning journey starts here
            </div>
          </form>
        </section>
      )}

     {/* TEACHER LOGIN */}
      {page === 'teacher-login' && (
        <section className="auth-section teacher-auth">
          <div className="teacher-decoration teacher-decoration-one"></div>
          <div className="teacher-decoration teacher-decoration-two"></div>

          <form className="auth-form teacher-auth-form" onSubmit={handleTeacherLogin}>
            <div className="teacher-login-icon">👨‍🏫</div>

            <span className="teacher-login-label">
              SMARTEDU FACULTY PORTAL
            </span>

            <h2>Teacher Login</h2>

            <p className="teacher-description">
              Welcome back! Login to manage your students and attendance.
            </p>

            <div className="teacher-field">
              <label htmlFor="teacher-email">Teacher Email</label>
              <input
                id="teacher-email"
                type="email"
                placeholder="Enter teacher email"
                value={teacherEmail}
                onChange={(e) => setTeacherEmail(e.target.value)}
                required
              />
            </div>

            <div className="teacher-field">
              <label htmlFor="teacher-password">Password</label>
              <input
                id="teacher-password"
                type="password"
                placeholder="Enter your password"
                value={teacherPassword}
                onChange={(e) => setTeacherPassword(e.target.value)}
                required
              />
            </div>

            {teacherMessage && (
              <p className="teacher-message">{teacherMessage}</p>
            )}

            <button
              type="submit"
              className="teacher-submit-btn"
              disabled={teacherLoading}
            >
              {teacherLoading ? 'Signing In...' : 'Login to Teacher Portal →'}
            </button>

            <div className="teacher-secure-note">
              🔒 Secure Teacher Access
            </div>

            <button
              type="button"
              className="teacher-back-btn"
              onClick={() => setPage('home')}
            >
              ← Back to Home
            </button>
          </form>
        </section>
      )}
      {/* ADMIN LOGIN */}
      {page === 'admin-login' && (
        <AdminLogin onLogin={adminLoginSuccess} />
      )}

      {/* ADMIN DASHBOARD */}
      {page === 'admin-dashboard' && (
        <AdminDashboard />
      )}

     {/* TEACHER ATTENDANCE DASHBOARD */}
{page === 'teacher-dashboard' && (
  <section className="teacher-dashboard-page">
    <div className="teacher-dashboard-container">

      {/* Welcome Banner */}
      <div className="teacher-welcome-banner">
        <div>
          <span className="teacher-eyebrow">SMARTEDU FACULTY PORTAL</span>
          <h1>Welcome back, {teacher?.name || 'Teacher'}! 👋</h1>
          <p>Manage your students and attendance from one place.</p>
        </div>
        <div className="teacher-banner-icon">👨‍🏫</div>
      </div>

      {/* Teacher Profile */}
      <div className="teacher-profile-card">
        <div className="teacher-profile-avatar">👨‍🏫</div>
        <div className="teacher-profile-details">
          <span className="teacher-section-kicker">TEACHER PROFILE</span>
          <h2>{teacher?.name || 'Teacher'}</h2>
          <p>{teacher?.email || 'Email not available'}</p>
          <span className="teacher-subject-badge">
            📚 {teacher?.subject || 'Subject not specified'}
          </span>
        </div>
        <div className="teacher-secure-label">🔒 Secure Faculty Access</div>
      </div>

      {/* Attendance Date */}
      <div className="teacher-date-panel">
        <div>
          <span className="teacher-section-kicker">ATTENDANCE CONTROL</span>
          <h2>📅 Mark Student Attendance</h2>
          <p>Select the date for today's attendance record.</p>
        </div>
        <input
          id="attendanceDate"
          type="date"
          value={attendanceDate}
          onChange={(e) => setAttendanceDate(e.target.value)}
        />
      </div>

      {/* Statistics */}
      <div className="teacher-stats-grid">
        <div className="teacher-stat-card teacher-stat-blue">
          <div className="teacher-stat-icon">👥</div>
          <p>Total Students</p>
          <h2>{students.length}</h2>
          <span>Registered students</span>
        </div>

        <div className="teacher-stat-card teacher-stat-green">
          <div className="teacher-stat-icon">✅</div>
          <p>Present Students</p>
          <h2>{presentCount}</h2>
          <span>Marked present</span>
        </div>

        <div className="teacher-stat-card teacher-stat-red">
          <div className="teacher-stat-icon">❌</div>
          <p>Absent Students</p>
          <h2>{absentCount}</h2>
          <span>Marked absent</span>
        </div>
      </div>

      {/* Attendance Actions */}
      <div className="teacher-action-panel">
        <div>
          <span className="teacher-section-kicker">QUICK ACTIONS</span>
          <h2>Manage Attendance</h2>
          <p>Choose an action for the selected attendance date.</p>
        </div>

        <div className="teacher-action-buttons">
          <button className="teacher-action-btn teacher-present-all"
            onClick={markAllPresent}>
            ✓ Mark All Present
          </button>

          <button className="teacher-action-btn teacher-absent-all"
            onClick={markAllAbsent}>
            ✕ Mark All Absent
          </button>

          <button
            className="teacher-action-btn teacher-save-btn"
            onClick={saveAttendance}
            disabled={attendanceLoading || students.length === 0}
          >
            {attendanceLoading ? 'Please wait...' : '💾 Save Attendance'}
          </button>
        </div>

        {attendanceMessage && (
          <p className="teacher-attendance-message">{attendanceMessage}</p>
        )}
      </div>

      {/* Student List */}
      <div className="teacher-content-panel">
        <div className="teacher-panel-heading">
          <div>
            <span className="teacher-section-kicker">STUDENT MANAGEMENT</span>
            <h2>👨‍🎓 Student List</h2>
            <p>Mark each student's attendance individually.</p>
          </div>
          <span className="teacher-count-badge">
            {students.length} Students
          </span>
        </div>

        {attendanceLoading && students.length === 0 ? (
          <p className="teacher-empty-state">Loading students...</p>
        ) : students.length === 0 ? (
          <p className="teacher-empty-state">
            No students found. Please add students first.
          </p>
        ) : (
          <div className="teacher-student-grid">
            {students.map((student) => {
              const currentStatus = attendance[String(student.id)];

              return (
                <div className="teacher-student-card" key={student.id}>
                  <div className="teacher-student-top">
                    <div className="teacher-student-avatar">🎓</div>
                    <span className={
                      currentStatus === 'Present'
                        ? 'teacher-status-pill teacher-status-present'
                        : currentStatus === 'Absent'
                        ? 'teacher-status-pill teacher-status-absent'
                        : 'teacher-status-pill teacher-status-pending'
                    }>
                      {currentStatus || 'Not Marked'}
                    </span>
                  </div>

                  <h3>{student.name}</h3>
                  <p className="teacher-student-id">ID: {student.id}</p>
                  <p>{student.email}</p>
                  <p>📚 {student.course || 'Course not specified'}</p>

                  <div className="teacher-student-actions">
                    <button
                      className={
                        currentStatus === 'Present'
                          ? 'teacher-mark-btn teacher-mark-present active'
                          : 'teacher-mark-btn teacher-mark-present'
                      }
                      onClick={() => markStudent(student.id, 'Present')}
                    >
                      ✓ Present
                    </button>

                    <button
                      className={
                        currentStatus === 'Absent'
                          ? 'teacher-mark-btn teacher-mark-absent active'
                          : 'teacher-mark-btn teacher-mark-absent'
                      }
                      onClick={() => markStudent(student.id, 'Absent')}
                    >
                      ✕ Absent
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Attendance Report */}
      <div className="teacher-content-panel">
        <div className="teacher-panel-heading">
          <div>
            <span className="teacher-section-kicker">DAILY SUMMARY</span>
            <h2>📊 Attendance Report</h2>
            <p>Saved attendance records for the selected date.</p>
          </div>
          <span className="teacher-count-badge">
            {report.length} Records
          </span>
        </div>

        {report.length === 0 ? (
          <p className="teacher-empty-state">
            No attendance saved for this date yet.
          </p>
        ) : (
          <div className="teacher-report-table-wrap">
            <table className="teacher-report-table">
              <thead>
                <tr>
                  <th>Student Name</th>
                  <th>Date</th>
                  <th>Status</th>
                  <th>Marked By</th>
                </tr>
              </thead>
              <tbody>
                {report.map((record, index) => (
                  <tr key={`${record.studentId}-${index}`}>
                    <td>{record.studentName}</td>
                    <td>{record.date}</td>
                    <td>
                      <span className={
                        record.status === 'Present'
                          ? 'teacher-status-pill teacher-status-present'
                          : 'teacher-status-pill teacher-status-absent'
                      }>
                        {record.status}
                      </span>
                    </td>
                    <td>{record.teacherName}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Logout */}
      <div className="teacher-logout-area">
        <button className="teacher-logout-btn" onClick={teacherLogout}>
          🚪 Logout from Teacher Portal
        </button>
      </div>

      <div className="teacher-dashboard-footer">
        © 2026 SmartEdu. All Rights Reserved.
        <span>Designed &amp; Developed by Ananda Kumar Panda</span>
      </div>
    </div>
  </section>
)}

      {/* STUDENT DASHBOARD */}
{page === 'dashboard' && (
  <section className="student-dashboard">

    <div className="student-dash-hero">
      <div>
        <span className="student-dash-tag">STUDENT PORTAL</span>
        <h1>Welcome to SmartEdu! 🎓</h1>
        <p>Your learning journey starts here. Keep learning, keep growing!</p>
      </div>
      <div className="student-dash-emoji">📚</div>
    </div>

    <div className="student-dash-heading">
      <div>
        <h2>My Dashboard</h2>
        <p>Manage your learning activities in one place.</p>
      </div>
      <span className="student-dash-status">● Active Student</span>
    </div>

    <div className="student-dash-grid">

      <div className="student-dash-card profile-card">
        <div className="student-dash-icon">👤</div>
        <h3>Student Profile</h3>
        <p className="student-dash-email">{studentEmail}</p>
        <span className="student-dash-small">Registered Account</span>
      </div>

      <div className="student-dash-card courses-card">
        <div className="student-dash-icon">📚</div>
        <h3>My Courses</h3>
        <div className="student-dash-number">{enrolledCourses.length}</div>
        <p>Courses enrolled</p>
        <button
          className="student-dash-action"
          onClick={() => setPage('courses')}
        >
          View My Courses →
        </button>
      </div>

      <div className="student-dash-card progress-card">
        <div className="student-dash-icon">📊</div>
        <h3>Learning Progress</h3>
        <div className="student-dash-number">{enrolledCourses.length}</div>
        <p>Total enrolled courses</p>
        <span className="student-dash-small">Continue your learning journey!</span>
      </div>

    </div>

    <div className="student-dash-bottom">
      <div>
        <h3>🚀 Keep Learning!</h3>
        <p>Explore your courses and improve your skills every day.</p>
      </div>

      <button
        className="student-dash-logout"
        onClick={logout}
      >
        🚪 Logout
      </button>
    </div>

    <div className="student-dash-footer">
      © 2026 SmartEdu | Designed & Developed by Amanda Kumar Panda
    </div>

  </section>
)}

      {/* COURSES PAGE */}
      {page === 'courses' && (
        <section className="courses">
          <h1>📚 Explore Our Courses</h1>
          <p>Choose a course and start learning today!</p>

          <h2>Available Courses</h2>

          <div className="course-container">
            {courses.map((course) => {
              const isEnrolled = enrolledCourses.some(
                (item) => item.id === course.id
              )

              return (
                <div className="course-card" key={course.id}>
                  <h2>{course.icon}</h2>
                  <h3>{course.title}</h3>
                  <p>{course.description}</p>
                  <p>Level: {course.level}</p>
                  <p>Duration: {course.duration}</p>

                  <button
                    className="start-btn"
                    disabled={isEnrolled}
                    onClick={() => enrollCourse(course)}
                  >
                    {isEnrolled ? 'Enrolled ✓' : 'Enroll Now'}
                  </button>
                </div>
              )
            })}
          </div>

          <h2>My Enrolled Courses ({enrolledCourses.length})</h2>

          {enrolledCourses.length === 0 ? (
            <p>You have not enrolled in any course yet.</p>
          ) : (
            <div className="course-container">
              {enrolledCourses.map((course) => (
                <div className="course-card" key={course.id}>
                  <h3>{course.icon} {course.title}</h3>
                  <p>Level: {course.level}</p>
                  <p>Duration: {course.duration}</p>
                  <p>Enrollment successful!</p>

                  <button
  className="start-btn"
  onClick={() => {
    setSelectedCourse(course)
    setPage('learning')
  }}
>
  Start Learning
</button>
                </div>
              ))}
            </div>
          )}

          <button className="login-btn" onClick={() => setPage('dashboard')}>
            Back to Dashboard
          </button>
        </section>
      )}

      {/* COURSE LEARNING PAGE */}
      {page === 'learning' && (
        <CourseLearning
  course={selectedCourse}
  onBack={() => setPage('courses')}
/>
      )}

      <footer id="about">
        <p className="founder-credit">
  Designed & Developed by
  <strong> Ananda Kumar Panda</strong>
</p>
<p className="founder-role">Founder & Developer – SmartEdu</p>
        <p>© 2026 SmartEdu. All Rights Reserved.</p>
      </footer>
    </div>
  )
}

export default App