require("dotenv").config();
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const Application = require("./models/Application");

const app = express();
app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
    res.send("Welcome to CareerTrack Backend!");
});
app.get("/api/health", (req, res) => {
    res.json({
        success: true,
        message: "CareerTrack API is working!"
    });
});
 app.post("/api/applications", async (req, res) => {
    const { company, role, status } = req.body;

    if (!company || !role || !status) {
        return res.status(400).json({
            success: false,
            message: "Please provide company, role and status."
        });
    }

    const savedApplication = await Application.create({
    company,
    role,
    status
});

res.status(201).json({
    success: true,
    message: "Application saved successfully!",
    data: savedApplication
});
});
app.get("/api/applications", async (req, res) => {
    try {
        const applications = await Application.find();

        res.status(200).json({
            success: true,
            count: applications.length,
            data: applications
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to fetch applications."
        });
    }
});
app.put("/api/applications/:id", async (req, res) => {
    try {
        const { company, role, status } = req.body;

        const updatedApplication = await Application.findByIdAndUpdate(
            req.params.id,
            { company, role, status },
            { new: true, runValidators: true }
        );

        if (!updatedApplication) {
            return res.status(404).json({
                success: false,
                message: "Application not found."
            });
        }

        res.status(200).json({
            success: true,
            message: "Application updated successfully!",
            data: updatedApplication
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to update application."
        });
    }
});
app.delete("/api/applications/:id", async (req, res) => {
    try {
        const deletedApplication = await Application.findByIdAndDelete(
            req.params.id
        );

        if (!deletedApplication) {
            return res.status(404).json({
                success: false,
                message: "Application not found."
            });
        }

        res.status(200).json({
            success: true,
            message: "Application deleted successfully!"
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to delete application."
        });
    }
});
mongoose.connect(process.env.MONGO_URI)
    .then(() => {
        console.log("MongoDB connected successfully!");
    })
    .catch((error) => {
        console.log("MongoDB connection failed:", error);
    });

app.listen(5000, () => {
    console.log("Server is running on port 5000");
});

