# Authentication System Testing Guide

## Overview
This guide will help you test all the authentication and authorization features implemented in Phase 2.

## Prerequisites
- Both servers running (client on port 3000, server on port 8747)
- Email configured in server/.env (see EMAIL_SETUP_GUIDE.md)
- PostgreSQL database running
- Browser with developer tools open

## Test Scenarios

### 1. User Registration (Signup)

#### Test as Buyer:
1. Navigate to http://localhost:3000
2. Click **"Join Now"** button
3. In the signup modal:
   - Select **"Hire"** (BUYER role)
   - Enter email: `testbuyer@example.com`
   - Enter password: `Test@1234`
   - Click **"Sign Up"**
4. **Expected Result:**
   - Alert: "Registration successful! Please check your email..."
   - Modal switches to Login
   - Verification email sent to your inbox

#### Test as Freelancer:
1. Click **"Join Now"** again
2. In the signup modal:
   - Select **"Work"** (FREELANCER role)
   - Enter email: `testfreelancer@example.com`
   - Enter password: `Test@1234`
   - Click **"Sign Up"**
3. **Expected Result:**
   - Same as buyer test
   - Role saved as FREELANCER in database

#### Test Organization Registration:
1. Click **"Join Now"**
2. Select **"Hire"** (BUYER)
3. Check **"I'm registering as an organization"**
4. Enter organization name: `Test Corp`
5. Enter email and password
6. Click **"Sign Up"**
7. **Expected Result:**
   - Organization flag and name saved
   - Verification email sent

#### Test Password Validation:
Try these passwords and verify error messages:
- `short` → "Password must be at least 8 characters"
- `nocapital123!` → "Password must contain at least one uppercase letter"
- `NOLOWERCASE123!` → "Password must contain at least one lowercase letter"
- `NoNumbers!` → "Password must contain at least one number"
- `NoSpecial123` → "Password must contain at least one special character"
- `Test@1234` → ✅ Valid

### 2. Email Verification

1. Check your email inbox
2. Find "Verify Your InnerCloud Account" email
3. Click **"Verify Email"** button
4. **Expected Result:**
   - Redirected to /verify-email page
   - Success message appears
   - Auto-redirect to home after 3 seconds
   - Account status changed to ACTIVE

#### Test Expired Token:
1. Wait 24 hours (or manually expire token in database)
2. Try clicking verification link
3. **Expected Result:**
   - Error: "Verification link has expired"

### 3. User Login

#### Test Successful Login (Buyer):
1. Go to http://localhost:3000
2. Click **"Login Now"**
3. Enter verified email: `testbuyer@example.com`
4. Enter password: `Test@1234`
5. Click **"Login"**
6. **Expected Result:**
   - Redirected to /buyer/orders
   - JWT cookie set
   - User info in context

#### Test Successful Login (Freelancer):
1. Login with freelancer account
2. **Expected Result:**
   - Redirected to /seller
   - Dashboard shows freelancer features

#### Test Successful Login (Admin):
1. Login with admin account
2. **Expected Result:**
   - Redirected to /admin/dashboard
   - Admin panel visible

#### Test Unverified Account:
1. Create new account but don't verify email
2. Try to login
3. **Expected Result:**
   - Error: "Please verify your email first"

#### Test Incorrect Password:
1. Enter correct email
2. Enter wrong password
3. **Expected Result:**
   - Error: "Invalid credentials"
   - Failed login attempt counted

#### Test Account Lockout:
1. Enter wrong password 5 times
2. **Expected Result:**
   - Error: "Account locked due to too many failed attempts"
   - Cannot login for 15 minutes

### 4. Password Reset Flow

#### Test Forgot Password:
1. Go to http://localhost:3000/forgot-password
2. Enter email: `testbuyer@example.com`
3. Click **"Send Reset Link"**
4. **Expected Result:**
   - Success message: "Check Your Email"
   - Password reset email received

#### Test Reset Password:
1. Open password reset email
2. Click **"Reset Password"** button
3. On reset page:
   - Verify token is valid (no error)
   - Enter new password: `NewPass@1234`
   - Confirm password: `NewPass@1234`
   - Click **"Reset Password"**
4. **Expected Result:**
   - Success message
   - Auto-redirect to login
   - Can login with new password

#### Test Password Mismatch:
1. Enter different passwords in both fields
2. **Expected Result:**
   - Error: "Passwords do not match"

#### Test Expired Reset Token:
1. Wait 1 hour after requesting reset
2. Try using the link
3. **Expected Result:**
   - Error: "Reset token is invalid or expired"

### 5. OTP Verification

#### Test OTP Send:
Use API testing tool (Postman/Thunder Client):
```
POST http://localhost:8747/api/auth/send-otp
Headers: Authorization: Bearer <your-jwt>
Body: { "email": "testbuyer@example.com" }
```
**Expected Result:**
- Email with 6-digit code received
- OTP valid for 10 minutes

#### Test OTP Verify:
```
POST http://localhost:8747/api/auth/verify-otp
Headers: Authorization: Bearer <your-jwt>
Body: { 
  "email": "testbuyer@example.com",
  "otpCode": "123456" 
}
```
**Expected Result:**
- Success if code matches
- Error if code wrong or expired

### 6. Admin Dashboard (Admin Only)

