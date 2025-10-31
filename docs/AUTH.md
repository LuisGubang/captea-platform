# Authentication System - Prototype Implementation

## Overview

The CAPTEA platform now includes a complete login/register/logout prototype system. This is a **client-side only** implementation suitable for prototype demonstrations. All authentication state is managed via localStorage and sessionStorage.

## Features Implemented

### 1. User Registration (`/register.html`)

- Full name, username, email, password fields
- Password confirmation validation
- Username pattern validation (3-20 chars, alphanumeric + underscore)
- Minimum password length (8 characters)
- Terms of service checkbox (required)
- Input sanitization to prevent XSS attacks
- Google OAuth placeholder button (UI only)

### 2. User Login (`/login.html`)

- Email/username and password fields
- "Remember me" checkbox (localStorage vs sessionStorage)
- Forgot password link (placeholder)
- Input sanitization
- Google OAuth placeholder button (UI only)

### 3. Session Management

- **Persistent sessions** (localStorage) - survives browser restart
- **Session-only** (sessionStorage) - cleared when browser closes
- Automatic session restoration on page load
- JSON error handling for corrupted session data

### 4. Logout

- Clears all session data
- Redirects to login page
- Updates navigation state
- Accessible via sidebar footer button

### 5. Conditional Navigation

- **Authenticated users** see: Home, Chat, Activity, Explore, Profile
- **Guest users** see: Explore, Login, Register
- Dynamic sidebar regeneration based on auth state
- Logout button appears only when logged in

## Security Features

### ✅ Implemented (Prototype Level)

1. **XSS Prevention**
   - All user inputs sanitized using `textContent` + `innerHTML` pattern
   - No `eval()` or `Function()` constructor usage
   - HTML tags stripped from user input

2. **Input Validation**
   - Email format validation (HTML5 native)
   - Username pattern enforcement (regex)
   - Password minimum length (8 chars)
   - Password confirmation matching
   - Required field validation

