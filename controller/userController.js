const User = require("../model/User");
const bcrypt = require("bcryptjs");
const sendMail = require("../utils/sendMail");

const generateOTP = () =>
  Math.floor(100000 + Math.random() * 900000).toString();

// Register
exports.register = async (req, res) => {
  const { name, email, password } = req.body;

  const hashed = await bcrypt.hash(password, 10);
  const otp = generateOTP();

  const user = await User.create({
    name,
    email,
    password: hashed,
    otp,
    otpExpiry: Date.now() + 5 * 60 * 1000
  });

  await sendMail(email, otp);

  res.json({ message: "Registered. OTP sent to email." });
};

// Verify OTP
exports.verifyOTP = async (req, res) => {
  const { email, otp } = req.body;

  const user = await User.findOne({ email });

  if (!user) return res.status(404).json({ message: "User not found" });

  if (user.otp !== otp)
    return res.status(400).json({ message: "Invalid OTP" });

  if (user.otpExpiry < Date.now())
    return res.status(400).json({ message: "OTP expired" });

  user.isVerified = true;
  user.otp = null;
  await user.save();

  res.json({ message: "Account verified" });
};

// Login
exports.login = async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email });

  if (!user) return res.status(404).json({ message: "User not found" });

  if (!user.isVerified)
    return res.status(401).json({ message: "Verify OTP first" });

  const match = await bcrypt.compare(password, user.password);

  if (!match) return res.status(400).json({ message: "Wrong password" });

  res.json({ message: "Login successful" });
};

// Resend OTP
exports.resendOTP = async (req, res) => {
  const { email } = req.body;

  const user = await User.findOne({ email });

  const otp = generateOTP();

  user.otp = otp;
  user.otpExpiry = Date.now() + 5 * 60 * 1000;

  await user.save();
  await sendMail(email, otp);

  res.json({ message: "OTP resent" });
};