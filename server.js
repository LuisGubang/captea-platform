/**
 * CAPTEA Platform - Express Server
 * Serves the SPA with optimized middleware and error handling
 * @version 1.0.0
 */

const express = require("express");
const path = require("path");
const chalk = require("chalk");
const session = require("express-session");

const app = express();
const port = process.env.PORT || 3000;
const isDevelopment = process.env.NODE_ENV !== "production";

// Parse JSON bodies for API endpoints
app.use(express.json());

// Session middleware (dev-friendly defaults) - replace store in production
app.use(
  session({
    secret: process.env.SESSION_SECRET || "dev-secret-captea",
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: false,
      sameSite: "lax",
      maxAge: 1000 * 60 * 60 * 24, // 1 day
    },
  })
);

// Security headers middleware
app.use((req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("X-XSS-Protection", "1; mode=block");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  next();
});

// Request logging middleware (development only)
if (isDevelopment) {
  app.use((req, res, next) => {
    const timestamp = new Date().toLocaleTimeString();
    const method = req.method;
    const url = req.url;

    // Only log non-asset requests to keep console clean
    if (!url.match(/\.(css|js|png|jpg|jpeg|gif|svg|ico|woff|woff2|ttf)$/)) {
      console.log(
        chalk.gray(`[${timestamp}]`),
        chalk.cyan(method.padEnd(4)),
        chalk.white(url)
      );
    }
    next();
  });
}

// Serve static files with caching headers
app.use(
  express.static(path.join(__dirname, "public"), {
    maxAge: isDevelopment ? 0 : "1d",
    etag: true,
    lastModified: true,
  })
);

// Mount API routes
app.use("/api/auth", require("./routes/auth"));
// Posts API
app.use("/api/posts", require("./routes/posts"));
// Profile API
app.use("/api/profile", require("./routes/profile"));

// SPA Fallback - serves index.html for all routes
app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

// Enhanced startup banner
function displayStartupBanner() {
  console.clear();
  console.log(
    chalk.cyan("\n═══════════════════════════════════════════════════════════")
  );
  console.log(
    chalk.white.bold(
      "                    CAPTEA Platform Server                    "
    )
  );
  console.log(
    chalk.cyan("═══════════════════════════════════════════════════════════\n")
  );

  console.log(chalk.green("✅ Server Status:"), chalk.white.bold("RUNNING"));
  console.log(chalk.green("✅ Environment:"), chalk.white("Development"));
  console.log(chalk.green("✅ Port:"), chalk.white(port));

  console.log(
    chalk.cyan("\n───────────────────────────────────────────────────────────")
  );
  console.log(chalk.white.bold("  🌐 Local Access:"));
  console.log(
    chalk.cyan("     →"),
    chalk.green.bold(`http://localhost:${port}`)
  );
  console.log(chalk.cyan("     →"), chalk.green(`http://127.0.0.1:${port}`));

  console.log(
    chalk.cyan("\n───────────────────────────────────────────────────────────")
  );
  console.log(chalk.white.bold("  📱 Available Routes:"));
  console.log(chalk.gray("     /                "), chalk.white("→ Home Feed"));
  console.log(
    chalk.gray("     /login.html      "),
    chalk.white("→ Login Page")
  );
  console.log(
    chalk.gray("     /register.html   "),
    chalk.white("→ Registration")
  );
  console.log(
    chalk.gray("     /explore.html    "),
    chalk.white("→ Explore Content")
  );
  console.log(chalk.gray("     /chat.html       "), chalk.white("→ Messaging"));
  console.log(
    chalk.gray("     /profile.html    "),
    chalk.white("→ User Profile")
  );
  console.log(
    chalk.gray("     /activity.html   "),
    chalk.white("→ Notifications")
  );

  console.log(
    chalk.cyan("\n───────────────────────────────────────────────────────────")
  );
  console.log(chalk.white.bold("  🔐 Authentication:"));
  console.log(
    chalk.yellow("     ⚠️  Prototype Mode"),
    chalk.gray("(Client-side only)")
  );
  console.log(chalk.gray("     • Any credentials accepted for demo"));
  console.log(chalk.gray("     • Session stored in browser localStorage"));

  console.log(
    chalk.cyan("\n───────────────────────────────────────────────────────────")
  );
  console.log(chalk.white.bold("  🚀 Quick Commands:"));
  console.log(
    chalk.gray("     npm start       "),
    chalk.white("→ Start server only")
  );
  console.log(
    chalk.gray("     npm run share   "),
    chalk.white("→ Create ngrok tunnel")
  );
  console.log(
    chalk.gray("     npm run dev     "),
    chalk.white("→ Server + ngrok together")
  );

  console.log(
    chalk.cyan("\n───────────────────────────────────────────────────────────")
  );
  console.log(chalk.white.bold("  💡 Development Tips:"));
  console.log(
    chalk.gray("     • Edit files and refresh browser (no build step)")
  );
  console.log(
    chalk.gray("     • Check docs/AUTH.md for authentication details")
  );
  console.log(chalk.gray("     • Press Ctrl+C to stop the server"));

  console.log(
    chalk.cyan(
      "\n═══════════════════════════════════════════════════════════\n"
    )
  );
  console.log(chalk.green.bold("  ✨ Server ready! Waiting for requests...\n"));
}

// Start the server
const server = app.listen(port, () => {
  displayStartupBanner();
});

// Graceful shutdown
process.on("SIGINT", () => {
  console.log(chalk.yellow("\n\n🛑 Shutting down server..."));
  server.close(() => {
    console.log(chalk.green("✅ Server stopped gracefully\n"));
    process.exit(0);
  });
});

process.on("SIGTERM", () => {
  server.close(() => {
    process.exit(0);
  });
});

// Export for use in share-server
module.exports = { app, server, port };
