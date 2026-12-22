
const mongoose = require("mongoose");

const studySessionSchema = new mongoose.Schema(
    {
        subject: {
            type: String,
            required: [true, "Subject is required"],
            trim: true
        },

        topic: {
            type: String,
            required: [true, "Topic is required"],
            trim: true
        },

        studyDate: {
            type: Date,
            required: [true, "Study date is required"]
        },

        duration: {
            type: Number,
            required: [true, "Duration is required"],
            min: [1, "Duration must be greater than zero"]
        },

        reminderTime: {
            type: String,
            required: [true, "Reminder time is required"]
        },

        status: {
            type: String,
            enum: ["Pending", "Completed"],
            default: "Pending"
        },

        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("StudySession", studySessionSchema);
