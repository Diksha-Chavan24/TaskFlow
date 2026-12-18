/**
 * MANUAL-ONLY helper script to assign existing unowned legacy tasks
 * (tasks without a `user` field) to a registered user account.
 *
 * Usage:
 *   node scripts/assignLegacyTasks.js <user-email>
 *
 * This script is NEVER run automatically by the application.
 */

const path = require("path");
const dotenv = require("dotenv");
const mongoose = require("mongoose");
const User = require("../models/User");
const Task = require("../models/Task");

dotenv.config({ path: path.resolve(__dirname, "../.env") });

async function run() {
    const emailArg = (process.argv[2] || "").trim().toLowerCase();
    if (!emailArg) {
        console.error("Usage: node scripts/assignLegacyTasks.js <user-email>");
        process.exit(1);
    }

    if (!process.env.MONGO_URI) {
        console.error("MONGO_URI is missing from server/.env");
        process.exit(1);
    }

    await mongoose.connect(process.env.MONGO_URI);

    const user = await User.findOne({ email: emailArg });
    if (!user) {
        console.error(`No user found with email: ${emailArg}`);
        await mongoose.disconnect();
        process.exit(1);
    }

    const legacyFilter = {
        $or: [{ user: { $exists: false } }, { user: null }]
    };

    const result = await Task.updateMany(legacyFilter, {
        $set: { user: user._id }
    });

    console.log(
        `Assigned ${result.modifiedCount} legacy task(s) to ${user.name} (${user.email}).`
    );

    await mongoose.disconnect();
}

run().catch(async (error) => {
    console.error("Failed to assign legacy tasks:", error.message);
    await mongoose.disconnect().catch(() => {});
    process.exit(1);
});
