# Email Configuration Guide for InnerCloud

## Overview
Your authentication system uses Nodemailer to send verification emails, OTP codes, password reset links, and account notifications. You need to configure a Gmail account to enable this functionality.

## Step-by-Step Setup

### 1. Use a Gmail Account
You can use your existing Gmail or create a dedicated one for the application.

### 2. Enable 2-Factor Authentication (2FA)
1. Go to your Google Account: https://myaccount.google.com/
2. Navigate to **Security** → **2-Step Verification**
3. Follow the prompts to enable 2FA

### 3. Generate App Password
1. Once 2FA is enabled, go to: https://myaccount.google.com/apppasswords
2. Select **Mail** as the app
3. Select **Other (Custom name)** as the device
4. Enter "InnerCloud" as the name
5. Click **Generate**
6. Copy the 16-character password (it will look like: `xxxx xxxx xxxx xxxx`)

### 4. Update .env File
Open `server/.env` and update these lines:

```env
EMAIL_USER=your-actual-email@gmail.com
EMAIL_PASSWORD=xxxx xxxx xxxx xxxx
```

**Example:**
```env
EMAIL_USER=innercloud.app@gmail.com
EMAIL_PASSWORD=abcd efgh ijkl mnop
```

### 5. Restart the Server
After updating the .env file:
```bash
# Stop the current server (Ctrl+C in the terminal)
# Then restart:
cd server
npm start
```

## Email Templates Included

Your system will automatically send these emails:

1. **Email Verification** - Sent when user signs up
   - Contains a verification link
   - Link expires in 24 hours

2. **OTP Codes** - For additional verification
   - 6-digit code
   - Expires in 10 minutes

3. **Password Reset** - When user forgets password
   - Contains reset link
   - Link expires in 1 hour

4. **Account Suspended** - Admin suspension notification
   - Informs user of suspension
   - Shows reason

5. **Account Reactivated** - Admin reactivation notification
   - Confirms account is active again

## Testing Email Functionality

### Test Email Verification:
1. Go to http://localhost:3000
2. Click "Join Now"
3. Fill in the signup form with your email
4. Check your inbox for verification email
5. Click the verification link

### Test Password Reset:
1. Go to http://localhost:3000/forgot-password
2. Enter your email
3. Check inbox for reset link
4. Click link to reset password

## Security Notes

⚠️ **IMPORTANT:**
- Never commit your .env file to Git
- The `.gitignore` should already exclude `.env` files
- App passwords are safer than your actual Gmail password
- You can revoke app passwords anytime from Google Account settings

## Alternative Email Services

If you prefer not to use Gmail, you can configure other services:

### Outlook/Hotmail:
```env
EMAIL_SERVICE=outlook
EMAIL_USER=your-email@outlook.com
EMAIL_PASSWORD=your-password
```

### Custom SMTP:
```env
EMAIL_SERVICE=custom
EMAIL_HOST=smtp.your-service.com
EMAIL_PORT=587
EMAIL_USER=your-email@your-service.com
EMAIL_PASSWORD=your-password
```

## Troubleshooting

### "Invalid login" error:
- Ensure 2FA is enabled
- Verify app password is correct (16 characters with spaces)
- Check EMAIL_USER matches the Gmail account

### Emails not sending:
- Check server logs for errors
- Verify .env file is in the `server/` directory
- Restart the server after .env changes

### Emails going to spam:
- This is normal for development
- Check your spam folder
- For production, consider using SendGrid or AWS SES

## Production Recommendations

For production deployment, consider:
1. **SendGrid** - Free tier: 100 emails/day
2. **AWS SES** - Pay per email, very reliable
3. **Mailgun** - Free tier: 5,000 emails/month

These services offer better deliverability and tracking than Gmail.

## Current Status

✅ Email service configured in code  
✅ Templates created  
⏳ Waiting for Gmail credentials  
⏳ Testing required once configured  

Once you update the .env file with your Gmail credentials, the email system will be fully functional!
