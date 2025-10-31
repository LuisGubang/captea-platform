/**
 * CAPTEA Platform - Ngrok Tunnel Manager
 * Creates a secure public tunnel for sharing the prototype
 * @version 1.0.0
 */

const ngrok = require("ngrok");
const chalk = require("chalk");
const http = require("http");

const port = process.env.PORT || 3000;
const maxRetries = 10;
const retryDelay = 1000;

/**
 * Checks if the Express server is ready and responding
 * @returns {Promise<boolean>} True if server is ready
 */
async function waitForServer() {
  for (let i = 0; i < maxRetries; i++) {
    try {
      await new Promise((resolve, reject) => {
        const req = http.get(
          `http://localhost:${port}`,
          { timeout: 2000 },
          (res) => {
            if (res.statusCode === 200) {
              resolve();
            } else {
              reject(new Error(`Server returned ${res.statusCode}`));
            }
          }
        );
        req.on("error", reject);
      });
      return true;
    } catch (error) {
      if (i < maxRetries - 1) {
        console.log(
          chalk.gray(`   Waiting for server... (${i + 1}/${maxRetries})`)
        );
        await new Promise((resolve) => setTimeout(resolve, retryDelay));
      }
    }
  }
  return false;
}

async function startNgrok() {
  try {
    console.log(chalk.blue("\n🚀 Initializing ngrok tunnel...\n"));

    // Wait for Express server to be ready
    console.log(chalk.gray("   Checking if Express server is running..."));
    const serverReady = await waitForServer();

    if (!serverReady) {
      console.error(chalk.red("\n❌ Error: Express server is not responding"));
      console.log(chalk.yellow("\n💡 Make sure to run the server first:"));
      console.log(chalk.white("   npm start"));
      console.log(chalk.gray("\n   Or use the combined command:"));
      console.log(chalk.white("   npm run dev\n"));
      process.exit(1);
    }

    console.log(chalk.green("   ✓ Express server is ready"));
    console.log(chalk.gray("   Connecting to ngrok..."));

    // Connect using ngrok API with configuration
    const url = await ngrok.connect({
      addr: port,
      onStatusChange: (status) => {
        if (status === "connected") {
          console.log(chalk.gray("   ✓ Ngrok connected"));
        }
      },
      onLogEvent: (data) => {
        // Suppress verbose logs
        if (data.includes("ERROR")) {
          console.log(chalk.red(`   ${data}`));
        }
      },
    });

    // Display success banner
    console.log(
      chalk.green(
        "\n═══════════════════════════════════════════════════════════"
      )
    );
    console.log(chalk.green.bold("  ✅ NGROK TUNNEL ESTABLISHED"));
    console.log(
      chalk.green(
        "═══════════════════════════════════════════════════════════\n"
      )
    );

    console.log(chalk.white.bold("  📱 Public URL (share this):"));
    console.log(chalk.green.bold(`     ${url}`));
    console.log(chalk.gray(`\n  📍 Local URL:`));
    console.log(chalk.gray(`     http://localhost:${port}`));

    console.log(
      chalk.cyan(
        "\n───────────────────────────────────────────────────────────"
      )
    );
    console.log(chalk.white.bold("  🌍 Share Instructions:"));
    console.log(chalk.white("     1. Copy the public URL above"));
    console.log(chalk.white("     2. Send to team members via Slack/Email"));
    console.log(chalk.white("     3. They can access from any device"));
    console.log(chalk.gray("        (No VPN or network config needed)"));

    console.log(
      chalk.cyan(
        "\n───────────────────────────────────────────────────────────"
      )
    );
    console.log(chalk.white.bold("  � Monitoring:"));
    console.log(chalk.gray("     Ngrok Web Interface:"));
    console.log(chalk.cyan("     → http://127.0.0.1:4040"));
    console.log(chalk.gray("        (View requests, replay, inspect traffic)"));

    console.log(
      chalk.cyan(
        "\n───────────────────────────────────────────────────────────"
      )
    );
    console.log(chalk.white.bold("  ⚙️  Tunnel Details:"));
    console.log(chalk.gray("     Protocol:       "), chalk.white("HTTP/HTTPS"));
    console.log(
      chalk.gray("     Region:         "),
      chalk.white("Auto (closest)")
    );
    console.log(chalk.gray("     Compression:    "), chalk.white("Enabled"));
    console.log(chalk.gray("     Rate Limit:     "), chalk.white("Free tier"));

    console.log(
      chalk.cyan(
        "\n───────────────────────────────────────────────────────────"
      )
    );
    console.log(chalk.yellow.bold("  ⚠️  Important Notes:"));
    console.log(chalk.white("     • Free tier URL changes on restart"));
    console.log(chalk.white("     • Tunnel closes when you stop the server"));
    console.log(
      chalk.white("     • Anyone with URL can access (prototype only)")
    );
    console.log(chalk.white("     • Add authentication for production use"));

    console.log(
      chalk.cyan(
        "\n───────────────────────────────────────────────────────────"
      )
    );
    console.log(chalk.white.bold("  🛑 To Stop:"));
    console.log(
      chalk.gray("     Press"),
      chalk.white.bold("Ctrl+C"),
      chalk.gray("to close tunnel and server")
    );

    console.log(
      chalk.green(
        "\n═══════════════════════════════════════════════════════════\n"
      )
    );
    console.log(
      chalk.green.bold("  ✨ Tunnel active! Your site is now public.\n")
    );

    // Log tunnel stats periodically
    let requestCount = 0;
    const startTime = Date.now();

    setInterval(() => {
      const uptime = Math.floor((Date.now() - startTime) / 1000);
      const hours = Math.floor(uptime / 3600);
      const minutes = Math.floor((uptime % 3600) / 60);
      const seconds = uptime % 60;

      process.stdout.write(
        chalk.gray(
          `\r  📊 Tunnel uptime: ${hours}h ${minutes}m ${seconds}s | Forwarding: ${url} → localhost:${port}`
        )
      );
    }, 1000);
  } catch (error) {
    console.error(chalk.red("\n❌ Error starting ngrok:"), error.message);

    // Enhanced error handling
    if (
      error.message.includes("authtoken") ||
      error.message.includes("authentication")
    ) {
      console.log(chalk.yellow("\n⚠️  Ngrok Authentication Required\n"));
      console.log(chalk.white("To use ngrok, you need a free account:\n"));
      console.log(chalk.cyan.bold("  Step 1: Sign up (2 minutes)"));
      console.log(
        chalk.white("          → https://dashboard.ngrok.com/signup\n")
      );
      console.log(chalk.cyan.bold("  Step 2: Get your authtoken"));
      console.log(
        chalk.white(
          "          → https://dashboard.ngrok.com/get-started/your-authtoken\n"
        )
      );
      console.log(chalk.cyan.bold("  Step 3: Configure ngrok"));
      console.log(chalk.white("          Run this command:\n"));
      console.log(
        chalk.green("          npx ngrok config add-authtoken YOUR_TOKEN\n")
      );
      console.log(chalk.gray("  Replace YOUR_TOKEN with your actual token\n"));
    } else if (error.message.includes("EADDRINUSE")) {
      console.log(chalk.yellow("\n⚠️  Port Already in Use\n"));
      console.log(chalk.white(`  Port ${port} is already occupied.\n`));
      console.log(chalk.gray("  Try:"));
      console.log(chalk.white("  • Stop other servers running on this port"));
      console.log(
        chalk.white(`  • Or set a different port: PORT=3001 npm run dev\n`)
      );
    } else if (error.message.includes("ECONNREFUSED")) {
      console.log(chalk.yellow("\n⚠️  Server Not Running\n"));
      console.log(
        chalk.white("  Ngrok needs a running server to create a tunnel.\n")
      );
      console.log(chalk.gray("  Solution:"));
      console.log(
        chalk.white("  • Use: npm run dev (starts both server + ngrok)")
      );
      console.log(chalk.white("  • Or: npm start first, then npm run share\n"));
    }

    process.exit(1);
  }
}

// Handle cleanup
process.on("SIGINT", async () => {
  console.log(chalk.yellow("\n\n🛑 Stopping ngrok tunnel..."));
  try {
    await ngrok.kill();
    console.log(chalk.green("✅ Tunnel closed successfully\n"));
  } catch (error) {
    console.log(chalk.gray("   (Tunnel already closed)\n"));
  }
  process.exit(0);
});

process.on("SIGTERM", async () => {
  try {
    await ngrok.kill();
  } catch (error) {
    // Silent fail
  }
  process.exit(0);
});

// Unhandled errors
process.on("unhandledRejection", (reason, promise) => {
  console.error(chalk.red("\n❌ Unhandled error:"), reason);
  process.exit(1);
});

// Start ngrok with delay to ensure server is ready
setTimeout(() => {
  startNgrok();
}, 2000); // 2 second delay to let server initialize
