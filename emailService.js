const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });
const nodemailer = require('nodemailer');

const emailUser = process.env.EMAIL_USER;
const emailPass = process.env.EMAIL_PASS;
const emailHost = process.env.EMAIL_HOST || 'smtp.gmail.com';
const emailPort = process.env.EMAIL_PORT ? Number(process.env.EMAIL_PORT) : 587;
const emailSecure = process.env.EMAIL_SECURE
  ? process.env.EMAIL_SECURE.toLowerCase() === 'true'
  : emailPort === 465;

if (!emailUser || !emailPass) {
  console.error('Email service is not configured. Please set EMAIL_USER and EMAIL_PASS in your .env file.');
}

const transporter = nodemailer.createTransport({
  host: emailHost,
  port: emailPort,
  secure: emailSecure,
  auth: {
    user: emailUser,
    pass: emailPass
  },
  tls: {
    rejectUnauthorized: false
  }
});

const ensureEmailConfig = () => {
  if (!emailUser || !emailPass) {
    throw new Error('Email service is not configured. Please set EMAIL_USER and EMAIL_PASS in your .env file.');
  }
};

transporter.verify((error, success) => {
  if (error) {
    console.error('Email transporter verification failed:', error);
  } else {
    console.log('Email transporter is ready to send messages');
  }
});

// Generate OTP
const generateOTP = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

// Send verification email with OTP
const sendVerificationEmail = async (email, otp) => {
  const htmlContent = `<div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
    <h2 style="color: #4F46E5;">Welcome to Smart Medical System</h2>
    <p>Please verify your email address using the OTP below:</p>
    <div style="background-color: #f8f9fa; padding: 20px; border-radius: 8px; text-align: center; margin: 20px 0;">
      <h1 style="color: #4F46E5; font-size: 32px; margin: 0; letter-spacing: 5px;">${otp}</h1>
    </div>
    <p><strong>Important:</strong> This OTP will expire in 10 minutes.</p>
    <p>If you didn\'t request this verification, please ignore this email.</p>
    <hr style="margin: 30px 0; border: none; border-top: 1px solid #eee;">
    <p style="color: #666; font-size: 12px;">This is an automated message from Smart Medical System. Please do not reply to this email.</p>
  </div>`;

  ensureEmailConfig();

  const mailOptions = {
    from: emailUser,
    to: email,
    subject: 'Email Verification - Smart Medical System',
    html: htmlContent
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log('Verification email sent to:', email);
    return true;
  } catch (error) {
    console.error('Error sending email:', error);
    throw new Error('Failed to send verification email');
  }
};

// Send password reset email (supports both token-based and custom content)
const sendPasswordResetEmail = async (email, resetToken = null, customSubject = null, customHtml = null) => {
  let htmlContent;
  let subject;

  if (customSubject && customHtml) {
    // Use custom content for OTP-based reset
    subject = customSubject;
    htmlContent = customHtml;
  } else {
    // Fallback to token-based reset (for backward compatibility)
    const resetUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/reset-password?token=${resetToken}`;
    subject = 'Password Reset - Smart Medical System';

    htmlContent = `<div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #4F46E5;">Password Reset Request</h2>
      <p>You requested a password reset for your Smart Medical System account.</p>
      <p>Click the button below to reset your password:</p>
      <div style="text-align: center; margin: 30px 0;">
        <a href="${resetUrl}" style="background-color: #4F46E5; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">Reset Password</a>
      </div>
      <p>If the button doesn\'t work, copy and paste this URL into your browser:</p>
      <p style="word-break: break-all; color: #666;">${resetUrl}</p>
      <p><strong>Important:</strong> This link will expire in 1 hour.</p>
      <p>If you didn\'t request this reset, please ignore this email.</p>
      <hr style="margin: 30px 0; border: none; border-top: 1px solid #eee;">
      <p style="color: #666; font-size: 12px;">This is an automated message from Smart Medical System. Please do not reply to this email.</p>
    </div>`;
  }

  ensureEmailConfig();

  const mailOptions = {
    from: emailUser,
    to: email,
    subject: subject,
    html: htmlContent
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log('Password reset email sent to:', email);
    return true;
  } catch (error) {
    console.error('Error sending password reset email:', error);
    throw new Error('Failed to send password reset email');
  }
};

// Send medicine reminder email
const sendMedicineReminderEmail = async (email, patientName, medicineName, dosage) => {
  ensureEmailConfig();

  const htmlContent = `<div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
    <h2 style="color: #4F46E5;">💊 Medicine Reminder</h2>
    <p>Hi ${patientName},</p>
    <p style="font-size: 18px; font-weight: bold; color: #4F46E5;">It's your medicine time!</p>
    <p style="font-size: 16px;">Please take your <strong>${medicineName}</strong> now.</p>

    <div style="background-color: #f0f4ff; padding: 20px; border-left: 4px solid #4F46E5; border-radius: 8px; margin: 20px 0;">
      <h3 style="color: #4F46E5; margin-top: 0;">Medicine Details</h3>
      <p style="margin: 10px 0;"><strong>Medicine:</strong> ${medicineName}</p>
      <p style="margin: 10px 0;"><strong>Dosage:</strong> ${dosage || 'As prescribed'}</p>
    </div>

    <div style="background-color: #fef3c7; padding: 15px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #f59e0b;">
      <p style="margin: 0;"><strong>⚠️ Important:</strong> Take the medicine with water as prescribed by your doctor. If you have any side effects or concerns, contact your healthcare provider immediately.</p>
    </div>

    <p>Take care and stay healthy!</p>
    
    <hr style="margin: 30px 0; border: none; border-top: 1px solid #eee;">
    <p style="color: #666; font-size: 12px;">This is an automated reminder from Smart Medical System. Please do not reply to this email.</p>
    <p style="color: #666; font-size: 12px;">If you no longer wish to receive these reminders, please update your reminder preferences in your account.</p>
  </div>`;

  const mailOptions = {
    from: emailUser,
    to: email,
    subject: `💊 It's your medicine time: ${medicineName}`,
    html: htmlContent
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log('Medicine reminder email sent to:', email);
    return true;
  } catch (error) {
    console.error('Error sending medicine reminder email:', error);
    throw new Error('Failed to send medicine reminder email');
  }
};

