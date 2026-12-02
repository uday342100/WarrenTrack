
// app.js → creates server with Express app, Configures Express application, middleware, API routes and error handling.
const express = require("express");
const cors = require("cors");
const errorMiddleware = require("./middleware/errorMiddleware");

const extractionRoutes = require("./routes/extractionRoutes");
const uploadRoutes = require("./routes/uploadRoutes");
const purchaseRoutes = require("./routes/purchaseRoutes");
const messageRoutes = require("./routes/messageRoutes");
const knowledgeRoutes = require("./routes/knowledgeRoutes");

const app = express();

// Global Middleware
app.use(cors({
  origin: "*",//Iska matlab kisi bhi origin se browser request allow karna.
  methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"], //methods ka matlab hai ki kon se http methods allow karna.
  allowedHeaders: ["Content-Type", "Authorization"], 
}));
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

// Health Check Endpoint
app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    message: "AI Return & Warranty Guardian API is running",
    timestamp: new Date().toISOString(),
  });
});


// API Routes
app.use("/api/extract", extractionRoutes);
app.use("/api/upload", uploadRoutes);
app.use("/api/purchases", purchaseRoutes);
app.use("/api/messages", messageRoutes);
app.use("/api/knowledge", knowledgeRoutes);

// 404 Route Handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: {
      message: `Endpoint not found: ${req.method} ${req.originalUrl}`,
    },
  });
});

// Global Error Middleware
app.use(errorMiddleware);

module.exports = app; 




