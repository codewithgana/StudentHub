require('dotenv').config();
const db = require('./db');
const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();

app.use(cors());
app.use(express.json());
const studentRoutes = require('./routes/students');

app.use('/api/students', studentRoutes);

app.get('/', (req, res) => {
    res.send('StudentHub Backend is running successfully!');
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, '0.0.0.0', () => {
    console.log(`StudentHub server running on port ${PORT}`);
});