const express = require("express");
const cors = require("cors");
const path = require("path");
require('dotenv').config();
const mongoose = require('mongoose');
const Feedback = require('./models/Feedback');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Serve static frontend files
app.use(express.static(path.join(__dirname, 'frontend')));

// Root route - serve the frontend
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, 'frontend', 'index.html'));
});

// Receive feedback from frontend and save to MongoDB
app.post("/feedback", async (req, res) => {
  try {
    const { name, message } = req.body;

    // Validation
    if (!name || !message) {
      return res.status(400).json({
        success: false,
        message: "All fields are required"
      });
    }

    // Create and save feedback to MongoDB
    const feedback = new Feedback({ name, message });
    await feedback.save();

    console.log("New Feedback Saved:");
    console.log("Name:", name);
    console.log("Message:", message);

    res.status(201).json({
      success: true,
      message: "Feedback submitted successfully!"
    });
  } catch (error) {
    console.error("Error saving feedback:", error.message);
    res.status(500).json({
      success: false,
      message: "Failed to submit feedback. Please try again."
    });
  }
});

// Get all feedback (optional - useful for admin)
app.get("/feedback", async (req, res) => {
  try {
    const feedbacks = await Feedback.find().sort({ createdAt: -1 });
    res.status(200).json({
      success: true,
      data: feedbacks
    });
  } catch (error) {
    console.error("Error fetching feedback:", error.message);
    res.status(500).json({
      success: false,
      message: "Failed to fetch feedback"
    });
  }
});

// Connect to MongoDB then start server
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log('Connected to MongoDB');
    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('Failed to connect to MongoDB:', err.message);
    process.exit(1);
  });
