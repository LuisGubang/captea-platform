# Server Setup & Usage Guide

## Overview

The CAPTEA platform includes an enhanced Express server with beautiful console output, request logging, and seamless ngrok integration for sharing your local development server publicly.

## Quick Start

### Option 1: Local Development Only

```bash
npm start
```

**What it does:**

- Starts Express server on `http://localhost:3000`
- Shows enhanced startup banner with all routes
- Logs incoming requests (excluding assets)
- Graceful shutdown on Ctrl+C

**When to use:**

- Solo development
- No need to share with others
- Testing locally only

### Option 2: Share with Team (Server + ngrok)

```bash
npm run dev
```

**What it does:**

- Starts Express server first
- Waits for server to be ready (auto-detection)
- Connects to ngrok and creates public tunnel
- Displays public URL to share
- Both services managed together

**When to use:**

- Sharing prototype with team/stakeholders
- Testing on mobile devices
- Demo to clients
- Cross-platform testing

### Option 3: ngrok Only (Manual)

```bash
# Terminal 1
npm start

# Terminal 2 (after server is running)
npm run share
```

**When to use:**

- Server already running
- Need to reconnect tunnel
- Troubleshooting ngrok issues

## Enhanced Console Features

### Server Startup Banner

When you run `npm start`, you'll see:

```
═══════════════════════════════════════════════════════════
                    CAPTEA Platform Server
═══════════════════════════════════════════════════════════

✅ Server Status: RUNNING
✅ Environment: Development
✅ Port: 3000

───────────────────────────────────────────────────────────
  🌐 Local Access:
     → http://localhost:3000
     → http://127.0.0.1:3000

───────────────────────────────────────────────────────────
  📱 Available Routes:
     /                 → Home Feed
     /login.html       → Login Page
     /register.html    → Registration
     /explore.html     → Explore Content
     /chat.html        → Messaging
     /profile.html     → User Profile
     /activity.html    → Notifications

───────────────────────────────────────────────────────────
  🔐 Authentication:
     ⚠️  Prototype Mode (Client-side only)
     • Any credentials accepted for demo
     • Session stored in browser localStorage

───────────────────────────────────────────────────────────
  🚀 Quick Commands:
     npm start        → Start server only
     npm run share    → Create ngrok tunnel
     npm run dev      → Server + ngrok together

───────────────────────────────────────────────────────────
  💡 Development Tips:
     • Edit files and refresh browser (no build step)
     • Check docs/AUTH.md for authentication details
     • Press Ctrl+C to stop the server

═══════════════════════════════════════════════════════════

  ✨ Server ready! Waiting for requests...
```

### Request Logging

The server logs all page requests (but not assets like CSS/JS) with timestamps:

```
[10:30:15] GET  /
[10:30:18] GET  /login.html
[10:30:22] POST /api/auth/login  (if implemented)
```

**Color coding:**

- 🔵 Cyan: HTTP methods (GET, POST, etc.)
- ⚪ White: Request paths
- ⚫ Gray: Timestamps

### ngrok Tunnel Banner

When you run `npm run dev` or `npm run share`, after the server is ready:

```
═══════════════════════════════════════════════════════════
  ✅ NGROK TUNNEL ESTABLISHED
═══════════════════════════════════════════════════════════

  📱 Public URL (share this):
     https://abc123.ngrok-free.app

  📍 Local URL:
     http://localhost:3000

───────────────────────────────────────────────────────────
  🌍 Share Instructions:
     1. Copy the public URL above
     2. Send to team members via Slack/Email
     3. They can access from any device
        (No VPN or network config needed)

───────────────────────────────────────────────────────────
  📊 Monitoring:
     Ngrok Web Interface:
     → http://127.0.0.1:4040
        (View requests, replay, inspect traffic)

───────────────────────────────────────────────────────────
  ⚙️  Tunnel Details:
     Protocol:        HTTP/HTTPS
     Region:          Auto (closest)
     Compression:     Enabled
     Rate Limit:      Free tier

───────────────────────────────────────────────────────────
  ⚠️  Important Notes:
     • Free tier URL changes on restart
     • Tunnel closes when you stop the server
     • Anyone with URL can access (prototype only)
     • Add authentication for production use

───────────────────────────────────────────────────────────
  🛑 To Stop:
     Press Ctrl+C to close tunnel and server

═══════════════════════════════════════════════════════════

  ✨ Tunnel active! Your site is now public.

  📊 Tunnel uptime: 0h 0m 5s | Forwarding: https://abc123.ngrok-free.app → localhost:3000
```

