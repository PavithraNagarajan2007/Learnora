
const express = require("express");
const router = express.Router();

const StudySession = require("../models/StudySession");
const authMiddleware = require("../middleware/authMiddleware");

// 1. CREATE a study session
router.post("/", authMiddleware, async (req, res) => {
  try {
    const {
      subject,
      topic,
      studyDate,
      duration,
      reminderTime
    } = req.body;

    if (!subject || !topic || !studyDate || !duration || !reminderTime) {
      return res.status(400).json({
        message: "Please fill all required fields"
      });
    }

    const session = await StudySession.create({
      subject,
      topic,
      studyDate,
      duration,
      reminderTime,
      user: req.user.id
    });

    res.status(201).json({
      message: "Study session created successfully",
      session
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to create session",
      error: error.message
    });
  }
});

// 2. GET all sessions belonging to logged-in user
// 3. GET one study session by ID
router.get("/:id", authMiddleware, async (req, res) => {
  try {
    const session = await StudySession.findOne({
      _id: req.params.id,
      user: req.user.id
    });

    if (!session) {
      return res.status(404).json({
        message: "Study session not found"
      });
    }

    res.status(200).json({ session });
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch session",
      error: error.message
    });
  }
});
router.get("/", authMiddleware, async (req, res) => {
  try {
    const sessions = await StudySession.find({
      user: req.user.id
    }).sort({ studyDate: 1 });

    res.status(200).json(sessions);
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch sessions",
      error: error.message
    });
  }
});

// 3. UPDATE a study session
router.put("/:id", authMiddleware, async (req, res) => {
  try {
    const session = await StudySession.findOneAndUpdate(
      {
        _id: req.params.id,
        user: req.user.id
      },
      req.body,
      { new: true, runValidators: true }
    );

    if (!session) {
      return res.status(404).json({
        message: "Study session not found"
      });
    }

    res.status(200).json({
      message: "Study session updated successfully",
      session
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to update session",
      error: error.message
    });
  }
});

// 4. DELETE a study session
router.delete("/:id", authMiddleware, async (req, res) => {
  try {
    const session = await StudySession.findOneAndDelete({
      _id: req.params.id,
      user: req.user.id
    });

    if (!session) {
      return res.status(404).json({
        message: "Study session not found"
      });
    }

    res.status(200).json({
      message: "Study session deleted successfully"
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to delete session",
      error: error.message
    });
  }
});

module.exports = router;
