import mongoose from "mongoose";

//Define the structure and validation rules for an incident
const incidentSchema = new mongoose.Schema(
  {
    //Incident title
    title: {
      type: String,
      required: [true, "Incident title is required."],
      trim: true,
      minlength: [3, "Title must contain at least 3 characters."],
      maxlength: [100, "Title cannot exceed 100 characters"],
    },

    //Incident title.
    description: {
      type: String,
      required: [true, "Incident description is required"],
      trim: true,
      maxlength: [2000, "Description cannot exceed 2000 characters. "],
    },

    // How serious the incident is.
    priority: {
      type: String,
      enum: ["low", "medium", "high", "critical"],
      default: "medium",
    },

    // Current progress of the incident.
    status: {
      type: String,
      enum: ["open", "in_progress", "resolved"],
      default: "open",
    },
    // Person who reported the incident.
    reportedBy: {
      type: String,
      required: [true, "Reporter name is required."],
      trim: true,
    },
    // History of actions performed on this incident.
    activity: [
      {
        action: {
          type: String,
          required: [true, "Activity action is required."],
          trim: true,
        },

        message: {
          type: String,
          required: [true, "Activity message is required."],
          trim: true,
        },

        actor: {
          type: String,
          required: [true, "Activity actor is required."],
          trim: true,
        },

        createdAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],
  },

  // Automatically create createdAt and updatedAt fields.
  {
    timestamps: true,
  },
);

//Create and export the Incident model.

const Incident = mongoose.model("Incident", incidentSchema);

export default Incident;
