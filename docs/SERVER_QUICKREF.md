# CAPTEA Server - Quick Reference Card

## 🚀 Commands

```bash
npm start      # Local development only
npm run share  # Add ngrok tunnel (server must be running)
npm run dev    # Server + ngrok together (recommended)
```

## 📋 Server Output

### Startup Banner Features

✅ Server status and port
✅ Local access URLs
✅ All available routes
✅ Authentication status
✅ Quick command reference
✅ Development tips

### Request Logging

```
[10:30:15] GET  /login.html
[10:30:18] POST /api/auth/login
```

- Excludes assets (CSS/JS/images) to keep console clean
- Timestamps in local time
- Color-coded methods and paths

## 🌐 ngrok Integration

### Auto-Detection

- Waits for server to be ready (10 retries)
- Only connects when server responds
- Graceful error handling

### Public URL Display

```
📱 Public URL: https://abc123.ngrok-free.app
📍 Local URL: http://localhost:3000
📊 Dashboard: http://127.0.0.1:4040
```

### Live Stats

```
📊 Tunnel uptime: 0h 5m 30s | Forwarding: https://... → localhost:3000
```

Updates every second in terminal

## ⚙️ Configuration

### Change Port

```bash
PORT=3001 npm start
PORT=3001 npm run dev
```

### ngrok First Time Setup

```bash
# 1. Get token from dashboard.ngrok.com
# 2. Configure:
npx ngrok config add-authtoken YOUR_TOKEN
# 3. Test:
npm run dev
```

## 🔧 Troubleshooting

### Port in Use

```bash
lsof -i :3000        # Find process
kill -9 <PID>        # Kill it
# Or use different port:
PORT=3001 npm start
```

### ngrok Not Connecting

```bash
# Start server first:
npm start
# Wait for banner, then:
npm run share
```

### Server Not Responding

```bash
# Test locally:
curl http://localhost:3000
# Should return HTML
```

## 📁 Key Files

- `server.js` - Express server with enhanced console
- `share-server.js` - ngrok tunnel manager
- `start-dev.js` - Development starter script
- `docs/SERVER.md` - Full documentation

## 🎯 Best Practices

### Solo Development

```bash
npm start  # No tunnel needed
```

### Team Demos

```bash
npm run dev  # Share public URL from output
```

### Mobile Testing

```bash
npm run dev  # Use ngrok URL on phone
```

## 🔐 Security Notes

⚠️ Prototype Mode:

- No route authentication
- ngrok URL is public
- Anyone with URL can access
- Don't expose sensitive data

## 📊 Monitoring

### ngrok Dashboard

Visit: <http://127.0.0.1:4040>

- Request history
- Response inspection
- Traffic statistics

### Console Output

- All page requests logged
- Authentication context shown
- Error details displayed

## 🆘 Common Issues

| Issue | Solution |
|-------|----------|
| Port already in use | `lsof -i :3000` then `kill -9 <PID>` |
| ngrok auth error | `npx ngrok config add-authtoken TOKEN` |
| Server not ready | Wait 3 seconds, or increase delay in start-dev.js |
| Tunnel URL changes | Normal for free tier (upgrade for custom domain) |

## ⌨️ Keyboard Shortcuts

- `Ctrl+C` - Stop server/tunnel gracefully
- `Ctrl+Shift+R` - Hard refresh browser
- `Cmd+K` (Mac) / `Ctrl+L` (Linux) - Clear terminal

## 📚 More Help

- Full guide: `docs/SERVER.md`
- Authentication: `docs/AUTH.md`
- Testing: `docs/AUTH_TESTING.md`
- Architecture: `docs/ARCHITECTURE.md`

---

**Need help?** Check the full documentation in `docs/SERVER.md`
