import express from 'express';
import { login, register, verifyOtp } from '../controllers/auth.controller.js';

const router= express.Router();

// @route   POST /api/auth/register

router.post("/register", register);
router.post("/login", login);
router.post("/verify-otp", verifyOtp);

export default router;