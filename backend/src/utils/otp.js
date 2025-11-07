const otpGenerator = require('otp-generator');

function generateOTP() {
  return otpGenerator.generate(6, {
    upperCaseAlphabets: false,
    lowerCaseAlphabets: false,
    specialChars: false,
    digits: true
  });
}

function getOTPExpiryTime(minutes = 10) {
  return new Date(Date.now() + minutes * 60 * 1000);
}

module.exports = { generateOTP, getOTPExpiryTime };