## ngrok Setup (First Time)

If you haven't used ngrok before:

### 1. Create Free Account

Visit: <https://dashboard.ngrok.com/signup>

### 2. Get Auth Token

After signing in, copy your authtoken from:
<https://dashboard.ngrok.com/get-started/your-authtoken>

### 3. Configure ngrok

Run this command (replace with your actual token):

```bash
npx ngrok config add-authtoken YOUR_TOKEN_HERE
```

### 4. Test It

```bash
npm run dev
```

You should see the tunnel banner with your public URL!

## Architecture

### File Structure

```
captea-platform/
├── server.js           # Enhanced Express server
├── share-server.js     # ngrok tunnel manager
├── start-dev.js        # Development starter script
└── package.json        # Scripts configuration
```

### How It Works

#### server.js

- Express app serving static files from `public/`
- SPA fallback (all routes serve `index.html`)
- Request logging middleware
- Enhanced startup banner
- Graceful shutdown handling
- Exports server for integration

#### share-server.js

- Waits for server to be ready (auto-detection)
- Connects to ngrok with proper config
- Displays tunnel information
- Monitors tunnel status
- Handles errors with helpful messages
- Cleanup on exit

#### start-dev.js

- Spawns server process first
- Waits 3 seconds for initialization
- Spawns ngrok process second
- Manages both processes
- Coordinates shutdown

### Sequence Diagram

```
User runs: npm run dev
      ↓
start-dev.js
      ↓
   [Server]  ───→  Express starts
      |            Banner displayed
      |            Routes registered
      |            Listening on :3000
      ↓
  (3 sec delay)
      ↓
   [ngrok]   ───→  Checks server health
      |            Retries if not ready (10x)
      |            Connects to ngrok
      |            Displays public URL
      ↓
  Both running
```

## Environment Variables

### PORT (Optional)

Change the server port:

```bash
PORT=3001 npm start
PORT=3001 npm run dev
```

Default: `3000`

### NODE_ENV (Optional)

Set environment mode:

```bash
NODE_ENV=production npm start
```

Default: Not set (shows "Development" in banner)

## Troubleshooting

### Issue: "Express server is not responding"

**Cause:** Server didn't start or took too long to initialize

**Solutions:**

1. Check if port 3000 is already in use:

   ```bash
   lsof -i :3000
   kill -9 <PID>
   ```

2. Try a different port:

   ```bash
   PORT=3001 npm run dev
   ```

3. Run server separately first:

   ```bash
   npm start  # Wait for banner
   # Then in another terminal:
   npm run share
   ```

### Issue: "Ngrok Authentication Required"

**Cause:** ngrok authtoken not configured

**Solution:**

```bash
# Get token from: https://dashboard.ngrok.com/get-started/your-authtoken
npx ngrok config add-authtoken YOUR_TOKEN
```

### Issue: "Port Already in Use"

**Cause:** Another process is using port 3000

**Solutions:**

1. Find and kill the process:

   ```bash
   lsof -i :3000
   kill -9 <PID>
   ```

2. Use a different port:

   ```bash
   PORT=3001 npm start
   ```

### Issue: "Tunnel URL Changes Every Restart"

**Cause:** Free tier ngrok assigns random URLs

**Solution:**

- Upgrade to ngrok paid plan for custom domains
- Or accept URL changes for prototype demos

### Issue: "Cannot Access Public URL"

**Checks:**

