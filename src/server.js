require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const userRoutes = require('./routes/userRoutes');
const empRoutes = require('./routes/empRoutes');
const path = require('path');
const fs = require('fs');

const app = express();
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads')));

// ensure uploads exists
const upPath = path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(upPath)) fs.mkdirSync(upPath);

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/comp3123_assigment1';
connectDB(MONGO_URI);

// mount routes
app.use('/api/v1/user', userRoutes);
app.use('/api/v1/emp', empRoutes);

// basic root
app.get('/', (req, res) => res.send('COMP3123 Assignment API'));

const port = process.env.PORT || 5000;
app.listen(port, () => console.log(`Server running on port ${port}`));
