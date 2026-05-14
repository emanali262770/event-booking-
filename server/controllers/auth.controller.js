import Otp from "../models/otp.model.js";
import User from "../models/users.model.js";
import { sendEmail } from "../utils/sendEmail.js";

// generate JWT token
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
const generateToken = (id, role) => {
    return jwt.sign({ id, role }, process.env.JWT_SECRET, { expiresIn: "7d" });
};


export const register = async (req, res) => {

    const { name, email, password } = req.body;
    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
        return res.status(400).json({ message: "User already exists" });
    }


    try {
        // Hash password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);
        // Create new user
        const newUser = await User.create({ name, email, password: hashedPassword, role: "user", isVerified: false });


        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        await Otp.create({ email, otp, action: "account-verification" });
        await sendEmail(email, otp, "account verification");

        res.status(201).json({ message: "User registered successfully", user: { _id: newUser._id, name: newUser.name, email: newUser.email, role: newUser.role } });

    } catch (error) {
        console.error("Error hashing password:", error);
        res.status(500).json({ message: "Server error" });
    }

};


export const login = async (req, res) => {
    // Implement login logic here

    const { email, password } = req.body;

    try {
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(400).json({ message: "Invalid credentials" });
        }
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ message: "Invalid credentials" });
        }
        if (!user.isVerified && user.role === "user") {
            const otp = Math.floor(100000 + Math.random() * 900000).toString();
            await Otp.deleteMany({ email, action: "account-verification" });
            await Otp.create({ email, otp, action: "account-verification" });
            await sendEmail(email, otp, "account verification");
            return res.status(400).json({ message: "Account not verified. OTP sent to email." });
        }

        res.status(200).json({ message: "Login successful", _id: user._id, name: user.name, email: user.email, role: user.role, token: generateToken(user._id, user.role) });
    } catch (error) {
        console.error("Error during login:", error);
        res.status(500).json({ message: "Server error" });
    }
};


export const verifyOtp = async (req, res) => {
    const { email, otp } = req.body;
    try {
        const otpRecord = await Otp.findOne({ email, otp, action: "account-verification" });
        if (!otpRecord) {
            return res.status(400).json({ message: "Invalid OTP" });
        }
      const user=  await User.findOneAndUpdate({ email }, { isVerified: true });
        await Otp.deleteMany({ email, action: "account-verification" });
        res.status(200).json({ message: "Account verified successfully" ,user:{ _id: user._id, name: user.name, email: user.email, role: user.role, token: generateToken(user._id, user.role) }});
    } catch (error) {
        console.error("Error verifying OTP:", error);
        res.status(500).json({ message: "Server error" });
    }
};