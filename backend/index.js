
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const Application = require("./models/Application");
const User = require("./models/User");

const app = express();

app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 5000;

if (!process.env.JWT_SECRET) {
    console.error("JWT_SECRET is missing from .env");
    process.exit(1);
}

// Generate authentication token
const generateToken = (userId) => {
    return jwt.sign(
        { userId },
        process.env.JWT_SECRET,
        { expiresIn: "7d" }
    );
};

// Verify authentication token
const authenticateUser = (req, res, next) => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({
            success: false,
            message: "Authentication required. Please login."
        });
    }

    const token = authHeader.split(" ")[1];

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded;
        next();
    } catch (error) {
        return res.status(401).json({
            success: false,
            message: "Invalid or expired token. Please login again."
        });
    }
};

// Basic routes
app.get("/", (req, res) => {
    res.send("Welcome to CareerTrack Backend!");
});

app.get("/api/health", (req, res) => {
    res.json({
        success: true,
        message: "CareerTrack API is working!"
    });
});

// SIGNUP
app.post("/api/auth/signup", async (req, res) => {
    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({
                success: false,
                message: "Please provide name, email and password."
            });
        }

        if (password.length < 6) {
            return res.status(400).json({
                success: false,
                message: "Password must contain at least 6 characters."
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const existingUser = await User.findOne({
            email: normalizedEmail
        });

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "An account with this email already exists."
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = await User.create({
            name: name.trim(),
            email: normalizedEmail,
            password: hashedPassword
        });

        const token = generateToken(newUser._id.toString());

        return res.status(201).json({
            success: true,
            message: "Account created successfully!",
            token,
            user: {
                id: newUser._id,
                name: newUser.name,
                email: newUser.email
            }
        });
    } catch (error) {
        console.error("Signup error:", error);

        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "An account with this email already exists."
            });
        }

        return res.status(500).json({
            success: false,
            message: "Unable to create account."
        });
    }
});

// LOGIN
app.post("/api/auth/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Please provide email and password."
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const existingUser = await User.findOne({
            email: normalizedEmail
        });

        if (!existingUser) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            });
        }

        const isPasswordCorrect = await bcrypt.compare(
            password,
            existingUser.password
        );

        if (!isPasswordCorrect) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            });
        }

        const token = generateToken(existingUser._id.toString());

        return res.status(200).json({
            success: true,
            message: "Login successful!",
            token,
            user: {
                id: existingUser._id,
                name: existingUser.name,
                email: existingUser.email
            }
        });
    } catch (error) {
        console.error("Login error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to login."
        });
    }
});

// ADD APPLICATION
app.post("/api/applications", authenticateUser, async (req, res) => {
    try {
        const { company, role, status } = req.body;

        const allowedStatuses = [
            "Applied",
            "Interview",
            "Selected",
            "Rejected"
        ];

        if (!company?.trim() || !role?.trim() || !status) {
            return res.status(400).json({
                success: false,
                message: "Please provide company, role and status."
            });
        }

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Please provide a valid status."
            });
        }

        const savedApplication = await Application.create({
            userId: req.user.userId,
            company: company.trim(),
            role: role.trim(),
            status
        });

        return res.status(201).json({
            success: true,
            message: "Application saved successfully!",
            data: savedApplication
        });
    } catch (error) {
        console.error("Add application error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to save application."
        });
    }
});

// GET LOGGED-IN USER'S APPLICATIONS
app.get("/api/applications", authenticateUser, async (req, res) => {
    try {
        const applications = await Application.find({
            userId: req.user.userId
        }).sort({ appliedDate: -1 });

        return res.status(200).json({
            success: true,
            count: applications.length,
            data: applications
        });
    } catch (error) {
        console.error("Fetch applications error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch applications."
        });
    }
});

// UPDATE APPLICATION
app.put("/api/applications/:id", authenticateUser, async (req, res) => {
    try {
        const { company, role, status } = req.body;

        const allowedStatuses = [
            "Applied",
            "Interview",
            "Selected",
            "Rejected"
        ];

        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid application ID."
            });
        }

        if (!company?.trim() || !role?.trim() ||
            !allowedStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Please provide valid company, role and status."
            });
        }

        const updatedApplication = await Application.findOneAndUpdate(
            {
                _id: req.params.id,
                userId: req.user.userId
            },
            {
                company: company.trim(),
                role: role.trim(),
                status
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!updatedApplication) {
            return res.status(404).json({
                success: false,
                message: "Application not found."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Application updated successfully!",
            data: updatedApplication
        });
    } catch (error) {
        console.error("Update application error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to update application."
        });
    }
});

// DELETE APPLICATION
app.delete("/api/applications/:id", authenticateUser, async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid application ID."
            });
        }

        const deletedApplication = await Application.findOneAndDelete({
            _id: req.params.id,
            userId: req.user.userId
        });

        if (!deletedApplication) {
            return res.status(404).json({
                success: false,
                message: "Application not found."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Application deleted successfully!"
        });
    } catch (error) {
        console.error("Delete application error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to delete application."
        });
    }
});

// Connect to MongoDB, then start server
mongoose.connect(process.env.MONGO_URI)
    .then(() => {
        console.log("MongoDB connected successfully!");

        app.listen(PORT, () => {
            console.log(`Server is running on port ${PORT}`);
        });
    })
    .catch((error) => {
        console.error("MongoDB connection failed:", error.message);
        process.exit(1);
    });
