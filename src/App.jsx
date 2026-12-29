
import { useState, useEffect } from 'react'
import axios from 'axios'
import {
  LayoutDashboard,
  Users,
  UserPlus,
  Search,
  GraduationCap,
  Building2,
  BookOpen,
  Pencil,
  Trash2,
  X,
  RefreshCw,
  Menu,
  ChevronRight,
  Database,
  CheckCircle2
} from 'lucide-react'
import './App.css'

const API_URL = import.meta.env.VITE_API_URL

function App() {
  const [students, setStudents] = useState([])
  const [search, setSearch] = useState('')
  const [department, setDepartment] = useState('All')

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const [editingId, setEditingId] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [activePage, setActivePage] = useState('Dashboard')

  const [form, setForm] = useState({
    studentId: '',
    name: '',
    email: '',
    course: '',
    year: ''
  })

  // FETCH STUDENTS

  const fetchStudents = async () => {
    try {
      setLoading(true)
      setError('')

      const response = await axios.get(`${API_URL}/api/students`)

      setStudents(
        Array.isArray(response.data)
          ? response.data
          : response.data.students || []
      )

    } catch (err) {
      console.error(err)
      setError('Unable to load student records. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchStudents()
  }, [])

  // FORM HANDLING

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    })
  }

  const resetForm = () => {
    setForm({
      studentId: '',
      name: '',
      email: '',
      course: '',
      year: ''
    })

    setEditingId(null)
    setShowForm(false)
  }

  const openAddForm = () => {
    setEditingId(null)

    setForm({
      studentId: '',
      name: '',
      email: '',
      course: '',
      year: ''
    })

    setShowForm(true)
    setActivePage('Students')
    setSidebarOpen(false)
  }

  // ADD / UPDATE STUDENT

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (saving) return

    try {
      setSaving(true)

      if (editingId !== null) {
        await axios.put(
          `${API_URL}/api/students/${editingId}`,
          form
        )
      } else {
        await axios.post(
          `${API_URL}/api/students`,
          form
        )
      }

      resetForm()
      await fetchStudents()

    } catch (err) {
      console.error(err)
      alert('Unable to save student. Please check the details.')
    } finally {
      setSaving(false)
    }
  }

  // EDIT STUDENT

  const handleEdit = (student) => {
    setEditingId(student.id)

    setForm({
      studentId: student.studentId || '',
      name: student.name || '',
      email: student.email || '',
      course: student.course || '',
      year: student.year || ''
    })

    setShowForm(true)
    setActivePage('Students')

    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    })
  }

  // DELETE STUDENT

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this student?')) {
      return
    }

    try {
      await axios.delete(`${API_URL}/api/students/${id}`)
      await fetchStudents()

    } catch (err) {
      console.error(err)
      alert('Unable to delete student.')
    }
  }

  // SEARCH AND FILTER

  const departments = [
    'All',
    ...new Set(
      students.map(s => s.course).filter(Boolean)
    )
  ]

  const filteredStudents = students.filter(student => {
    const matchesSearch = [
      student.name,
      student.studentId,
      student.email,
      student.course,
      student.year
    ].some(value =>
      String(value || '')
        .toLowerCase()
        .includes(search.toLowerCase())
    )

    const matchesDepartment =
      department === 'All' ||
      student.course === department

    return matchesSearch && matchesDepartment
  })

  // DASHBOARD STATISTICS

  const uniqueDepartments = new Set(
    students.map(s => s.course).filter(Boolean)
  ).size

  const academicYears = new Set(
    students.map(s => s.year).filter(Boolean)
  ).size

  const currentYear = new Date().getFullYear()

  // PAGE NAVIGATION

  const navigate = (page) => {
    setActivePage(page)
    setSidebarOpen(false)

    if (page !== 'Students') {
      setShowForm(false)
      setEditingId(null)
    }
  }

  return (
    <div className="dashboard">

      {/* SIDEBAR */}

      <aside className={`sidebar ${sidebarOpen ? 'sidebar-open' : ''}`}>

        <div className="sidebar-brand">

          <div className="brand-logo">
            <GraduationCap size={25} />
          </div>

          <div>
            <h2>StudentHub</h2>
            <span>MANAGEMENT PORTAL</span>
          </div>

          <button
            className="mobile-close"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
          >
            <X size={20} />
          </button>

        </div>

        <div className="sidebar-label">MAIN MENU</div>

        <nav className="sidebar-nav">

          <button
            className={activePage === 'Dashboard' ? 'nav-link active' : 'nav-link'}
            onClick={() => navigate('Dashboard')}
          >
            <LayoutDashboard size={19} />
            <span>Dashboard</span>
          </button>

          <button
            className={activePage === 'Students' ? 'nav-link active' : 'nav-link'}
            onClick={() => navigate('Students')}
          >
            <Users size={19} />
            <span>Students</span>
            <span className="nav-count">{students.length}</span>
          </button>

          <button
            className={activePage === 'Departments' ? 'nav-link active' : 'nav-link'}
            onClick={() => navigate('Departments')}
          >
            <Building2 size={19} />
            <span>Departments</span>
          </button>

        </nav>

        <div className="sidebar-label">MANAGEMENT</div>

        <nav className="sidebar-nav">

          <button
            className="nav-link"
            onClick={openAddForm}
          >
            <UserPlus size={19} />
            <span>Add Student</span>
          </button>

          <button
            className="nav-link"
            onClick={fetchStudents}
            disabled={loading}
          >
            <RefreshCw size={19} />
            <span>Refresh Records</span>
          </button>

        </nav>

        <div className="sidebar-bottom">

          <div className="admin-card">
            <div className="admin-avatar">A</div>

            <div>
              <strong>Administrator</strong>
              <span>System Admin</span>
            </div>

            <CheckCircle2 size={17} className="admin-check" />
          </div>

          <div className="sidebar-version">
            StudentHub © {currentYear}
          </div>

        </div>

      </aside>

      {/* MAIN AREA */}

      <div className="main-area">

        {/* TOPBAR */}

        <header className="topbar">

          <div className="topbar-left">

            <button
              className="menu-toggle"
              onClick={() => setSidebarOpen(!sidebarOpen)}
              aria-label="Toggle sidebar"
            >
              <Menu size={22} />
            </button>

            <div>
              <span className="breadcrumb">Workspace /</span>
              <strong>{activePage}</strong>
            </div>

          </div>

          <div className="topbar-right">

            <div className="system-status">
              <span className="status-dot"></span>
              System Online
            </div>

            <div className="topbar-profile">A</div>

          </div>

        </header>

        {/* DASHBOARD CONTENT */}

        <main className="dashboard-content" key={activePage}>

          {/* WELCOME SECTION */}

          <section className="welcome-section">

            <div>
              <span className="welcome-tag">
                STUDENT MANAGEMENT SYSTEM
              </span>

              <h1>
                {activePage === 'Dashboard'
                  ? 'Welcome to StudentHub'
                  : activePage}
              </h1>

              <p>
                Manage student information and academic records in one place.
              </p>
            </div>

            <button
              className="add-student-btn"
              onClick={openAddForm}
            >
              <UserPlus size={18} />
              Add New Student
            </button>

          </section>

          {/* STATISTICS */}

          <section className="stats-grid">

            <div className="stat-card">
              <div className="stat-icon purple">
                <Users size={23} />
              </div>

              <span className="stat-label">Total Students</span>
              <h2>{students.length}</h2>
              <p>Registered student records</p>
            </div>

            <div className="stat-card">
              <div className="stat-icon blue">
                <Building2 size={23} />
              </div>

              <span className="stat-label">Departments</span>
              <h2>{uniqueDepartments}</h2>
              <p>Departments represented</p>
            </div>

            <div className="stat-card">
              <div className="stat-icon green">
                <GraduationCap size={23} />
              </div>

              <span className="stat-label">Academic Years</span>
              <h2>{academicYears}</h2>
              <p>Years represented in records</p>
            </div>

            <div className="stat-card">
              <div className="stat-icon orange">
                <Database size={23} />
              </div>

              <span className="stat-label">Database</span>
              <h2 className="connected-text">Connected</h2>
              <p>Live student data</p>
            </div>

          </section>

          {/* STUDENT FORM */}

          {showForm && (

            <section className="form-panel" id="student-form">

              <div className="panel-heading">

                <div>
                  <span className="panel-eyebrow">
                    STUDENT INFORMATION
                  </span>

                  <h2>
                    {editingId !== null
                      ? 'Update Student'
                      : 'Register New Student'}
                  </h2>

                  <p>
                    Enter the student's academic and contact details.
                  </p>
                </div>

                <button
                  className="close-form"
                  onClick={resetForm}
                  aria-label="Close form"
                >
                  <X size={20} />
                </button>

              </div>

              <form onSubmit={handleSubmit}>

                <div className="form-grid">

                  <div className="form-group">
                    <label>Student ID</label>

                    <input
                      name="studentId"
                      value={form.studentId}
                      onChange={handleChange}
                      placeholder="Enter student ID"
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label>Full Name</label>

                    <input
                      name="name"
                      value={form.name}
                      onChange={handleChange}
                      placeholder="Enter full name"
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label>Email Address</label>

                    <input
                      type="email"
                      name="email"
                      value={form.email}
                      onChange={handleChange}
                      placeholder="student@example.com"
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label>Course / Department</label>

                    <select
                      name="course"
                      value={form.course}
                      onChange={handleChange}
                      required
                    >
                      <option value="">Select department</option>
                      <option>Computer Engineering</option>
                      <option>Information Technology</option>
                      <option>Civil Engineering</option>
                      <option>Mechanical Engineering</option>
                      <option>Electrical Engineering</option>
                      <option>Electronics Engineering</option>
                      <option>Electronics & Telecommunication</option>
                      <option>AI & Machine Learning</option>
                      <option>Computer Science Engineering</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label>Academic Year</label>

                    <select
                      name="year"
                      value={form.year}
                      onChange={handleChange}
                      required
                    >
                      <option value="">Select academic year</option>
                      <option>First Year</option>
                      <option>Second Year</option>
                      <option>Third Year</option>
                      <option>Final Year</option>
                    </select>
                  </div>

                </div>

                <div className="form-actions">

                  <button
                    type="button"
                    className="secondary-btn"
                    onClick={resetForm}
                    disabled={saving}
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    className="add-student-btn"
                    disabled={saving}
                  >
                    {saving
                      ? 'Saving...'
                      : editingId !== null
                        ? 'Save Changes'
                        : 'Register Student'
                    }

                    {!saving && <ChevronRight size={18} />}
                  </button>

                </div>

              </form>

            </section>

          )}

          {/* DEPARTMENTS */}

          {activePage === 'Departments' && (

            <section className="departments-grid">

              {departments
                .filter(d => d !== 'All')
                .map(d => (

                  <div className="department-card" key={d}>

                    <div className="department-icon">
                      <BookOpen size={23} />
                    </div>

                    <h3>{d}</h3>

                    <p>
                      {students.filter(s => s.course === d).length} students
                    </p>

                    <button
                      onClick={() => {
                        setDepartment(d)
                        navigate('Students')
                      }}
                    >
                      View students
                      <ChevronRight size={16} />
                    </button>

                  </div>

                ))}

              {uniqueDepartments === 0 && (
                <div className="empty-state">
                  No departments available yet.
                </div>
              )}

            </section>

          )}

          {/* STUDENT DIRECTORY */}

          {activePage !== 'Departments' && (

            <section className="records-panel">

              <div className="records-header">

                <div>
                  <span className="panel-eyebrow">
                    DATABASE MANAGEMENT
                  </span>

                  <h2>Student Directory</h2>

                  <p>
                    View, search and manage registered students.
                  </p>
                </div>

                <button
                  className="refresh-btn"
                  onClick={fetchStudents}
                  disabled={loading}
                >
                  <RefreshCw
                    size={16}
                    className={loading ? 'refresh-spinning' : ''}
                  />
                  Refresh
                </button>

              </div>

              {/* SEARCH AND FILTER */}

              <div className="table-toolbar">

                <div className="search-input">
                  <Search size={19} />

                  <input
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    placeholder="Search name, ID, email or course..."
                  />
                </div>

                <select
                  className="filter-select"
                  value={department}
                  onChange={e => setDepartment(e.target.value)}
                >
                  {departments.map(d => (
                    <option key={d} value={d}>
                      {d === 'All' ? 'All Departments' : d}
                    </option>
                  ))}
                </select>

              </div>

              {/* TABLE */}

              <div className="table-responsive">

                <table className="student-table">

                  <thead>
                    <tr>
                      <th>STUDENT</th>
                      <th>STUDENT ID</th>
                      <th>DEPARTMENT</th>
                      <th>YEAR</th>
                      <th>EMAIL</th>
                      <th>ACTIONS</th>
                    </tr>
                  </thead>

                  <tbody>

                    {loading ? (

                      <tr>
                        <td colSpan="6" className="table-message">
                          <div className="loading-state">
                            <span className="loading-spinner"></span>
                            Loading student records...
                          </div>
                        </td>
                      </tr>

                    ) : error ? (

                      <tr>
                        <td colSpan="6" className="table-message error-message">
                          {error}
                        </td>
                      </tr>

                    ) : filteredStudents.length > 0 ? (

                      filteredStudents.map((student, index) => (

                        <tr
                          key={student.id}
                          className="student-row"
                          style={{
                            animationDelay: `${Math.min(index, 10) * 45}ms`
                          }}
                        >

                          <td>
                            <div className="student-name-cell">

                              <div className="student-avatar">
                                {student.name?.charAt(0).toUpperCase() || '?'}
                              </div>

                              <strong>{student.name}</strong>

                            </div>
                          </td>

                          <td>
                            {student.studentId || 'Not provided'}
                          </td>

                          <td>
                            <span className="course-badge">
                              {student.course || 'Not provided'}
                            </span>
                          </td>

                          <td>
                            {student.year || 'Not provided'}
                          </td>

                          <td>
                            <span className="email-cell">
                              {student.email}
                            </span>
                          </td>

                          <td>
                            <div className="table-actions">

                              <button
                                className="action-edit"
                                title="Edit student"
                                onClick={() => handleEdit(student)}
                              >
                                <Pencil size={16} />
                              </button>

                              <button
                                className="action-delete"
                                title="Delete student"
                                onClick={() => handleDelete(student.id)}
                              >
                                <Trash2 size={16} />
                              </button>

                            </div>
                          </td>

                        </tr>

                      ))

                    ) : (

                      <tr>
                        <td colSpan="6" className="table-message">
                          No student records found.
                        </td>
                      </tr>

                    )}

                  </tbody>

                </table>

              </div>

              {/* TABLE FOOTER */}

              <div className="table-footer">

                <span>
                  Showing {filteredStudents.length} of {students.length} students
                </span>

                <span className="database-indicator">
                  <span className="status-dot"></span>
                  Live database records
                </span>

              </div>

            </section>

          )}

          {/* FOOTER */}

          <footer className="dashboard-footer">
            <span>
              © {currentYear} StudentHub. All rights reserved.
            </span>

            <span>
              Built for smarter campus management.
            </span>
          </footer>

        </main>

      </div>

      {/* MOBILE OVERLAY */}

      {sidebarOpen && (

        <div
          className="sidebar-overlay"
          onClick={() => setSidebarOpen(false)}
        />

      )}

    </div>
  )
}

export default App