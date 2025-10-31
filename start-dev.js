#!/usr/bin/env node

/**
 * CAPTEA Platform - Development Starter
 * Orchestrates Express server and ngrok tunnel startup
 * @version 1.0.0
 */

const { spawn } = require("child_process");
const chalk = require("chalk");

let serverProcess = null;
let ngrokProcess = null;
let isShuttingDown = false;

// Banner
console.clear();
console.log(
  chalk.cyan("═══════════════════════════════════════════════════════════")
);
console.log(
  chalk.white.bold("          CAPTEA Platform - Development Mode              ")
);
console.log(
  chalk.cyan("═══════════════════════════════════════════════════════════\n")
);

// Start Express server
console.log(chalk.blue("📦 Starting Express server...\n"));

serverProcess = spawn("node", ["server.js"], {
  stdio: "inherit",
  shell: true,
});

serverProcess.on("error", (error) => {
  console.error(chalk.red("❌ Failed to start server:"), error.message);
  process.exit(1);
});

// Start ngrok after server is ready (handled by share-server.js)
setTimeout(() => {
  console.log(chalk.blue("\n🌐 Starting ngrok tunnel...\n"));

  ngrokProcess = spawn("node", ["share-server.js"], {
    stdio: "inherit",
    shell: true,
  });

  ngrokProcess.on("error", (error) => {
    console.error(chalk.red("❌ Failed to start ngrok:"), error.message);
  });
}, 3000); // 3 second delay

/**
 * Gracefully shuts down both server and tunnel
 */
function cleanup() {
  if (isShuttingDown) return;
  isShuttingDown = true;

  console.log(chalk.yellow("\n\n🛑 Shutting down services..."));

  const shutdownTasks = [];

  if (ngrokProcess && !ngrokProcess.killed) {
    console.log(chalk.gray("   → Closing ngrok tunnel..."));
    shutdownTasks.push(
      new Promise((resolve) => {
        ngrokProcess.once("exit", resolve);
        ngrokProcess.kill("SIGINT");
        setTimeout(resolve, 2000); // Force after 2s
      })
    );
  }

  if (serverProcess && !serverProcess.killed) {
    console.log(chalk.gray("   → Stopping Express server..."));
    shutdownTasks.push(
      new Promise((resolve) => {
        serverProcess.once("exit", resolve);
        serverProcess.kill("SIGINT");
        setTimeout(resolve, 2000); // Force after 2s
      })
    );
  }

  Promise.all(shutdownTasks)
    .then(() => {
      console.log(chalk.green("\n✅ All services stopped successfully\n"));
      process.exit(0);
    })
    .catch(() => {
      console.log(chalk.yellow("\n⚠️  Forced shutdown\n"));
      process.exit(1);
    });

  // Force exit after 5 seconds if graceful shutdown fails
  setTimeout(() => {
    console.log(chalk.red("\n⚠️  Shutdown timeout - forcing exit\n"));
    process.exit(1);
  }, 5000);
}

process.on("SIGINT", cleanup);
process.on("SIGTERM", cleanup);

// Handle child process exits
serverProcess.on("exit", (code) => {
  if (code !== 0 && !isShuttingDown) {
    console.error(chalk.red("\n❌ Server exited with code:"), code);
    cleanup();
  }
});

// Note: ngrokProcess.on must wait for process to exist
setTimeout(() => {
  if (ngrokProcess) {
    ngrokProcess.on("exit", (code) => {
      if (code !== 0 && code !== null && !isShuttingDown) {
        console.log(chalk.yellow("\n⚠️  Ngrok tunnel closed unexpectedly"));
      }
    });
  }
}, 4000);
