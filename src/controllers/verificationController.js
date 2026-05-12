const User = require('../models/User');
const client = require('../config/twilio');

const generateOTP = require('../utils/generateOTP');
const generateToken = require('../utils/generateToken');

// SEND OTP
const sendOTP = async (req, res) => {
    try {

        const { phone } = req.body;

        if (!phone) {
            return res.status(400).json({
                success: false,
                message: 'Phone number is required'
            });
        }

        let user = await User.findOne({ phone });

        if (!user) {
            user = await User.create({ phone });
        }

        const otp = generateOTP();

        user.otp = otp;

        // 2 Minutes Expiry
        user.otpExpiry = Date.now() + 2 * 60 * 1000;

        await user.save();

        // SEND SMS
        await client.messages.create({
            body: `Your OTP code is ${otp}`,
            from: process.env.TWILIO_PHONE_NUMBER,
            to: phone
        });

        return res.status(200).json({
            success: true,
            message: 'OTP sent successfully'
        });

    } catch (error) {

        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// VERIFY OTP
const verifyOTP = async (req, res) => {

    try {

        const { phone, otp } = req.body;

        if (!phone || !otp) {

            return res.status(400).json({
                success: false,
                message: 'Phone and OTP are required'
            });
        }

        const user = await User.findOne({ phone });

        if (!user) {

            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        // OTP CHECK
        if (user.otp !== otp) {

            return res.status(400).json({
                success: false,
                message: 'Invalid OTP'
            });
        }

        // EXPIRY CHECK
        if (user.otpExpiry < Date.now()) {

            return res.status(400).json({
                success: false,
                message: 'OTP expired'
            });
        }

        // VERIFIED
        user.isVerified = true;

        user.otp = null;
        user.otpExpiry = null;

        await user.save();

        // JWT TOKEN
        const token = generateToken(user._id);

        return res.status(200).json({
            success: true,
            message: 'Phone verified successfully',
            token,
            user: {
                id: user._id,
                phone: user.phone,
                isVerified: user.isVerified
            }
        });

    } catch (error) {

        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = {
    sendOTP,
    verifyOTP
};