3. **Client-Side Security**
   - No hardcoded secrets
   - No sensitive data in console logs
   - Session data stored as JSON (not eval'd)
   - Try-catch protection on JSON parsing

4. **Session Management**
   - Separate localStorage/sessionStorage based on "remember me"
   - Session cleared completely on logout
   - Auto-cleanup of corrupted session data

### ⚠️ Prototype Limitations (Production TODOs)

1. **No Backend Validation** - All validation is client-side only
2. **No Real Authentication** - Any credentials are accepted
3. **No Password Hashing** - Passwords not stored (prototype doesn't persist)
4. **No CSRF Protection** - Not applicable for client-only prototype
5. **No Rate Limiting** - No brute force protection
6. **No Session Expiry** - Sessions persist indefinitely
7. **No MFA Support** - Single-factor only
8. **No OAuth Implementation** - Google button is UI placeholder

## File Structure

```
public/
├── html/
│   ├── login-content.html       # Login form UI
│   ├── register-content.html    # Registration form UI
│   └── sidebar-left.html        # Updated with conditional nav + logout
├── js/
│   └── script.js                # Auth module + handlers
└── css/
    └── styles.css               # Auth form styles + responsive
```

## Code Architecture

### Authentication Module (`script.js`)

```javascript
app.auth = {
  currentUser: null,

  init()              // Load session from storage
  loadSession()       // Restore user from localStorage/sessionStorage
  isAuthenticated()   // Check if user is logged in
  login(...)          // Mock login with validation
  register(...)       // Mock registration with validation
  logout()            // Clear session and redirect
  sanitizeInput(...)  // XSS prevention helper
  getCurrentUser()    // Get current user object
}
```

### Event Handlers

- `handleLogin(form)` - Process login form submission
- `handleRegister(form)` - Process registration form submission
- `handleLogout()` - Clear session and update UI
- `updateNavForAuthState()` - Reload sidebar with correct nav items

### Dynamic Navigation

The sidebar uses an inline script to render navigation based on session state:

```javascript
// Runs on sidebar load
(function() {
  const isAuthenticated = !!localStorage.getItem("captea_user");
  const navItems = isAuthenticated ? authenticatedNavItems : guestNavItems;
  // Populate nav menu dynamically
})();
```

## Usage Guide

### Testing the Flow

1. **Start the server**: `npm start`
2. **Visit the site**: `http://localhost:3000`
3. **Guest experience**: See only Explore/Login/Register in nav
4. **Register**: Fill form → Creates local user → Redirects to home
5. **Explore features**: All pages work when logged in
6. **Logout**: Click "Logout" in sidebar footer → Cleared session
7. **Login again**: Use any credentials → Restored session

### Testing Scenarios

#### ✅ Happy Path

- Register new user → Success notification → Redirect to home
- Login existing user → Success notification → Redirect to home
- Remember me ON → Survives browser restart
- Remember me OFF → Cleared when browser closes
- Logout → Session cleared → Redirect to login

#### ✅ Validation

- Empty fields → Error notification
- Passwords mismatch → Error notification
- Password < 8 chars → Error notification
- Terms not accepted → Error notification
- Username with special chars → HTML validation error

#### ✅ XSS Prevention

- Enter `<script>alert('xss')</script>` in username → Sanitized to text
- Enter `<img src=x onerror=alert(1)>` → Sanitized to text

#### ✅ Theme Compatibility

- Light mode → Forms styled with light colors
- Dark mode → Forms styled with dark colors
- Theme toggle works on auth pages

#### ✅ Responsive Design

- Desktop (>1200px) → Full width card, all fields visible
- Tablet (968-1200px) → Centered card
- Mobile (<968px) → Full width card, stacked options

## API for Future Backend Integration

### Login Endpoint (Future)

```javascript
POST /api/auth/login
Body: { username, password }
Response: { token, user: { id, username, email, fullname, avatar } }
```

### Register Endpoint (Future)

```javascript
POST /api/auth/register
Body: { fullname, username, email, password }
Response: { token, user: { id, username, email, fullname, avatar } }
```

### Logout Endpoint (Future)

```javascript
POST /api/auth/logout
Headers: { Authorization: "Bearer <token>" }
Response: { success: true }
```

### Session Validation (Future)

```javascript
GET /api/auth/me
Headers: { Authorization: "Bearer <token>" }
Response: { user: { id, username, email, fullname, avatar } }
```

## Migration Path to Production

### Phase 1: Backend API (NestJS)

- [ ] Implement password hashing (bcrypt)
- [ ] Add JWT token generation
- [ ] Create auth middleware
- [ ] Setup PostgreSQL user table
- [ ] Add email verification
- [ ] Implement session expiry (15min inactivity)

### Phase 2: Security Hardening

- [ ] Add rate limiting (express-rate-limit)
- [ ] CSRF tokens for state-changing operations
- [ ] Content Security Policy headers
- [ ] HTTPS enforcement
- [ ] Secure cookie flags (httpOnly, secure, sameSite)
- [ ] Input sanitization on backend (validator.js)

### Phase 3: Advanced Features

- [ ] Multi-factor authentication (TOTP)
- [ ] OAuth integration (Google, GitHub)
- [ ] Password reset flow (email-based)
- [ ] Account lockout after failed attempts
- [ ] Audit logging for security events
- [ ] Session management dashboard

## Security Checklist

### Current Status (Prototype)

| Feature | Status | CWE | Notes |
|---------|--------|-----|-------|
| Input Sanitization | ✅ | CWE-79 | Client-side XSS prevention |
| Password Validation | ✅ | CWE-521 | Min 8 chars enforced |
| No Hardcoded Secrets | ✅ | CWE-798 | No secrets in client code |
| Session Management | ⚠️ | CWE-613 | No expiry, client-only |
| Authentication | ⚠️ | CWE-287 | Mock only, no real auth |
| Error Handling | ✅ | CWE-209 | Safe error messages |
| HTTPS | ❌ | CWE-319 | Dev environment only |
| CSRF Protection | ❌ | CWE-352 | Not applicable (read-only) |

## Known Issues & Limitations

1. **localStorage Security**: Session data visible in DevTools (acceptable for prototype)
2. **No Backend**: All auth is simulated client-side
3. **No Password Storage**: Passwords not persisted anywhere (prototype)
4. **Session Replay**: No protection against session hijacking
5. **Browser Storage Limits**: ~5-10MB localStorage limit
6. **No Cross-Tab Sync**: Logout in one tab doesn't affect others

## Testing Commands

```bash
# Start server
npm start

# Test in browser
open http://localhost:3000/register.html

# Check for XSS vulnerabilities (manual)
# Enter: <script>alert('xss')</script> in username field
# Expected: Sanitized to plain text, no script execution

# Test session persistence
# 1. Register with "Remember me" checked
# 2. Close browser completely
# 3. Reopen and visit site
# Expected: Still logged in

# Test session expiry
# 1. Register without "Remember me"
# 2. Close browser completely
# 3. Reopen and visit site
# Expected: Logged out
```

## Performance Considerations

- **Sidebar regeneration**: Triggered on auth state change (minimal impact)
- **localStorage read**: Happens once on page load
- **Form validation**: Client-side only (instant feedback)
- **No network latency**: All operations are local (prototype)

## Accessibility (WCAG 2.1 AA)

- ✅ Form labels properly associated with inputs
- ✅ Keyboard navigation supported
- ✅ ARIA labels on icon-only buttons
- ✅ Error messages announced to screen readers
- ✅ Color contrast ratios meet minimum standards
- ✅ Focus states visible on all interactive elements

## Browser Compatibility

- ✅ Chrome/Edge 90+ (ES6+, localStorage, fetch)
- ✅ Firefox 88+ (ES6+, localStorage, fetch)
- ✅ Safari 14+ (ES6+, localStorage, fetch)
- ⚠️ IE11: Not supported (uses modern JS features)

## Conclusion

This authentication prototype provides a complete user flow for demonstration purposes. It implements essential security measures at the client level but should not be used in production without a proper backend implementation.

For production deployment, follow the migration path outlined above to ensure secure, scalable authentication.