#### Access Admin Panel:
1. Login with admin account
2. Navigate to http://localhost:3000/admin/dashboard
3. **Expected Result:**
   - Overview tab shows statistics
   - Users tab shows all users
   - Can search users

#### Test User Suspension:
1. Click **"Users"** tab
2. Find a non-admin user
3. Click **"Suspend"**
4. Enter reason: "Testing suspension"
5. **Expected Result:**
   - User status changes to SUSPENDED
   - Email sent to user
   - User cannot login

#### Test User Reactivation:
1. Find suspended user
2. Click **"Reactivate"**
3. **Expected Result:**
   - User status changes to ACTIVE
   - Email sent to user
   - User can login again

#### Test Non-Admin Access:
1. Login as regular user (buyer/freelancer)
2. Try accessing /admin/dashboard
3. **Expected Result:**
   - 403 Forbidden error
   - Alert: "Access denied. Admin only"
   - Redirected to home

### 7. Role-Based Access Control

#### Test Freelancer-Only Routes:
1. Login as BUYER
2. Try accessing freelancer route:
   ```
   GET http://localhost:8747/api/gigs (POST)
   ```
3. **Expected Result:**
   - 403 Forbidden
   - Error: "Access denied"

#### Test Buyer-Only Routes:
1. Login as FREELANCER
2. Try accessing buyer-specific features
3. **Expected Result:**
   - Access denied

### 8. Audit Logging

#### View Audit Logs (Admin):
```
GET http://localhost:8747/api/admin/audit-logs
Headers: Authorization: Bearer <admin-jwt>
```
**Expected Result:**
- List of all authentication events
- Includes: IP address, user agent, timestamp
- Events tracked:
  - USER_SIGNUP
  - USER_LOGIN
  - USER_LOGOUT
  - EMAIL_VERIFIED
  - PASSWORD_RESET_REQUESTED
  - PASSWORD_RESET_COMPLETED
  - USER_SUSPENDED
  - USER_REACTIVATED

### 9. Security Features

#### Test JWT Expiration:
1. Login and get JWT
2. Wait 3 days
3. Try accessing protected route
4. **Expected Result:**
   - 401 Unauthorized
   - Must login again

#### Test Show/Hide Password:
1. On login/signup modal
2. Enter password
3. Click **"Show"** button
4. **Expected Result:**
   - Password becomes visible
   - Button changes to **"Hide"**

#### Test CORS Protection:
1. Try accessing API from different origin
2. **Expected Result:**
   - CORS error (unless origin is http://localhost:3000)

## Database Verification

Use pgAdmin or psql to verify data:

### Check User Registration:
```sql
SELECT id, email, role, "accountStatus", "isOrganization", "organizationName", "emailVerified"
FROM "User"
ORDER BY "createdAt" DESC;
```

### Check Audit Logs:
```sql
SELECT "eventType", "userId", "ipAddress", "createdAt"
FROM "AuditLog"
ORDER BY "createdAt" DESC
LIMIT 20;
```

### Check Failed Login Attempts:
```sql
SELECT email, "failedLoginAttempts", "accountLockedUntil"
FROM "User"
WHERE "failedLoginAttempts" > 0;
```

## Common Issues and Solutions

### Issue: Emails not received
**Solution:** 
- Check spam folder
- Verify EMAIL_USER and EMAIL_PASSWORD in .env
- Check server logs for errors
- Restart server after .env changes

### Issue: "Invalid credentials" on correct password
**Solution:**
- Verify email is verified (check database)
- Check account not suspended
- Clear browser cookies and try again

### Issue: Cannot access admin dashboard
**Solution:**
- Verify user role is ADMIN in database:
  ```sql
  UPDATE "User" SET role = 'ADMIN' WHERE email = 'your-email@example.com';
  ```

### Issue: Token expired immediately
**Solution:**
- Check system time is correct
- Verify JWT_KEY in server/.env
- Clear browser cookies

## Testing Checklist

- [ ] Buyer registration with role selection
- [ ] Freelancer registration with role selection
- [ ] Organization registration
- [ ] Password validation rules
- [ ] Email verification link
- [ ] Successful login (all roles)
- [ ] Failed login attempts tracking
- [ ] Account lockout after 5 failed attempts
- [ ] Forgot password email
- [ ] Password reset with valid token
- [ ] Password reset with expired token
- [ ] OTP generation and verification
- [ ] Admin dashboard access
- [ ] User suspension by admin
- [ ] User reactivation by admin
- [ ] Role-based route protection
- [ ] Audit log creation
- [ ] JWT cookie setting
- [ ] Auto-redirect based on role
- [ ] Show/hide password toggle
- [ ] Non-admin blocked from admin routes

## Next Steps After Testing

1. **Security Enhancements:**
   - Add rate limiting to prevent brute force
   - Implement CAPTCHA on signup/login
   - Add password strength meter
   - Enable HTTPS in production

2. **User Experience:**
   - Add loading spinners
   - Improve error messages
   - Add success notifications (toast)
   - Remember me functionality

3. **Production Setup:**
   - Use SendGrid/AWS SES for emails
   - Set secure cookie flags
   - Configure proper CORS
   - Add logging service (Sentry)

---

**Status:** All Phase 2 authentication features implemented and ready for testing!
