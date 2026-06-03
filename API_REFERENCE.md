# InnerCloud API Reference - Authentication & Admin

Quick reference for all authentication and admin endpoints.

---

## Base URL
```
http://localhost:8747/api
```

---

## 🔓 Public Endpoints (No Authentication Required)

### User Registration
```http
POST /auth/signup
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "Test@1234",
  "role": "BUYER" | "FREELANCER",
  "isOrganization": false,
  "organizationName": "Company Name" (optional)
}

Response 201:
{
  "message": "Registration successful! Please check your email...",
  "user": { "id": 1, "email": "...", "role": "..." }
}
```

### User Login
```http
POST /auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "Test@1234"
}

Response 200:
{
  "user": {
    "id": 1,
    "email": "...",
    "role": "BUYER | FREELANCER | ADMIN",
    "accountStatus": "ACTIVE"
  },
  "jwt": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}

Cookie Set: jwt (httpOnly, maxAge: 3 days)
```

### Email Verification
```http
POST /auth/verify-email
Content-Type: application/json

{
  "token": "32-character-token-from-email"
}

Response 200:
{
  "message": "Email verified successfully"
}
```

### Resend Verification Email
```http
POST /auth/resend-verification
Content-Type: application/json

{
  "email": "user@example.com"
}

Response 200:
{
  "message": "Verification email sent"
}
```

### Forgot Password (Request Reset)
```http
POST /auth/forgot-password
Content-Type: application/json

{
  "email": "user@example.com"
}

Response 200:
{
  "message": "If an account exists, a password reset email has been sent"
}
```

### Verify Reset Token
```http
POST /auth/verify-reset-token
Content-Type: application/json

{
  "token": "reset-token-from-email"
}

Response 200:
{
  "valid": true,
  "message": "Token is valid"
}
```

### Reset Password (Complete Reset)
```http
POST /auth/reset-password
Content-Type: application/json

{
  "token": "reset-token-from-email",
  "newPassword": "NewPass@1234"
}

Response 200:
{
  "message": "Password reset successfully"
}
```

---

## 🔒 Protected Endpoints (Authentication Required)

**Authentication:** Include JWT in cookie or Authorization header:
```
Cookie: jwt=<token>
or
Authorization: Bearer <token>
```

### Logout
```http
POST /auth/logout
Headers: Authorization: Bearer <jwt>

Response 200:
{
  "message": "Logout successful"
}

Cookie Cleared: jwt
```

### Get User Info
```http
GET /auth/get-user-info
Headers: Authorization: Bearer <jwt>

Response 200:
{
  "id": 1,
  "email": "user@example.com",
  "role": "BUYER",
  "fullName": "John Doe",
  "accountStatus": "ACTIVE",
  "isOrganization": false,
  ...
}
```

### Update User Info
```http
PUT /auth/set-user-info
Headers: Authorization: Bearer <jwt>
Content-Type: application/json

{
  "fullName": "John Doe",
  "description": "Software Developer",
  "organizationDetails": "..." (if organization)
}

Response 200:
{
  "message": "User info updated",
  "user": { ... }
}
```

### Update Profile Image
```http
PUT /auth/set-user-image
Headers: Authorization: Bearer <jwt>
Content-Type: multipart/form-data

FormData:
  images: [file]

Response 200:
{
  "message": "Profile image updated",
  "imagePath": "/uploads/profiles/filename.jpg"
}
```

### Send OTP
```http
POST /auth/send-otp
Headers: Authorization: Bearer <jwt>
Content-Type: application/json

{
  "email": "user@example.com"
}

Response 200:
{
  "message": "OTP sent successfully"
}
```

### Verify OTP
```http
POST /auth/verify-otp
Headers: Authorization: Bearer <jwt>
Content-Type: application/json

{
  "email": "user@example.com",
  "otpCode": "123456"
}

Response 200:
{
  "message": "OTP verified successfully"
}
```

---

## 👑 Admin-Only Endpoints (Requires ADMIN Role)

**Authentication:** Must be logged in as ADMIN
```
Authorization: Bearer <admin-jwt>
```

### Get Dashboard Statistics
```http
GET /admin/stats
Headers: Authorization: Bearer <admin-jwt>

Response 200:
{
  "stats": {
    "totalUsers": 150,
    "activeUsers": 145,
    "suspendedUsers": 5,
    "pendingVerification": 10,
    "totalBuyers": 80,
    "totalFreelancers": 68,
    "totalAdmins": 2,
    "recentRegistrations": 25
  }
}
```