1. Server is running (check terminal)
2. ngrok tunnel is active (green banner)
3. URL copied correctly (includes https://)
4. No firewall blocking ngrok

**Test locally first:**

```bash
curl http://localhost:3000
# Should return HTML
```

## Performance Considerations

### Request Logging

- Only logs page requests (not CSS/JS/images)
- Minimal overhead (~1ms per request)
- Can be disabled by removing middleware

### ngrok Overhead

- ~50-100ms latency added
- Acceptable for demos/testing
- Not suitable for production traffic

### Memory Usage

- Express: ~50MB
- ngrok: ~30MB
- Total: ~80MB (very light)

## Security Notes

### Development Mode

- ⚠️ No authentication on routes (prototype)
- ⚠️ ngrok URL is public (anyone can access)
- ⚠️ Do not expose sensitive data

### Production Checklist

- [ ] Add route authentication
- [ ] Use HTTPS with real domain
- [ ] Remove ngrok (use proper hosting)
- [ ] Add rate limiting
- [ ] Enable CORS properly
- [ ] Add security headers

## Advanced Usage

### Custom ngrok Configuration

Edit `share-server.js` to add options:

```javascript
const url = await ngrok.connect({
  addr: port,
  region: 'us',        // Specify region
  subdomain: 'captea', // Custom subdomain (paid)
  auth: 'user:pass',   // HTTP basic auth
});
```

### Multiple Instances

Run multiple servers on different ports:

```bash
# Terminal 1
PORT=3000 npm start

# Terminal 2
PORT=3001 npm start
```

### Docker Support

Create `Dockerfile`:

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
EXPOSE 3000
CMD ["npm", "start"]
```

Build and run:

```bash
docker build -t captea .
docker run -p 3000:3000 captea
```

## Monitoring & Debugging

### ngrok Web Interface

Visit: <http://127.0.0.1:4040>

**Features:**

- Request history
- Response inspection
- Request replay
- Traffic statistics
- Status dashboard

### Server Logs

All requests are logged to console:

```
[10:30:15] GET  /
[10:30:18] GET  /login.html
[10:30:22] GET  /api/users
```

### Health Check Endpoint

Test if server is responding:

```bash
curl http://localhost:3000
# Should return index.html
```

## Scripts Reference

### Package.json Scripts

```json
{
  "start": "node server.js",
  "share": "node share-server.js",
  "dev": "node start-dev.js"
}
```

### Script Comparison

| Command | Server | ngrok | Use Case |
|---------|--------|-------|----------|
| `npm start` | ✅ | ❌ | Local only |
| `npm run share` | ❌ | ✅ | Add tunnel to running server |
| `npm run dev` | ✅ | ✅ | Full development setup |

## Best Practices

### Development Workflow

1. **Start of day:**

   ```bash
   npm run dev
   ```

2. **Share URL with team** (from console output)

3. **Make changes** → Browser auto-refresh (no build)

4. **End of day:**
   - Press Ctrl+C
   - Tunnel closes automatically

### Demo Preparation

1. **Test locally first:**

   ```bash
   npm start
   # Verify everything works
   ```

2. **Create public tunnel:**

   ```bash
   npm run dev
   # Copy public URL
   ```

3. **Test public URL** yourself before sharing

4. **Share URL** via Slack/Email

### Collaboration

- **Backend devs:** Use `npm start` (local only)
- **Frontend demos:** Use `npm run dev` (share URL)
- **Mobile testing:** Use ngrok URL on devices
- **Client demos:** Use ngrok URL with warning about prototype status

## Next Steps

- **Production deployment:** See `ARCHITECTURE.md`
- **Authentication:** See `docs/AUTH.md`
- **Testing:** See `docs/AUTH_TESTING.md`

## Support

### Need Help?

1. Check this guide first
2. Review error messages (they're detailed)
3. Check ngrok dashboard: <http://127.0.0.1:4040>
4. Test server separately: `npm start`
5. Check GitHub issues

### Common Commands Quick Reference

```bash
# Start everything
npm run dev

# Just server
npm start

# Just ngrok (server must be running)
npm run share

# Kill all node processes (if stuck)
killall node

# Check what's using port 3000
lsof -i :3000

# Test server health
curl http://localhost:3000
```

---

**Happy coding!** 🚀
