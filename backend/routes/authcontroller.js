const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const nodemailer = require('nodemailer');

const JWT_SECRET = process.env.JWT_SECRET;

exports.register = async (req, res) => {
  try {
    const { name, email, password } = req.body;
    let user = await User.findOne({ email });
    if (user) return res.status(400).json({ message: 'User already exists' });

    const hashed = await bcrypt.hash(password, 10);
    user = new User({ name, email, password: hashed, role: 'user' });
    await user.save();
    res.json({ message: 'User registered' });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: 'Invalid credentials' });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ message: 'Invalid credentials' });

    if (user.role === 'admin') {
      if (process.env.ADMIN_OTP_ENABLED !== 'true') {
        const token = jwt.sign({ id: user._id, role: user.role }, JWT_SECRET, { expiresIn: '1d' });
        return res.json({ token, role: user.role });
      }

      const otp = Math.floor(100000 + Math.random() * 900000).toString();
      user.otp = otp;
      user.otpExpires = Date.now() + 5 * 60 * 1000;
      await user.save();

      await sendOTP(email, otp);

      const tempToken = jwt.sign({ id: user._id }, JWT_SECRET, { expiresIn: '10m' });
      return res.json({ otpSent: true, role: 'admin', token: tempToken });
    } else {
// For both admin and user token
const token = jwt.sign({ id: user._id, role: user.role }, JWT_SECRET, { expiresIn: '1h' });
      return res.json({ token, role: user.role });
    }
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

exports.verifyOtp = async (req, res) => {
  try {
    const token = req.headers.authorization.split(' ')[1];
    const decoded = jwt.verify(token, JWT_SECRET);
    const user = await User.findById(decoded.id);

    if (!user || user.role !== 'admin') return res.status(401).json({ message: 'Unauthorized' });

    const { otp } = req.body;

    if (user.otp !== otp || Date.now() > user.otpExpires) {
      return res.status(400).json({ message: 'Invalid or expired OTP' });
    }

    user.otp = null;
    user.otpExpires = null;
    await user.save();

    const finalToken = jwt.sign({ id: user._id, role: user.role }, JWT_SECRET, { expiresIn: '1d' });
    res.json({ token: finalToken });
  } catch (err) {
    res.status(500).json({ message: 'OTP verification failed' });
  }
};

const sendOTP = async (to, otp) => {
  const otpRecipient = process.env.ADMIN_OTP_TO || to;

  const transporter = nodemailer.createTransport({
    service: 'gmail',
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 10000,
    auth: {
      user: process.env.MAIL_USER,
      pass: process.env.MAIL_PASS,
    },
  });

  await transporter.sendMail({
    from: `"CodeJudge" <${process.env.MAIL_USER}>`,
    to: otpRecipient,
    subject: 'Your OTP Code - CodeJudge',
    html: `
      <div style="font-family: 'Segoe UI', Arial, sans-serif; background-color: #f3f4f6; padding: 20px;">
        
        <div style="max-width: 520px; margin: auto; background: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 8px 20px rgba(0,0,0,0.08);">
          
          <!-- Header -->
          <div style="background: linear-gradient(135deg, #4f46e5, #7c3aed); padding: 20px; text-align: center;">
            <h1 style="color: #ffffff; margin: 0; font-size: 24px;">💻 CodeJudge</h1>
            <p style="color: #e0e7ff; margin: 5px 0 0; font-size: 14px;">
              Online Coding Platform
            </p>
          </div>

          <!-- Body -->
          <div style="padding: 30px; text-align: center;">
            
            <h2 style="color: #111827; margin-bottom: 10px;">
              🔐 Verify Your Identity
            </h2>

            <p style="color: #6b7280; font-size: 15px;">
              Use the OTP below to continue securely.
            </p>

            <!-- OTP Box -->
            <div style="margin: 25px 0;">
              <span style="
                display: inline-block;
                background: #4f46e5;
                color: #ffffff;
                padding: 16px 28px;
                font-size: 26px;
                letter-spacing: 6px;
                border-radius: 10px;
                font-weight: bold;
              ">
                ${otp}
              </span>
            </div>

            <!-- Button -->
            <a href="#" style="
              display: inline-block;
              margin-top: 10px;
              padding: 12px 25px;
              background: #7c3aed;
              color: #ffffff;
              text-decoration: none;
              border-radius: 8px;
              font-size: 14px;
              font-weight: 500;
            ">
              Verify Now
            </a>

            <p style="margin-top: 20px; color: #9ca3af; font-size: 13px;">
              This OTP expires in 5 minutes. Do not share it.
            </p>
          </div>

          <!-- Footer -->
          <div style="background: #f9fafb; padding: 15px; text-align: center;">
            <p style="font-size: 12px; color: #9ca3af; margin: 0;">
              © 2026 CodeJudge. All rights reserved.
            </p>
          </div>

        </div>
      </div>
    `,
  });
};
