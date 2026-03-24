import express from 'express';
import nodemailer from 'nodemailer';
import cors from 'cors';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
app.use(express.json());
app.use(cors());

// Temporary in-memory storage for Demo purposes
const otpStore = new Map();

// --- CONFIGURATION ---
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

// --- ROUTES ---

app.post('/api/send-otp', async (req, res) => {
  const { email, demoMode = 'NORMAL' } = req.body;
  if (!email) return res.status(400).json({ error: 'Email is required' });

  // Simulate "Slow delivery" for Struggle Mode
  if (demoMode === 'STRUGGLE') {
    await new Promise(r => setTimeout(r, 8000));
  }

  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  
  otpStore.set(email, {
    otp,
    expiresAt: Date.now() + 2 * 60 * 1000,
    attempts: 0
  });

  const mailOptions = {
    from: `"Verification Team" <${process.env.EMAIL_USER || 'no-reply@demo.com'}>`,
    to: email,
    subject: 'Your Verification Code',
    text: `Your verification code is: ${otp}. It expires in 2 minutes.`,
    html: `
      <div style="font-family: sans-serif; padding: 20px; text-align: center;">
        <h2 style="color: #3b82f6;">Verify Your Account</h2>
        <p>Your one-time password (OTP) is:</p>
        <h1 style="background: #f1f5f9; padding: 20px; border-radius: 12px; letter-spacing: 5px; color: #1e293b;">${otp}</h1>
        <p style="color: #64748b; font-size: 12px;">This code will expire in 2 minutes.</p>
      </div>
    `
  };

  try {
    if (!process.env.EMAIL_USER) {
        console.log(`[SIMULATED] OTP for ${email}: ${otp}`);
        return res.json({ success: true, simulated: true, otp }); 
    }

    await transporter.sendMail(mailOptions);
    console.log(`[REAL] OTP sent to ${email}`);
    res.json({ success: true });
  } catch (error) {
    console.error('Error sending email:', error);
    // If real sending fails but we want the demo to continue
    console.log(`[FALLBACK-SIMULATED] OTP for ${email}: ${otp}`);
    res.json({ success: true, simulated: true, otp, note: 'SMTP_FAILED_USING_SIMULATED_LOG' });
  }
});

app.post('/api/verify-otp', (req, res) => {
  const { email, otp } = req.body;
  const storedData = otpStore.get(email);

  if (!storedData) {
    return res.status(400).json({ error: 'OTP expired or not requested' });
  }

  if (Date.now() > storedData.expiresAt) {
    otpStore.delete(email);
    return res.status(400).json({ error: 'OTP expired' });
  }

  if (storedData.otp === otp) {
    otpStore.delete(email);
    res.json({ success: true });
  } else {
    storedData.attempts += 1;
    res.status(400).json({ error: 'Incorrect verification code. Please check your email.' });
  }
});

const PORT = 3001;
app.listen(PORT, () => {
  console.log(`OTP Backend running on http://localhost:${PORT}`);
});
