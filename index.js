require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const billRoutes = require('./routes/billRoutes');

const app = express();
app.use(cors());
app.use(express.json());

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("✅ MongoDB Connected"))
  .catch(err => console.error("❌ DB Error:", err));

app.use('/api/auth', require('./routes/auth'));
app.use('/api/bills', billRoutes);

app.listen(5000, () => console.log("🚀 Server running on port 5000"));