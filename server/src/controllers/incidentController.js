import mongoose from "mongoose";
import Incident from "../models/Incident.js";

// Allowed values for incident priority.
const allowedPriorities = ["low", "medium", "high", "critical"];

// Allowed values for incident status.
const allowedStatuses = ["open", "in_progress", "resolved"];

// Reusable function for sending error responses.
function sendError(res, statusCode, message) {
  return res.status(statusCode).json({
    success: false,
    message,
  });
}

// Validate that a value is a non-empty string within a length range.
function isValidString(value, minLength, maxLength) {
  return (
    typeof value === "string" &&
    value.trim().length >= minLength &&
    value.trim().length <= maxLength
  );
}

// --------------------------------------------------
// GET /api/incidents
// Retrieve all incidents with optional filters.
// --------------------------------------------------

export async function getIncidents(req, res, next) {
  try {
    // Build the database query.
    const filters = {};

    // Apply an exact-match status filter if provided.
    if (req.query.status !== undefined) {
      if (
        typeof req.query.status !== "string" ||
        !allowedStatuses.includes(req.query.status)
      ) {
        return sendError(res, 400, "Invalid incident status filter.");
      }

      filters.status = req.query.status;
    }

    // Apply an exact-match priority filter if provided.
    if (req.query.priority !== undefined) {
      if (
        typeof req.query.priority !== "string" ||
        !allowedPriorities.includes(req.query.priority)
      ) {
        return sendError(res, 400, "Invalid incident priority filter.");
      }

      filters.priority = req.query.priority;
    }

    // Find incidents and sort by most recently updated.
    const incidents = await Incident.find(filters).sort({
      updatedAt: -1,
    });

    return res.status(200).json({
      success: true,
      count: incidents.length,
      data: incidents,
    });
  } catch (error) {
    next(error);
  }
}

// --------------------------------------------------
// GET /api/incidents/:id
// Retrieve one incident by its MongoDB ID.
// --------------------------------------------------

export async function getIncidentById(req, res, next) {
  try {
    const { id } = req.params;

    // Check whether the supplied ID is a valid MongoDB ObjectId.
    if (!mongoose.isObjectIdOrHexString(id)) {
      return sendError(res, 400, "Invalid incident ID.");
    }

    // Find the incident in MongoDB.
    const incident = await Incident.findById(id);

    // Return 404 if the incident does not exist.
    if (!incident) {
      return sendError(res, 404, "Incident not found.");
    }

    return res.status(200).json({
      success: true,
      data: incident,
    });
  } catch (error) {
    next(error);
  }
}

// --------------------------------------------------
// POST /api/incidents
// Create a new incident.
// --------------------------------------------------

export async function createIncident(req, res, next) {
  try {
    const { title, description, priority, reportedBy } = req.body;

    // Only allow fields defined by the create API contract.
    const allowedFields = ["title", "description", "priority", "reportedBy"];

    const unknownFields = Object.keys(req.body).filter(
      (field) => !allowedFields.includes(field),
    );

    if (unknownFields.length > 0) {
      return sendError(
        res,
        400,
        `Unexpected fields: ${unknownFields.join(", ")}`,
      );
    }

    // Check required fields.
    if (!title || !description || !reportedBy) {
      return sendError(
        res,
        400,
        "Title, description, and reportedBy are required.",
      );
    }

    // Validate title length.
    if (!isValidString(title, 3, 100)) {
      return sendError(
        res,
        400,
        "Title must contain between 3 and 100 characters.",
      );
    }

    // Validate description length.
    if (!isValidString(description, 1, 2000)) {
      return sendError(
        res,
        400,
        "Description must contain between 1 and 2000 characters.",
      );
    }

    // Validate reporter name length.
    if (!isValidString(reportedBy, 2, 100)) {
      return sendError(
        res,
        400,
        "Reporter name must contain between 2 and 100 characters.",
      );
    }

    // Validate priority if the client provides one.
    if (priority !== undefined && !allowedPriorities.includes(priority)) {
      return sendError(
        res,
        400,
        "Priority must be low, medium, high, or critical.",
      );
    }

    // Create the incident.
    const incident = new Incident({
      title: title.trim(),
      description: description.trim(),
      reportedBy: reportedBy.trim(),

      // Mongoose uses medium when priority is omitted.
      priority,

      // The schema defaults status to open.
      // Add the initial activity entry.
      activity: [
        {
          action: "created",
          message: "Incident created.",
          actor: reportedBy.trim(),
        },
      ],
    });

    // Save the incident to MongoDB.
    await incident.save();

    // Get the Socket.IO server from the Express application.
    const io = req.app.get("io");

    // Notify all connected browsers that an incident was created.
    if (io) {
      io.emit("incident:created", { incident });
    }

    return res.status(201).json({
      success: true,
      message: "Incident created successfully.",
      data: incident,
    });
  } catch (error) {
    next(error);
  }
}

