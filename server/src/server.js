import "dotenv/config";
import express from "express";
import helmet from "helmet";
import cors from "cors";
import connectDB from "./config/db.js";
import incidentRoutes from "./routes/incidentRoutes.js";
import { createServer } from "node:http";
import { Server } from "socket.io";

//Create the Express application.
const app = express();

//Create an HTTP server using the Express application.
const httpServer = createServer(app);

//Attach Socket.IO to the HTTP server.
const io = new Server(httpServer, {
  cors: {
    //Allow requests from React development server.
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    //Allow the HTTP methods used by the client
    methods: ["GET", "POST", "PATCH"],
  },
});

//Make Socket.IO avaliable inside Express controllers.
app.set("io", io);

//listen for browser connections.
io.on("connection", (socket) => {
  console.log(`Client connected: ${socket.id}`);

  //Listen for the browser disconnecting,
  socket.on("disconnect", () => {
    console.log(`Client disconnected: ${socket.id}`);
  });
});

//Get the port from enviroment variables
//Use port 5000 if PORT is not defined
const PORT = process.env.PORT || 5000;

// Middleware

//Add security-related HTTP headers.
app.use(helmet());

//Allow requests from other origins
app.use(cors());

//Allow Express to read JSON request bodies.
app.use(express.json());

//Allow Express to read URL-encoded request bodies
app.use(express.urlencoded({ extended: true }));

//Incident API routes
app.use("/api/incidents", incidentRoutes);

//Routes

// Health check route.
// Allows us to verify that the API is responding.
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "API is healthy.",
  });
});

//Start the server

async function startServer() {
  try {
    //Connect to MongoDB before starting Express.
    await connectDB();

    //Server Start Up Code
    httpServer.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    //Stop startup if MongoDB connection fails.
    console.log("Server startup failed:", error.message);

    process.exit(1);
  }
}

// Handle requests that do not match any route.
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found.",
  });
});

// Centralized error-handling middleware.
app.use((error, req, res, next) => {
  console.error("API Error:", error);

  // Handle Mongoose validation errors.
  if (error.name === "ValidationError") {
    return res.status(400).json({
      success: false,
      message: "Validation failed.",
      errors: Object.values(error.errors).map((item) => item.message),
    });
  }

  // Handle invalid MongoDB ObjectIds.
  if (error.name === "CastError") {
    return res.status(400).json({
      success: false,
      message: "Invalid resource ID.",
    });
  }

  // Handle duplicate database values.
  if (error.code === 11000) {
    return res.status(409).json({
      success: false,
      message: "A record with this value already exists.",
    });
  }

  // Handle unexpected errors.
  return res.status(500).json({
    success: false,
    message: "Internal server error.",
  });
});

startServer();
