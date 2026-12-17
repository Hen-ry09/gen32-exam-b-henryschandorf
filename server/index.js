import mongoose from "mongoose";
import { createApp } from "./app.js";
import Fabric from "./models/Fabric.js";

const PORT = process.env.PORT || 4000;
const MONGO_URI = process.env.MONGO_URI;
const CLIENT_URL = process.env.CLIENT_URL;

if (!MONGO_URI) {
    throw new Error("MONGO_URI is not configured");
}

if (!CLIENT_URL) {
    throw new Error("CLIENT_URL is not configured");
}

async function startServer() {
    try {
        await mongoose.connect(MONGO_URI);

        console.log("Database connected");

        const app = createApp(Fabric, { clientUrl: CLIENT_URL });

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });
    } catch (error) {
        console.error("Database connection failed");
        process.exit(1);
    }
}

startServer();

