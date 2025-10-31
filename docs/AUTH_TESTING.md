# Quick Test Guide - Authentication System

## Start Testing

```bash
# Start the development server
npm start

# Open in browser
# http://localhost:3000
```

## Test Scenarios

### 1. Guest User Experience

✅ **What to check:**

- Visit `http://localhost:3000`
- Sidebar shows: Explore, Login, Register
- Click "Login" in sidebar → Goes to login page
- Click "Register" in sidebar → Goes to register page

### 2. Registration Flow

✅ **What to test:**

- Go to `http://localhost:3000/register.html`
- Fill in the form:
  - Full Name: `John Doe`
  - Username: `johndoe`
  - Email: `john@usiu.ac.ke`
  - Password: `password123`
  - Confirm Password: `password123`
  - Check "I agree to terms"
- Click "Create Account"
- Should see success notification
- Should redirect to home feed
- Sidebar now shows: Home, Chat, Activity, Explore, Profile, Logout

### 3. Login Flow

✅ **What to test:**

- Logout first (click Logout in sidebar)
- Go to `http://localhost:3000/login.html`
- Enter any username/email and password
- Check "Remember me"
- Click "Sign In"
- Should see welcome notification
- Should redirect to home feed
- Sidebar updated with authenticated nav

### 4. Session Persistence

✅ **What to test:**

**With "Remember me" checked:**

- Login with "Remember me" ON
- Close browser completely
- Reopen and visit `http://localhost:3000`
- ✅ Should still be logged in

**Without "Remember me":**

- Login with "Remember me" OFF
- Close browser completely
- Reopen and visit `http://localhost:3000`
- ✅ Should be logged out

### 5. Logout

✅ **What to test:**

- While logged in, scroll to bottom of left sidebar
- Click "Logout" button
- Should see logout notification
- Should redirect to login page
- Sidebar shows guest navigation

### 6. XSS Prevention

✅ **What to test:**

- Go to register page
- Enter in username field: `<script>alert('xss')</script>`
- Submit form
- ✅ Should NOT execute script
- ✅ Username should be sanitized to plain text

### 7. Form Validation

✅ **What to test:**

**Empty fields:**

- Try submitting empty form → Error notification

**Password mismatch:**

- Password: `test1234`
- Confirm: `test5678`
- Submit → Error: "Passwords do not match"

**Short password:**

- Password: `test`
- Submit → Error: "Password must be at least 8 characters"

**Username pattern:**

- Username: `user@name!`
- Submit → HTML5 validation error

**Terms not checked:**

- Fill all fields but don't check terms
- Submit → Error: "You must agree to terms"

### 8. Theme Compatibility

✅ **What to test:**

- Visit login page in light mode
- Click theme toggle (sun/moon icon)
- Forms should adapt to dark theme
- Colors should remain readable
- Accent color (orange) visible in both themes

### 9. Responsive Design

✅ **What to test:**

**Desktop (>1200px):**

- Auth card centered
- All form fields visible
- Social buttons full width

**Mobile (<968px):**

- Open DevTools
- Toggle device emulation (iPhone)
- Auth card fills screen width
- Form options stack vertically
- Buttons remain accessible

### 10. Navigation State

✅ **What to test:**

- Login → Nav shows authenticated items
- Navigate to different pages (Chat, Profile, Explore)
- Logout → Nav shows guest items
- Try accessing Profile while logged out → Should work (no route protection in prototype)

## Expected Behaviors

### Authenticated Navigation Items

1. 🏠 Home
2. 💬 Chat
3. 🔔 Activity
4. 🔍 Explore
5. 👤 Profile
6. 🚪 Logout (bottom button)

### Guest Navigation Items

1. 🔍 Explore
2. 🔑 Login
3. ✍️ Register
4. 🔑 Login (bottom button)

## Security Verification

### ✅ No XSS

- Enter `<img src=x onerror=alert(1)>` in any field
- Should be sanitized, no alert

### ✅ No Console Errors

- Open DevTools Console
- Perform all actions
- Should see no errors (only validation messages)

### ✅ No Exposed Passwords

- Open DevTools → Application → Storage
- Check localStorage/sessionStorage
- Passwords should NOT be stored anywhere

### ✅ Session Data Format

```json
{
  "id": 1730377200000,
  "username": "johndoe",
  "email": "john@usiu.ac.ke",
  "fullname": "John Doe",
  "avatar": "JO",
  "loginTime": "2025-10-31T12:00:00.000Z"
}
```

## Common Issues & Fixes

### Issue: "Page not found" error

**Fix:** Make sure server is running (`npm start`)

### Issue: Sidebar doesn't update after login

**Fix:** Hard refresh (Ctrl+Shift+R / Cmd+Shift+R)

### Issue: Still logged in after closing browser

**Check:** Did you have "Remember me" checked? That's expected behavior.

### Issue: Form doesn't submit

**Check:**

- All required fields filled?
- Passwords match?
- Terms checkbox checked?
- Check console for errors

### Issue: Navigation items not showing

**Fix:** The sidebar uses inline script - check browser console for errors

## Browser DevTools Checks

### Application Tab

- **localStorage** → Should have `captea_user` when logged in with "remember me"
- **sessionStorage** → Should have `captea_user` when logged in without "remember me"
- **Theme** → Should have `theme` key (light-mode or dark-mode)

### Console Tab

- Should see: "Error loading session" only if session data is corrupted
- Should NOT see: Any JavaScript errors during normal operation

### Network Tab

- Only file requests (HTML, CSS, JS)
- No API calls (this is a prototype)

## Performance Checks

### Page Load

- Initial load < 2s on decent connection
- Sidebar loads with content (not empty)
- Forms render immediately

### Interactions

- Form submission feedback < 100ms
- Navigation transitions smooth
- Theme toggle instant response

## Accessibility Checks

### Keyboard Navigation

- Tab through all form fields → Should focus each input
- Press Enter in password field → Should submit form
- Tab to buttons → Should show focus outline

### Screen Reader

- Form labels should announce
- Error messages should announce
- Success notifications should announce

## Final Verification Checklist

- [ ] Registration creates a session
- [ ] Login with any credentials works
- [ ] "Remember me" persists across browser restart
- [ ] Logout clears session completely
- [ ] Navigation updates based on auth state
- [ ] XSS attempts are sanitized
- [ ] Form validation works correctly
- [ ] Works in both light and dark themes
- [ ] Responsive on mobile devices
- [ ] No JavaScript errors in console

## Next Steps

Once prototype is validated:

1. Review `docs/AUTH.md` for production migration plan
2. Implement backend API (NestJS)
3. Add real password hashing
4. Implement JWT tokens
5. Add email verification
6. Setup HTTPS

---

**Need help?** Check `docs/AUTH.md` for detailed documentation.
