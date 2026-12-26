
const express = require('express');
const router = express.Router();
const db = require('../db');

// GET: Fetch all students
router.get('/', (req, res) => {
    const sql = `
        SELECT
            id,
            student_id AS studentId,
            name,
            email,
            course,
            academic_year AS year,
            created_at AS createdAt
        FROM students
        ORDER BY id DESC
    `;

    db.query(sql, (err, results) => {
        if (err) {
            return res.status(500).json({
                message: 'Failed to fetch students'
            });
        }

        res.json(results);
    });
});

// POST: Add new student
router.post('/', (req, res) => {
    const { studentId, name, email, course, year } = req.body;

    if (!studentId || !name || !email || !course || !year) {
        return res.status(400).json({
            message: 'All fields are required'
        });
    }

    const sql = `
        INSERT INTO students
        (student_id, name, email, course, academic_year)
        VALUES (?, ?, ?, ?, ?)
    `;

    db.query(sql, [studentId, name, email, course, year], (err, result) => {
        if (err) {
            if (err.code === 'ER_DUP_ENTRY') {
                return res.status(409).json({
                    message: 'Student ID already exists'
                });
            }

            return res.status(500).json({
                message: 'Failed to add student'
            });
        }

        res.status(201).json({
            message: 'Student added successfully',
            id: result.insertId
        });
    });
});

// PUT: Update student
router.put('/:id', (req, res) => {
    const { studentId, name, email, course, year } = req.body;

    const sql = `
        UPDATE students
        SET student_id = ?, name = ?, email = ?,
            course = ?, academic_year = ?
        WHERE id = ?
    `;

    db.query(sql, [studentId, name, email, course, year, req.params.id],
        (err, result) => {
            if (err) {
                return res.status(500).json({
                    message: 'Failed to update student'
                });
            }

            if (result.affectedRows === 0) {
                return res.status(404).json({
                    message: 'Student not found'
                });
            }

            res.json({ message: 'Student updated successfully' });
        }
    );
});

// DELETE: Remove student
router.delete('/:id', (req, res) => {
    db.query(
        'DELETE FROM students WHERE id = ?',
        [req.params.id],
        (err, result) => {
            if (err) {
                return res.status(500).json({
                    message: 'Failed to delete student'
                });
            }

            if (result.affectedRows === 0) {
                return res.status(404).json({
                    message: 'Student not found'
                });
            }

            res.json({ message: 'Student deleted successfully' });
        }
    );
});

module.exports = router;
