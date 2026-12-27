
import { useState, useEffect } from 'react'
import axios from 'axios'
import './App.css'

const API_URL = import.meta.env.VITE_API_URL;

function App() {
  const [students, setStudents] = useState([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [editingId, setEditingId] = useState(null)

  const [form, setForm] = useState({
    studentId: '',
    name: '',
    email: '',
    course: '',
    year: ''
  })

  const fetchStudents = async () => {
    try {
      setLoading(true)
      setError('')
      const response = await axios.get(`${API_URL}/api/students`)
      setStudents(response.data)
    } catch (err) {
      console.error(err)
      setError('Could not load student records.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchStudents()
  }, [])

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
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
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    try {
      if (editingId !== null) {
        await axios.put(`${API_URL}/api/students/${editingId}`, form)
      } else {
        await axios.post(`${API_URL}/api/students`, form)
      }

      resetForm()
      fetchStudents()
    } catch (err) {
      console.error(err)
      alert('Unable to save student. Please check the details and try again.')
    }
  }

  const handleEdit = (student) => {
    setEditingId(student.id)
    setForm({
      studentId: student.studentId || '',
      name: student.name || '',
      email: student.email || '',
      course: student.course || '',
      year: student.year || ''
    })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this student?')) return

    try {
      await axios.delete(`${API_URL}/api/students/${id}`)
      fetchStudents()
    } catch (err) {
      console.error(err)
      alert('Unable to delete student.')
    }
  }

  const filteredStudents = students.filter((student) =>
    [
      student.name,
      student.studentId,
      student.email,
      student.course,
      student.year
    ].some((value) =>
      String(value || '').toLowerCase().includes(search.toLowerCase())
    )
  )

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <div className="brand-icon">S</div>
          <span>StudentHub</span>
        </div>
        <span className="topbar-label">STUDENT MANAGEMENT SYSTEM</span>
      </header>

      <main className="main-container">
        <section className="hero">
          <div>
            <span className="eyebrow">SMART CAMPUS MANAGEMENT</span>
            <h1>Manage Students <span>Smarter.</span></h1>
            <p>One simple space to manage your student records.</p>
          </div>
          <div className="hero-decoration">✦</div>
        </section>

        <section className="content-grid">
          <div className="form-card">
            <div className="section-heading">
              <div>
                <span className="eyebrow">STUDENT DETAILS</span>
                <h2>{editingId !== null ? 'Edit Student' : 'Add New Student'}</h2>
              </div>
              <span className="form-icon">＋</span>
            </div>

            <form onSubmit={handleSubmit}>
              <label>Student ID</label>
              <input
                name="studentId"
                value={form.studentId}
                onChange={handleChange}
                placeholder="Enter student ID"
                required
              />

              <label>Full Name</label>
              <input
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Enter full name"
                required
              />

              <label>Email Address</label>
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder="Enter email address"
                required
              />

              <label>Course / Department</label>
<select
  name="course"
  value={form.course}
  onChange={handleChange}
  required
>
  <option value="">Select your course</option>
  <option value="Computer Engineering">Computer Engineering</option>
  <option value="Information Technology">Information Technology</option>
  <option value="Civil Engineering">Civil Engineering</option>
  <option value="Mechanical Engineering">Mechanical Engineering</option>
  <option value="Electrical Engineering">Electrical Engineering</option>
  <option value="Electronics Engineering">Electronics Engineering</option>
  <option value="Electronics & Telecommunication">Electronics & Telecommunication</option>
  <option value="AI & Machine Learning">AI & Machine Learning</option>
  <option value="Computer Science Engineering">Computer Science Engineering</option>
</select>
              

              <label>Year</label>
              <select
                name="year"
                value={form.year}
                onChange={handleChange}
                required
              >
                <option value="">Select year</option>
                <option value="First Year">First Year</option>
                <option value="Second Year">Second Year</option>
                <option value="Third Year">Third Year</option>
                <option value="Final Year">Final Year</option>
              </select>

              <div className="form-buttons">
                <button className="primary-btn" type="submit">
                  {editingId !== null ? 'Update Student' : 'Add Student'} <span>→</span>
                </button>

                {editingId !== null && (
                  <button className="cancel-btn" type="button" onClick={resetForm}>
                    Cancel
                  </button>
                )}
              </div>
            </form>
          </div>

          <div className="table-card">
            <div className="records-heading">
              <div>
                <span className="eyebrow">DATABASE OVERVIEW</span>
                <h2>Student Records</h2>
                <p>View and manage all registered students.</p>
              </div>
              <span className="student-count">{students.length} Students</span>
            </div>

            <div className="search-box">
              <span>⌕</span>
              <input
                type="text"
                placeholder="Search students..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <div className="student-list">
              {loading ? (
                <div className="empty">Loading student records...</div>
              ) : error ? (
                <div className="empty">{error}</div>
              ) : filteredStudents.length > 0 ? (
                filteredStudents.map((student) => (
                  <div className="student-card" key={student.id}>
                    <div className="student-card-header">
                      <div className="student-avatar">
                        {student.name?.charAt(0).toUpperCase()}
                      </div>

                      <div className="student-identity">
                        <h3>{student.name}</h3>
                        <span>ID: {student.studentId}</span>
                      </div>
                    </div>

                    <div className="student-details">
                      <p><strong>Email:</strong> {student.email}</p>
                      <p><strong>Course:</strong> {student.course}</p>
                      <p><strong>Year:</strong> {student.year}</p>
                    </div>

                    <div className="student-actions">
                      <button
                        type="button"
                        className="edit-btn"
                        onClick={() => handleEdit(student)}
                      >
                        ✏️ Edit
                      </button>

                      <button
                        type="button"
                        className="delete-btn"
                        onClick={() => handleDelete(student.id)}
                      >
                        🗑 Delete
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <div className="empty">
                  No student records found.
                </div>
              )}
            </div>

            <div className="footer-note">
              Designed for smarter campus management ✦
            </div>
          </div>
        </section>
      </main>
    </div>
  )
}

export default App
