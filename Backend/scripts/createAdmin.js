require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const connectDB = require("../config/db");
const Admin = require("../models/Admin");

const createAdmin = async () => {
    try {
        const { ADMIN_USERNAME, ADMIN_PASSWORD } = process.env;

        if (!ADMIN_USERNAME || !ADMIN_PASSWORD) {
            throw new Error("Admin credentials are missing.");
        }

        if (ADMIN_PASSWORD.length < 12) {
            throw new Error("Admin password must be at least 12 characters.");
        }

        await connectDB();

        const existingAdmin = await Admin.findOne({
            username: ADMIN_USERNAME
        });

        if (existingAdmin) {
            console.log("An admin with this username already exists.");
            return;
        }

        const hashedPassword = await bcrypt.hash(ADMIN_PASSWORD, 12);

        await Admin.create({
            username: ADMIN_USERNAME,
            password: hashedPassword
        });

        console.log("Admin account created successfully!");

    } catch (error) {
        console.error("Admin creation failed:", error.message);
        process.exitCode = 1;
    } finally {
        await mongoose.disconnect();
    }
};

createAdmin();