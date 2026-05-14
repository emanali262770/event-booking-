import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

export const sendEmail = async (email, otp, action) => {
    const subject = `Your OTP for ${action}`;
    const message = `Your OTP for ${action} is: ${otp}`;
    const mailOptions = {
        from: process.env.EMAIL_USER,
        to: email,
        subject,
        text: message,
        html: `
            <div style="font-family: Arial, Helvetica, sans-serif; color: #333; line-height: 1.5; max-width: 600px; margin: 0 auto; padding: 24px; background-color: #f7f9fb;">
                <div style="background: #ffffff; border-radius: 12px; box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08); padding: 32px;">
                    <h1 style="margin: 0 0 16px; font-size: 24px; color: #111;">One-Time Password</h1>
                    <p style="margin: 0 0 24px; font-size: 16px; color: #555;">
                        Use the verification code below to complete your <strong>${action}</strong> request.
                    </p>
                    <div style="display: inline-block; padding: 20px 28px; margin-bottom: 24px; background: #eef4ff; border-radius: 12px; border: 1px solid #d5e1ff;">
                        <span style="font-size: 28px; letter-spacing: 4px; color: #1d4ed8; font-weight: 700;">${otp}</span>
                    </div>
                    <p style="margin: 0 0 12px; font-size: 15px; color: #666;">
                        This code is valid for the next 10 minutes. If you did not request this, please ignore this email or contact support.
                    </p>
                    <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 24px 0;" />
                    <p style="margin: 0; font-size: 14px; color: #999;">Thank you,<br/>The Event Booking Team</p>
                </div>
            </div>
        `
    };
    try {
        await transporter.sendMail(mailOptions);
        console.log(`OTP email sent to ${email} for ${action}`);
    } catch (error) {
        console.error(`Error sending OTP email to ${email} for ${action}:`, error);
    }
}