const { SMS_TYPE } = require("../lib/constants");
const Otp = require("../models/Otp");
const { sendSMS } = require("../services/sms");

const sendOTP = async (phone) => {
  try {
    const expMinutes = 5;
    const type = SMS_TYPE.OTP;
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expireIn = new Date(
      Date.now() + expMinutes * 60 * 1000
    ).toISOString(); // 5 minutes

    const smsResponse = await sendSMS(phone, otp, type);

    if (!smsResponse.success) {
      return { error: true, message: "Failed to send SMS" };
    }

    await Otp.deleteMany({ phone });

    const data = { phone, otp, expireIn };
    const createdData = await Otp.create(data);
    if (!createdData) {
      return { error: true, message: "Data creation failed" };
    }
    console.log('otp ', otp)
    return { error: false, message: "Otp sent successfully" };
  } catch (error) {
    return { error: true, message: error.message || "Otp creation failed" };
  }
};

const validateOTP = async (phone, otp) => {
  try {
    const savedOtp = await Otp.findOne({ phone });

    if (!savedOtp) {
      return { error: true, message: "Phone number doesn't exist. try again" };
    }

    const currentTime = Date.now();
    const expiryTime = new Date(savedOtp.expireIn).getTime();

    if (currentTime > expiryTime) {
      return { error: true, message: "Otp has expired" };
    }

    if (savedOtp.otp !== otp) {
      return { error: true, message: "Invalid Otp" };
    }

    return { error: false, message: "Otp validated" };
  } catch (error) {
    return { error: true, message: error.message || "OTP validation failed" };
  }
};

const validateEmailOTP = async (phone, email, otp) => {
  try {
    const savedOtp = await Otp.findOne({ phone, email });

    if (!savedOtp) {
      return { error: true, message: "Phone number doesn't exist. try again" };
    }

    const currentTime = Date.now();
    const expiryTime = new Date(savedOtp.expireIn).getTime();

    if (currentTime > expiryTime) {
      return { error: true, message: "Otp has expired" };
    }

    if (savedOtp.otp !== otp) {
      return { error: true, message: "Invalid Otp" };
    }

    return { error: false, message: "Otp validated" };
  } catch (error) {
    return { error: true, message: error.message || "OTP validation failed" };
  }
};

module.exports = { sendOTP, validateOTP, validateEmailOTP };
