const mongoose = require("mongoose");
const applicationSchema = new mongoose.Schema({
    company: {
        type: String,
        required: true
    },

    role: {
        type: String,
        required: true
    },

    status: {
        type: String,
        required: true,
        enum: ["Applied", "Interview", "Selected", "Rejected"]
    },

    appliedDate: {
        type: Date,
        default: Date.now
    }
});
const Application = mongoose.model("Application", applicationSchema);

module.exports = Application;