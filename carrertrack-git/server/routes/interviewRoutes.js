
const express = require("express");
const mongoose = require("mongoose");

const Interview = require("../models/Interview");
const Application = require("../models/Application");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

const allowedStatuses = [
  "Upcoming",
  "Completed",
  "Cancelled",
];

const allowedModes = [
  "Online",
  "On-site",
  "Phone",
];

const isValidDate = (value) => {
  return value && !Number.isNaN(new Date(value).getTime());
};

const isValidTime = (value) => {
  return typeof value === "string" &&
    /^([01]\d|2[0-3]):[0-5]\d$/.test(value);
};

// All interview routes require authentication.
router.use(authMiddleware);

// GET /api/interviews
// Get all interviews belonging to the logged-in user.
router.get("/", async (req, res) => {
  try {
    const interviews = await Interview.find({
      user: req.userId,
    })
      .populate("application", "company role status")
      .sort({ date: 1, time: 1 });

    res.status(200).json({
      success: true,
      count: interviews.length,
      interviews,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to fetch interviews.",
      error: error.message,
    });
  }
});

// POST /api/interviews
// Schedule a new interview.
router.post("/", async (req, res) => {
  try {
    const {
      application: applicationId,
      round,
      date,
      time,
      mode,
      meetingLink,
      location,
      status,
      outcome,
      notes,
    } = req.body;

    if (
      !applicationId ||
      !mongoose.Types.ObjectId.isValid(applicationId)
    ) {
      return res.status(400).json({
        success: false,
        message: "A valid application is required.",
      });
    }

    if (!isValidDate(date)) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid interview date.",
      });
    }

    if (!isValidTime(time)) {
      return res.status(400).json({
        success: false,
        message: "Time must use 24-hour format, for example 14:30.",
      });
    }

    if (mode && !allowedModes.includes(mode)) {
      return res.status(400).json({
        success: false,
        message: "Invalid interview mode.",
      });
    }

    if (status && !allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid interview status.",
      });
    }

    // Verify that this application belongs to the logged-in user.
    const application = await Application.findOne({
      _id: applicationId,
      user: req.userId,
    });

    if (!application) {
      return res.status(404).json({
        success: false,
        message: "Application not found.",
      });
    }

    const interview = await Interview.create({
      user: req.userId,
      application: application._id,
      company: application.company,
      role: application.role,
      round: round?.trim() || "Technical Interview",
      date: new Date(date),
      time,
      mode: mode || "Online",
      meetingLink: meetingLink || "",
      location: location || "",
      status: status || "Upcoming",
      outcome: outcome || "",
      notes: notes || "",
    });

    res.status(201).json({
      success: true,
      message: "Interview scheduled successfully.",
      interview,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to schedule interview.",
      error: error.message,
    });
  }
});

// PUT /api/interviews/:id
// Update an existing interview.
router.put("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid interview ID.",
      });
    }

    const interview = await Interview.findOne({
      _id: id,
      user: req.userId,
    });

    if (!interview) {
      return res.status(404).json({
        success: false,
        message: "Interview not found.",
      });
    }

    const {
      application: applicationId,
      round,
      date,
      time,
      mode,
      meetingLink,
      location,
      status,
      outcome,
      notes,
    } = req.body;

    if (applicationId !== undefined) {
      if (!mongoose.Types.ObjectId.isValid(applicationId)) {
        return res.status(400).json({
          success: false,
          message: "Invalid application ID.",
        });
      }

      const application = await Application.findOne({
        _id: applicationId,
        user: req.userId,
      });

      if (!application) {
        return res.status(404).json({
          success: false,
          message: "Application not found.",
        });
      }

      interview.application = application._id;
      interview.company = application.company;
      interview.role = application.role;
    }

    if (date !== undefined) {
      if (!isValidDate(date)) {
        return res.status(400).json({
          success: false,
          message: "Please provide a valid interview date.",
        });
      }

      interview.date = new Date(date);
    }

    if (time !== undefined) {
      if (!isValidTime(time)) {
        return res.status(400).json({
          success: false,
          message: "Time must use 24-hour format, for example 14:30.",
        });
      }

      interview.time = time;
    }

    if (mode !== undefined) {
      if (!allowedModes.includes(mode)) {
        return res.status(400).json({
          success: false,
          message: "Invalid interview mode.",
        });
      }

      interview.mode = mode;
    }

    if (status !== undefined) {
      if (!allowedStatuses.includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid interview status.",
        });
      }

      interview.status = status;
    }

    if (round !== undefined) {
      interview.round = round.trim();
    }

    if (meetingLink !== undefined) {
      interview.meetingLink = meetingLink;
    }

    if (location !== undefined) {
      interview.location = location;
    }

    if (outcome !== undefined) {
      interview.outcome = outcome;
    }

    if (notes !== undefined) {
      interview.notes = notes;
    }

    await interview.save();

    res.status(200).json({
      success: true,
      message: "Interview updated successfully.",
      interview,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to update interview.",
      error: error.message,
    });
  }
});

// DELETE /api/interviews/:id
// Delete an interview belonging to the logged-in user.
router.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid interview ID.",
      });
    }

    const interview = await Interview.findOneAndDelete({
      _id: id,
      user: req.userId,
    });

    if (!interview) {
      return res.status(404).json({
        success: false,
        message: "Interview not found.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Interview deleted successfully.",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to delete interview.",
      error: error.message,
    });
  }
});

module.exports = router;