### Get All Users
```http
GET /admin/users?page=1&pageSize=10&role=BUYER&status=ACTIVE&search=john
Headers: Authorization: Bearer <admin-jwt>

Query Parameters (all optional):
  - page: Page number (default: 1)
  - pageSize: Items per page (default: 10)
  - role: Filter by BUYER | FREELANCER | ADMIN
  - status: Filter by ACTIVE | SUSPENDED | PENDING_VERIFICATION
  - search: Search in email, fullName, username

Response 200:
{
  "users": [
    {
      "id": 1,
      "email": "...",
      "role": "...",
      "accountStatus": "...",
      "fullName": "...",
      "createdAt": "...",
      ...
    }
  ],
  "pagination": {
    "currentPage": 1,
    "pageSize": 10,
    "totalUsers": 150,
    "totalPages": 15
  }
}
```

### Get User by ID
```http
GET /admin/users/:userId
Headers: Authorization: Bearer <admin-jwt>

Response 200:
{
  "user": {
    "id": 1,
    "email": "...",
    "role": "...",
    "accountStatus": "...",
    "gigs": [...],
    "orders": [...],
    "messagesSent": [...],
    "messagesReceived": [...]
  }
}
```

### Suspend User
```http
POST /admin/users/:userId/suspend
Headers: Authorization: Bearer <admin-jwt>
Content-Type: application/json

{
  "reason": "Violation of terms of service"
}

Response 200:
{
  "message": "User suspended successfully",
  "user": {
    "id": 1,
    "accountStatus": "SUSPENDED",
    "suspendedBy": 2,
    "suspensionReason": "..."
  }
}

Email sent to suspended user.
```

### Reactivate User
```http
POST /admin/users/:userId/reactivate
Headers: Authorization: Bearer <admin-jwt>

Response 200:
{
  "message": "User reactivated successfully",
  "user": {
    "id": 1,
    "accountStatus": "ACTIVE"
  }
}

Email sent to reactivated user.
```

### Change User Role
```http
POST /admin/users/:userId/change-role
Headers: Authorization: Bearer <admin-jwt>
Content-Type: application/json

{
  "newRole": "BUYER" | "FREELANCER"
}

Response 200:
{
  "message": "User role updated",
  "user": {
    "id": 1,
    "role": "FREELANCER"
  }
}

Note: Cannot change ADMIN role. Cannot change own role.
```

### Create Admin
```http
POST /admin/create-admin
Headers: Authorization: Bearer <admin-jwt>
Content-Type: application/json

{
  "email": "newadmin@example.com",
  "password": "Admin@1234",
  "fullName": "Admin Name"
}

Response 201:
{
  "message": "Admin created successfully",
  "admin": {
    "id": 3,
    "email": "...",
    "role": "ADMIN"
  }
}
```

### Get Audit Logs
```http
GET /admin/audit-logs?page=1&pageSize=20&userId=1&eventType=USER_LOGIN
Headers: Authorization: Bearer <admin-jwt>

Query Parameters (all optional):
  - page: Page number (default: 1)
  - pageSize: Items per page (default: 20)
  - userId: Filter by user ID
  - eventType: Filter by event type

Response 200:
{
  "logs": [
    {
      "id": 1,
      "eventType": "USER_LOGIN",
      "userId": 1,
      "ipAddress": "192.168.1.1",
      "userAgent": "Mozilla/5.0...",
      "details": "Login successful",
      "createdAt": "2025-01-15T10:30:00Z",
      "user": { "email": "..." }
    }
  ],
  "pagination": {
    "currentPage": 1,
    "pageSize": 20,
    "totalLogs": 500,
    "totalPages": 25
  }
}
```

---

## 🚫 Error Responses

### 400 Bad Request
```json
{
  "error": "Email and password are required"
}
```

### 401 Unauthorized
```json
{
  "error": "Invalid credentials"
}
```

### 403 Forbidden
```json
{
  "error": "Access denied. Admin only."
}
```

### 404 Not Found
```json
{
  "error": "User not found"
}
```

### 500 Internal Server Error
```json
{
  "error": "Something went wrong",
  "details": "..."
}
```

---

## 📝 Audit Event Types