// --------------------------------------------------
// PATCH /api/incidents/:id
// Update an existing incident.
// --------------------------------------------------

export async function updateIncident(req, res, next) {
  try {
    const { id } = req.params;

    // Check whether the supplied ID is valid.
    if (!mongoose.isObjectIdOrHexString(id)) {
      return sendError(res, 400, "Invalid incident ID.");
    }

    // Only allow these fields to be updated.
    // actor is accepted as activity metadata, not stored
    // as an Incident document field.
    const allowedFields = [
      "title",
      "description",
      "priority",
      "status",
      "actor",
    ];

    const unknownFields = Object.keys(req.body).filter(
      (field) => !allowedFields.includes(field),
    );

    if (unknownFields.length > 0) {
      return sendError(
        res,
        400,
        `Unexpected fields: ${unknownFields.join(", ")}`,
      );
    }

    // Prevent empty updates.
    const updateFields = Object.keys(req.body).filter(
      (field) => field !== "actor",
    );

    if (updateFields.length === 0) {
      return sendError(res, 400, "No incident fields provided to update.");
    }

    // Find the existing incident.
    const incident = await Incident.findById(id);

    if (!incident) {
      return sendError(res, 404, "Incident not found.");
    }

    // Validate title if provided.
    if (
      req.body.title !== undefined &&
      !isValidString(req.body.title, 3, 100)
    ) {
      return sendError(
        res,
        400,
        "Title must contain between 3 and 100 characters.",
      );
    }

    // Validate description if provided.
    if (
      req.body.description !== undefined &&
      !isValidString(req.body.description, 1, 2000)
    ) {
      return sendError(
        res,
        400,
        "Description must contain between 1 and 2000 characters.",
      );
    }

    // Validate priority if provided.
    if (
      req.body.priority !== undefined &&
      !allowedPriorities.includes(req.body.priority)
    ) {
      return sendError(
        res,
        400,
        "Invalid priority. Use low, medium, high, or critical.",
      );
    }

    // Validate status if provided.
    if (
      req.body.status !== undefined &&
      !allowedStatuses.includes(req.body.status)
    ) {
      return sendError(
        res,
        400,
        "Invalid status. Use open, in_progress, or resolved.",
      );
    }

    // Determine who performed the update.
    const actor = req.body.actor === undefined ? "System" : req.body.actor;

    if (!isValidString(actor, 2, 100)) {
      return sendError(
        res,
        400,
        "Activity actor must contain between 2 and 100 characters.",
      );
    }

    // Remember the previous values before updating.
    const previousStatus = incident.status;
    const previousPriority = incident.priority;

    // Update only the fields allowed by the API.
    for (const field of updateFields) {
      if (typeof req.body[field] === "string") {
        incident[field] = req.body[field].trim();
      } else {
        incident[field] = req.body[field];
      }
    }

    // Record a status change in the activity history.
    if (req.body.status !== undefined && previousStatus !== incident.status) {
      incident.activity.push({
        action: "status_updated",
        message: `Status changed from ${previousStatus} to ${incident.status}.`,
        actor: actor.trim(),
      });
    }

    // Record a priority change in the activity history.
    if (
      req.body.priority !== undefined &&
      previousPriority !== incident.priority
    ) {
      incident.activity.push({
        action: "priority_updated",
        message: `Priority changed from ${previousPriority} to ${incident.priority}.`,
        actor: actor.trim(),
      });
    }

    // Save the updated incident.
    await incident.save();

    // Get the Socket.IO server from the Express application.
    const io = req.app.get("io");

    // Notify all connected browsers that an incident was updated.
    if (io) {
      io.emit("incident:updated", { incident });
    }

    return res.status(200).json({
      success: true,
      message: "Incident updated successfully.",
      data: incident,
    });
  } catch (error) {
    next(error);
  }
}
