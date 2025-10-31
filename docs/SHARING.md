# 🌐 CAPTEA Prototype Sharing Guide

## Quick Start - Share Your Prototype in 30 Seconds

### Option 1: Ngrok (Recommended) ⭐

**Best for**: Quick sharing, no password required, professional URLs

```bash
# Install dependencies (first time only)
npm install

# Start server and create shareable link
npm run share
```

That's it! Copy the ngrok URL and share it with anyone.

### Option 2: Run Both Server & Tunnel

```bash
# Start both server and ngrok tunnel together
npm run dev
```

---

## 📋 Comparison: Ngrok vs Localtunnel

| Feature | Ngrok | Localtunnel |
|---------|-------|-------------|
| **Password Required** | ❌ No | ✅ Yes (annoying) |
| **Setup Time** | 30 seconds | 10 seconds |
| **Reliability** | ⭐⭐⭐⭐⭐ Excellent | ⭐⭐⭐ Good |
| **Speed** | Fast | Moderate |
| **Custom URLs** | ✅ Yes (paid) | ❌ No |
| **HTTPS** | ✅ Always | ✅ Always |
| **Web Inspector** | ✅ Yes (<http://127.0.0.1:4040>) | ❌ No |
| **Free Tier Limits** | 1 tunnel, sessions timeout | Unlimited tunnels |
| **Best For** | Client demos, team sharing | Quick tests |

---

## 🚀 Ngrok Setup (One-Time)

### Step 1: Sign Up (Free)

1. Go to: <https://dashboard.ngrok.com/signup>
2. Sign up with GitHub, Google, or email (takes 30 seconds)

### Step 2: Get Your Auth Token

1. After signup, you'll see your authtoken
2. Or visit: <https://dashboard.ngrok.com/get-started/your-authtoken>

### Step 3: Configure Ngrok

```bash
npx ngrok config add-authtoken YOUR_TOKEN_HERE
```

**That's it!** You're ready to share.

---

## 📱 How to Share Your Prototype

### Method 1: Quick Share (Ngrok)

```bash
# Start the share server
npm run share

# You'll see output like:
# ✅ Ngrok tunnel established!
#
# 📱 Share this URL:
#    https://abc123.ngrok-free.app
```

**Share the ngrok URL** with:

- Clients for demos
- Team members for review
- Stakeholders for feedback
- Mobile devices for testing

### Method 2: Development with Live Sharing

```bash
# Run both server and tunnel
npm run dev

# Server runs on localhost:3000
# Ngrok creates shareable URL
# Edit files and reload to see changes
```

---

## 🎯 Use Cases

### 1. Client Demonstrations

```bash
npm run share
# Share ngrok URL with client
# They can access instantly, no password needed
```

**Benefits**:

- Professional presentation
- No password friction
- Works on any device
- Real-time feedback

### 2. Team Collaboration

```bash
npm run dev
# Share URL in Slack/Discord
# Team can test on their devices
# Get instant feedback
```

**Benefits**:

- Cross-device testing
- Real-time collaboration
- No deployment needed

### 3. Mobile Testing

```bash
npm run share
# Open ngrok URL on your phone
# Test responsive design
# Check mobile interactions
```

**Benefits**:

- Real device testing
- Touch interaction testing
- Network condition testing

### 4. Stakeholder Reviews

```bash
npm run share
# Send URL via email
# Schedule review meeting
# Get approvals
```

**Benefits**:

- Easy access for non-technical stakeholders
- Professional presentation
- Trackable sessions

---

## 🔧 Advanced Features

### Ngrok Web Inspector

When ngrok is running, access the web inspector:

```
http://127.0.0.1:4040
```

**Features**:

- See all HTTP requests in real-time
- Inspect request/response headers
- Replay requests
- Monitor traffic

### Custom Subdomain (Paid)

With ngrok paid plan ($8/month):

```bash
ngrok http 3000 --subdomain=captea-demo
# Creates: https://captea-demo.ngrok-free.app
```

### Basic Authentication (Paid)

Add password protection:

```bash
ngrok http 3000 --basic-auth="username:password"
```

---

## 🛡️ Security Best Practices

### ✅ Safe to Share

- Prototype demonstrations
- Design reviews
- Team testing
- Stakeholder presentations

### ⚠️ Be Careful

- Don't expose sensitive data
- Don't share production credentials
- Don't keep tunnels running when not needed
- Monitor access in ngrok dashboard

### 🔒 Recommendations

1. **Close tunnels when done**: Press Ctrl+C to stop
2. **Monitor access**: Check ngrok dashboard for traffic
3. **Use time-limited shares**: Share for specific meetings
4. **Rotate URLs**: Get new URLs for different sessions
5. **Upgrade for authentication**: Use paid plan for password protection

---

## 📊 Monitoring & Analytics

### Ngrok Dashboard

Visit <https://dashboard.ngrok.com> to:

- View active tunnels
- See traffic statistics
- Monitor bandwidth usage
- Review connection logs
- Manage authentication

### Local Inspector

Visit <http://127.0.0.1:4040> to:

- Inspect HTTP traffic in real-time
- Debug API calls
- Monitor performance
- Replay requests

---

## 🐛 Troubleshooting

### "authtoken not found"

```bash
# Solution: Add your authtoken
npx ngrok config add-authtoken YOUR_TOKEN
```

### "tunnel session failed"

```bash
# Solution: Check if port 3000 is available
lsof -ti:3000
# If blocked, kill the process or change port
```

### "connection refused"

```bash
# Solution: Make sure server is running first
npm start
# Then in another terminal:
npm run share
```

### Slow tunnel speed

- Free ngrok can have speed limits
- Consider upgrading to paid plan
- Check your internet connection
- Try restarting the tunnel

---

## 💡 Pro Tips

### 1. QR Code for Mobile Testing

```bash
# Install qrcode-terminal
npm install -g qrcode-terminal

# After starting ngrok, generate QR code
qrcode-terminal https://your-ngrok-url.app
```

Scan with phone camera to open instantly!

### 2. Save URLs for Later

Create a file to track your demo URLs:

```bash
echo "Demo on $(date): $(cat ngrok-url.txt)" >> demo-history.txt
```

### 3. Team Workflow

```bash
# Developer 1
npm run dev
# Copy URL to Slack

# Developer 2
# Opens URL, tests, provides feedback

# Developer 1
# Makes changes, team auto-sees updates
```

### 4. Client Demo Preparation

```bash
# Before meeting:
npm run share
# Save URL

# During meeting:
# Share screen showing ngrok URL
# Let client open on their device
# Walk through features together
```

---

## 🆚 When to Use What

### Use Ngrok When

- ✅ Sharing with non-technical people
- ✅ Professional client demos
- ✅ Need web inspector for debugging
- ✅ Want consistent URLs
- ✅ Testing mobile responsiveness

### Use Localtunnel When

- ✅ Quick 2-minute tests
- ✅ Sharing with developers only
- ✅ Don't want to create account
- ✅ Need multiple simultaneous tunnels

### Use Cloud Deployment When

- ✅ Permanent demo needed
- ✅ Multiple stakeholders over time
- ✅ Load testing required
- ✅ Production-like environment needed

---

## 📞 Support & Resources

### Ngrok Resources

- **Docs**: <https://ngrok.com/docs>
- **Dashboard**: <https://dashboard.ngrok.com>
- **Pricing**: <https://ngrok.com/pricing>
- **Status**: <https://status.ngrok.com>

### CAPTEA Support

- **GitHub Issues**: [Your repo]/issues
- **Team Chat**: [Your Slack/Discord]
- **Documentation**: See ARCHITECTURE.md

---

## 🎓 Learning More

### Ngrok Features

- **Custom domains**: Use your own domain
- **IP whitelisting**: Restrict access by IP
- **OAuth**: Integrate with Google/GitHub login
- **Webhooks**: Test webhook integrations
- **Load balancing**: Distribute traffic

### Alternative Tools

- **Cloudflare Tunnel**: Free, permanent URLs
- **Serveo**: SSH-based tunneling
- **PageKite**: Python-based solution
- **Teleconsole**: Terminal sharing + HTTP

---

**Ready to share? Run `npm run share` and start collaborating!** 🚀