// Send appointment reminder email
const sendAppointmentReminderEmail = async (
  email,
  patientName,
  doctorName,
  appointmentDate,
  appointmentNotes = '',
  doctorSpecialization = '',
  appointmentId = null,
  appointmentStatus = null
) => {
  ensureEmailConfig();

  const appointmentDt = new Date(appointmentDate);
  const formattedDate = appointmentDt.toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });

  const isToday = (() => {
    const now = new Date();
    return (
      appointmentDt.getFullYear() === now.getFullYear() &&
      appointmentDt.getMonth() === now.getMonth() &&
      appointmentDt.getDate() === now.getDate()
    );
  })();

  const introLine = isToday
    ? `Today your appointment is fixed with <strong>Dr. ${doctorName}</strong>.`
    : `Your appointment is fixed with <strong>Dr. ${doctorName}</strong>.`;

  const htmlContent = `<div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
    <h2 style="color: #4F46E5;">📅 Appointment Reminder</h2>
    <p>Hi ${patientName},</p>
    <p style="font-size: 18px; font-weight: bold; color: #4F46E5;">${introLine}</p>
    <p style="font-size: 16px;">Your appointment details are below.</p>

    <div style="background-color: #f0f4ff; padding: 20px; border-left: 4px solid #4F46E5; border-radius: 8px; margin: 20px 0;">
      <h3 style="color: #4F46E5; margin-top: 0;">Appointment Details</h3>
      ${appointmentId ? `<p style="margin: 10px 0;"><strong>Appointment ID:</strong> ${appointmentId}</p>` : ''}
      <p style="margin: 10px 0;"><strong>Doctor:</strong> Dr. ${doctorName}</p>
      <p style="margin: 10px 0;"><strong>Specialization:</strong> ${doctorSpecialization || 'General Medicine'}</p>
      <p style="margin: 10px 0;"><strong>Date & Time:</strong> ${formattedDate}</p>
      ${appointmentStatus ? `<p style="margin: 10px 0;"><strong>Status:</strong> ${appointmentStatus}</p>` : ''}
      <p style="margin: 10px 0;"><strong>Notes:</strong> ${appointmentNotes || 'No additional notes'}</p>
    </div>

    <div style="background-color: #fef3c7; padding: 15px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #f59e0b;">
      <p style="margin: 0;"><strong>⚠️ Important:</strong> Please be ready for your appointment and arrive a few minutes early. If you need to reschedule or cancel, contact your clinic or doctor right away.</p>
    </div>

    <p>Wishing you good health and a smooth visit.</p>
    
    <hr style="margin: 30px 0; border: none; border-top: 1px solid #eee;">
    <p style="color: #666; font-size: 12px;">This is an automated message from Smart Medical System. Please do not reply to this email.</p>
  </div>`;

  const mailOptions = {
    from: emailUser,
    to: email,
    subject: `📅 Appointment Reminder: Dr. ${doctorName} at ${formattedDate}`,
    html: htmlContent
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log('Appointment reminder email sent to:', email);
    return true;
  } catch (error) {
    console.error('Error sending appointment reminder email:', error);
    throw new Error('Failed to send appointment reminder email');
  }
};

module.exports = {
  sendVerificationEmail,
  sendPasswordResetEmail,
  sendMedicineReminderEmail,
  sendAppointmentReminderEmail,
  generateOTP
};
