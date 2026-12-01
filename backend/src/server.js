
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const swaggerUi = require("swagger-ui-express");
const rateLimit = require("express-rate-limit");
const path = require("path");
const http = require("http");

// Database and configuration
const pool = require("./config/database");
const swaggerSpec = require("./config/swagger");

// Routes
const userRoutes = require("./routes/userRoutes");
const authRoutes = require("./routes/authRoutes");
const announcementRoutes = require("./routes/announcementRoutes");
const eventRoutes = require("./routes/eventRoutes");
const clubRoutes = require("./routes/clubRoutes");
const facilityRoutes = require("./routes/facilityRoutes");
const serviceCategoryRoutes = require("./routes/serviceCategoryRoutes");
const serviceRequestRoutes = require("./routes/serviceRequestRoutes");
const requestAssignmentRoutes = require("./routes/requestAssignmentRoutes");
const feedbackRoutes = require("./routes/feedbackRoutes");
const emergencyAlertRoutes = require("./routes/emergencyAlertRoutes");
const emergencyContactRoutes = require("./routes/emergencyContactRoutes");
const notificationRoutes = require("./routes/notificationRoutes");
const attachmentRoutes = require("./routes/attachmentRoutes");
const deviceTokenRoutes = require("./routes/deviceTokenRoutes");

// Middleware
const notFoundMiddleware = require("./middleware/notFoundMiddleware");
const errorMiddleware = require("./middleware/errorMiddleware");

const app = express();
const server = http.createServer(app);

const PORT = Number(process.env.PORT) || 5000;
const NODE_ENV = process.env.NODE_ENV || "development";
const IS_PRODUCTION = NODE_ENV === "production";

// Trust proxy should only be enabled with the correct
// number of trusted reverse proxies in production.
if (IS_PRODUCTION && process.env.TRUST_PROXY_HOPS) {
  const hops = Number(process.env.TRUST_PROXY_HOPS);

  if (!Number.isInteger(hops) || hops < 1) {
    throw new Error("TRUST_PROXY_HOPS must be a positive integer.");
  }

  app.set("trust proxy", hops);
}

// Security headers
app.use(
  helmet({
    crossOriginResourcePolicy: {
      policy: "cross-origin",
    },
  })
);

// CORS configuration
const allowedOrigins = (process.env.CLIENT_URL || "")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests without an Origin header, such as
      // server-to-server and native mobile app requests.
      if (!origin) {
        return callback(null, true);
      }

      // Development convenience. Production must use an allowlist.
      if (!IS_PRODUCTION) {
        return callback(null, true);
      }

      if (allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      return callback(new Error("Origin not allowed by CORS"));
    },
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: false,
  })
);

// Request parsing and size limits
app.use(express.json({ limit: "1mb" }));
app.use(
  express.urlencoded({
    extended: true,
    limit: "1mb",
  })
);

// General API rate limiting
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 300,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many requests. Please try again later.",
  },
});

app.use("/api", apiLimiter);

// Authentication rate limiting
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many authentication attempts. Please try again later.",
  },
});

// Health check
app.get("/api/health", async (req, res) => {
  try {
    await pool.query("SELECT 1");

    return res.status(200).json({
      success: true,
      message: "University Campus Life & Services API is healthy.",
      server: "Running",
      database: "Connected",
      environment: NODE_ENV,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Health check database error:", error.message);

    return res.status(503).json({
      success: false,
      message: "Database connection is unavailable.",
      server: "Running",
      database: "Disconnected",
    });
  }
});

// Root endpoint
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "University Campus Life & Services API is running.",
    documentation: "/api-docs",
    health: "/api/health",
  });
});

// Authentication routes
app.use("/api/auth", authLimiter, authRoutes);

// Application routes
app.use("/api/users", userRoutes);
app.use("/api/announcements", announcementRoutes);
app.use("/api/events", eventRoutes);
app.use("/api/clubs", clubRoutes);
app.use("/api/facilities", facilityRoutes);
app.use("/api/service-categories", serviceCategoryRoutes);
app.use("/api/service-requests", serviceRequestRoutes);
app.use("/api/request-assignments", requestAssignmentRoutes);
app.use("/api/feedback", feedbackRoutes);
app.use("/api/emergency-alerts", emergencyAlertRoutes);
app.use("/api/emergency-contacts", emergencyContactRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/attachments", attachmentRoutes);
app.use("/api/device-tokens", deviceTokenRoutes);

// Uploaded files
// Keep this public only for files intended to be publicly accessible.
// Private attachments need authenticated download routes.
app.use(
  "/uploads",
  express.static(path.join(__dirname, "../uploads"), {
    dotfiles: "deny",
    index: false,
    fallthrough: false,
    maxAge: IS_PRODUCTION ? "1d" : 0,
  })
);

// Swagger documentation
app.use(
  "/api-docs",
  swaggerUi.serve,
  swaggerUi.setup(swaggerSpec, {
    customSiteTitle: "University Campus Life & Services API Documentation",
    swaggerOptions: {
      persistAuthorization: true,
      docExpansion: "list",
      displayRequestDuration: true,
      filter: true,
      tryItOutEnabled: !IS_PRODUCTION,
    },
  })
);

// Swagger JSON specification
app.get("/api-docs.json", (req, res) => {
  res.status(200).json(swaggerSpec);
});

// 404 handler
app.use(notFoundMiddleware);

// Centralized error handler (must be last)
app.use(errorMiddleware);

// Start server
const startServer = async () => {
  try {
    await pool.query("SELECT 1");

    console.log("-----------------------------------------");
    console.log("PostgreSQL Database: Connected");
    console.log(`Environment: ${NODE_ENV}`);

    server.listen(PORT, () => {
      console.log("University Campus Life & Services API");
      console.log("-----------------------------------------");
      console.log(`Server: http://localhost:${PORT}`);
      console.log(`Swagger: http://localhost:${PORT}/api-docs`);
      console.log(`Health: http://localhost:${PORT}/api/health`);
      console.log("-----------------------------------------");
    });
  } catch (error) {
    console.error("Application startup failed:", error.message);
    await pool.end().catch(() => {});
    process.exit(1);
  }
};

// Graceful shutdown
let isShuttingDown = false;

const shutdown = async (signal) => {
  if (isShuttingDown) return;

  isShuttingDown = true;
  console.log(`\n${signal} received. Shutting down gracefully...`);

  const forceExitTimer = setTimeout(() => {
    console.error("Graceful shutdown timed out.");
    process.exit(1);
  }, 10000);

  forceExitTimer.unref();

  try {
    if (server.listening) {
      await new Promise((resolve, reject) => {
        server.close((error) => {
          if (error) return reject(error);
          resolve();
        });
      });
    }

    await pool.end();

    console.log("HTTP server closed.");
    console.log("PostgreSQL connection pool closed.");
    console.log("Shutdown completed.");

    clearTimeout(forceExitTimer);
    process.exit(0);
  } catch (error) {
    console.error("Shutdown error:", error.message);
    process.exit(1);
  }
};

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));

startServer();

module.exports = { app, server };
