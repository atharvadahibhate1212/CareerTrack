
const express = require("express");
const mongoose = require("mongoose");

const Application = require("../models/Application");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

const allowedStatuses = [
  "Saved",
  "Applied",
  "Assessment",
  "Interview",
  "Selected",
  "Rejected",
];

const trackedFields = [
  "company",
  "role",
  "type",
  "location",
  "date",
  "source",
];

// Protect all application routes
router.use(authMiddleware);

// GET ALL APPLICATIONS
router.get("/", async (req, res) => {
  try {
    const applications = await Application.find({
      user: req.userId,
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: applications.length,
      applications,
    });
  } catch (error) {
    console.error("Fetch applications error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch applications",
    });
  }
});

// CREATE APPLICATION
router.post("/", async (req, res) => {
  try {
    const {
      company,
      role,
      type,
      location,
      date,
      status,
      source,
    } = req.body;

    if (!company?.trim() || !role?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Company and role are required",
      });
    }

    if (status && !allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid application status",
      });
    }

    const application = await Application.create({
      user: req.userId,
      company,
      role,
      type,
      location,
      date: date || undefined,
      status: status || "Applied",
      source,
      activity: [
        {
          action: "created",
          description: `Application created for ${role} at ${company}`,
        },
      ],
    });

    return res.status(201).json({
      success: true,
      message: "Application created successfully",
      application,
    });
  } catch (error) {
    console.error("Create application error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to create application",
    });
  }
});

// UPDATE APPLICATION
router.put("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid application ID",
      });
    }

    const {
      company,
      role,
      type,
      location,
      date,
      status,
      source,
    } = req.body;

    if (
      (company !== undefined &&
        (typeof company !== "string" || !company.trim())) ||
      (role !== undefined &&
        (typeof role !== "string" || !role.trim()))
    ) {
      return res.status(400).json({
        success: false,
        message: "Company and role cannot be empty",
      });
    }

    if (status !== undefined && !allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid application status",
      });
    }

    const updates = {};

    if (company !== undefined) updates.company = company;
    if (role !== undefined) updates.role = role;
    if (type !== undefined) updates.type = type;
    if (location !== undefined) updates.location = location;
    if (date !== undefined) updates.date = date;
    if (status !== undefined) updates.status = status;
    if (source !== undefined) updates.source = source;

    const application = await Application.findOne({
      _id: id,
      user: req.userId,
    });

    if (!application) {
      return res.status(404).json({
        success: false,
        message: "Application not found",
      });
    }

    const activityEvents = [];

    // Record status changes
    if (
      status !== undefined &&
      status !== application.status
    ) {
      activityEvents.push({
        action: "status_changed",
        description: `Status changed from ${application.status} to ${status}`,
        oldValue: application.status,
        newValue: status,
      });
    }

    // Detect changes to other application details
    const changedFields = [];

    for (const field of trackedFields) {
      if (updates[field] === undefined) continue;

      const oldValue =
        field === "date"
          ? new Date(application[field]).toISOString()
          : String(application[field] ?? "");

      const newValue =
        field === "date"
          ? new Date(updates[field]).toISOString()
          : String(updates[field] ?? "");

      if (oldValue !== newValue) {
        changedFields.push({
          field,
          oldValue,
          newValue,
        });
      }
    }

    if (changedFields.length > 0) {
      const descriptions = changedFields.map(
        (item) => item.field
      );

      activityEvents.push({
        action: "details_updated",
        description: `Updated application details: ${descriptions.join(", ")}`,
        oldValue: changedFields
          .map((item) => `${item.field}: ${item.oldValue}`)
          .join(" | "),
        newValue: changedFields
          .map((item) => `${item.field}: ${item.newValue}`)
          .join(" | "),
      });
    }

    // Apply updates
    Object.assign(application, updates);

    // Save activity events in MongoDB
    if (activityEvents.length > 0) {
      application.activity.push(...activityEvents);
    }

    await application.save();

    return res.status(200).json({
      success: true,
      message: "Application updated successfully",
      application,
    });
  } catch (error) {
    console.error("Update application error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to update application",
    });
  }
});

// DELETE APPLICATION
router.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid application ID",
      });
    }

    const application = await Application.findOneAndDelete({
      _id: id,
      user: req.userId,
    });

    if (!application) {
      return res.status(404).json({
        success: false,
        message: "Application not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Application deleted successfully",
    });
  } catch (error) {
    console.error("Delete application error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to delete application",
    });
  }
});

module.exports = router;