Events tracked in audit logs:

- `USER_SIGNUP` - New user registered
- `USER_LOGIN` - User logged in
- `USER_LOGOUT` - User logged out
- `EMAIL_VERIFIED` - Email verification completed
- `EMAIL_VERIFICATION_FAILED` - Email verification failed
- `PASSWORD_RESET_REQUESTED` - Password reset requested
- `PASSWORD_RESET_COMPLETED` - Password reset completed
- `PASSWORD_RESET_FAILED` - Password reset failed
- `OTP_SENT` - OTP code sent
- `OTP_VERIFIED` - OTP verified
- `OTP_FAILED` - OTP verification failed
- `USER_SUSPENDED` - User suspended by admin
- `USER_REACTIVATED` - User reactivated by admin
- `ROLE_CHANGED` - User role changed
- `ADMIN_CREATED` - New admin created
- `FAILED_LOGIN_ATTEMPT` - Failed login attempt
- `ACCOUNT_LOCKED` - Account locked due to failed attempts

---

## 🔑 Password Requirements

- Minimum 8 characters
- At least one uppercase letter (A-Z)
- At least one lowercase letter (a-z)
- At least one number (0-9)
- At least one special character (!@#$%^&*(),.?":{}|<>)

Example valid password: `Test@1234`

---

## 🕐 Token Expiration Times

- **JWT:** 3 days
- **Email Verification Token:** 24 hours
- **Password Reset Token:** 1 hour
- **OTP Code:** 10 minutes

---

## 🔐 Account Security

### Failed Login Attempts:
- Tracked per account
- After 5 failed attempts: Account locked for 15 minutes
- Counter resets on successful login

### Account Statuses:
- `ACTIVE` - Normal account, can login
- `SUSPENDED` - Suspended by admin, cannot login
- `PENDING_VERIFICATION` - Email not verified, cannot login

---

## 📧 Email Notifications

Users automatically receive emails for:

1. **Email Verification** - After signup
2. **OTP Code** - When OTP requested
3. **Password Reset** - When reset requested
4. **Account Suspended** - When admin suspends account
5. **Account Reactivated** - When admin reactivates account

---

## 🔧 Testing with cURL

### Example: Register User
```bash
curl -X POST http://localhost:8747/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "Test@1234",
    "role": "BUYER"
  }'
```

### Example: Login
```bash
curl -X POST http://localhost:8747/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "Test@1234"
  }' \
  -c cookies.txt
```

### Example: Get User Info (with saved cookie)
```bash
curl -X GET http://localhost:8747/api/auth/get-user-info \
  -b cookies.txt
```

### Example: Admin Get Stats
```bash
curl -X GET http://localhost:8747/api/admin/stats \
  -H "Authorization: Bearer YOUR_ADMIN_JWT_HERE"
```

---

## 📱 Postman/Thunder Client Collection

Import these endpoints into your API testing tool:

**Collection Name:** InnerCloud Auth & Admin API  
**Base URL Variable:** `{{baseUrl}}` = `http://localhost:8747/api`  
**JWT Variable:** `{{jwt}}` = Your JWT token  

---

## 🎯 Quick Reference

| Method | Endpoint | Auth | Purpose |
|--------|----------|------|---------|
| POST | /auth/signup | ❌ | Register |
| POST | /auth/login | ❌ | Login |
| POST | /auth/logout | ✅ | Logout |
| POST | /auth/verify-email | ❌ | Verify email |
| POST | /auth/forgot-password | ❌ | Request reset |
| POST | /auth/reset-password | ❌ | Complete reset |
| POST | /auth/send-otp | ✅ | Send OTP |
| POST | /auth/verify-otp | ✅ | Verify OTP |
| GET | /auth/get-user-info | ✅ | Get profile |
| PUT | /auth/set-user-info | ✅ | Update profile |
| GET | /admin/stats | 👑 | Dashboard stats |
| GET | /admin/users | 👑 | List users |
| POST | /admin/users/:id/suspend | 👑 | Suspend user |
| POST | /admin/users/:id/reactivate | 👑 | Reactivate user |
| GET | /admin/audit-logs | 👑 | View logs |

✅ = Authenticated  
👑 = Admin Only  
❌ = Public  

---

**Last Updated:** January 2025  
**API Version:** 1.0.0  
**Server:** http://localhost:8747  
