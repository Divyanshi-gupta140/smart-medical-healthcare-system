// Basic Nodemailer Example - Step by Step
// This demonstrates the three main steps: Create transporter, compose message, send email

const nodemailer = require('nodemailer');

// Step 1: Create a transporter - Configure your SMTP server or another supported transport method
const createTransporter = () => {
  // For Gmail (requires app password if 2FA is enabled)
  const transporter = nodemailer.createTransport({
    service: 'gmail', // or use 'smtp.gmail.com' for custom config
    auth: {
      user: process.env.EMAIL_USER || 'your-email@gmail.com',
      pass: process.env.EMAIL_PASS || 'your-app-password'
    }
  });

  // Alternative: Custom SMTP configuration
  // const transporter = nodemailer.createTransporter({
  //   host: 'smtp.gmail.com',
  //   port: 587,
  //   secure: false, // true for 465, false for other ports
  //   auth: {
  //     user: 'your-email@gmail.com',
  //     pass: 'your-app-password'
  //   }
  // });

  return transporter;
};

// Step 2: Compose your message - Define the sender, recipient(s), subject, and content
const composeMessage = (to, subject, htmlContent) => {
  const mailOptions = {
    from: process.env.EMAIL_USER || 'your-email@gmail.com', // sender address
    to: to, // list of receivers (comma separated: 'email1@example.com, email2@example.com')
    subject: subject, // Subject line
    html: htmlContent // html body
  };

  return mailOptions;
};

// Step 3: Send the email - Call transporter.sendMail() with your message options
const sendEmail = async (transporter, mailOptions) => {
  try {
    const info = await transporter.sendMail(mailOptions);
    console.log('Email sent successfully!');
    console.log('Message ID:', info.messageId);
    console.log('Preview URL:', nodemailer.getTestMessageUrl(info));
    return { success: true, info };
  } catch (error) {
    console.error('Error sending email:', error);
    return { success: false, error };
  }
};

// Example usage function
const sendTestEmail = async () => {
  try {
    // Step 1: Create transporter
    const transporter = createTransporter();

    // Verify transporter configuration
    await transporter.verify();
    console.log('✓ Transporter is ready to send emails');

    // Step 2: Compose message
    const htmlContent = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #4F46E5;">Test Email from Smart Medical System</h2>
        <p>This is a test email to verify your nodemailer setup.</p>
        <p><strong>Steps completed:</strong></p>
        <ul>
          <li>✅ Created transporter</li>
          <li>✅ Composed message</li>
          <li>✅ Sent email successfully</li>
        </ul>
        <p>If you received this email, your nodemailer configuration is working correctly!</p>
        <hr style="margin: 30px 0;">
        <p style="color: #666; font-size: 12px;">This is a test message from Smart Medical System.</p>
      </div>
    `;

    const mailOptions = composeMessage(
      'recipient@example.com', // Replace with actual recipient
      'Test Email - Nodemailer Setup Verification',
      htmlContent
    );

    // Step 3: Send email
    const result = await sendEmail(transporter, mailOptions);

    if (result.success) {
      console.log('✅ Test email sent successfully!');
    } else {
      console.error('❌ Failed to send test email:', result.error.message);
    }

  } catch (error) {
    console.error('❌ Error in sendTestEmail:', error);
  }
};

// Export functions for use in other files
module.exports = {
  createTransporter,
  composeMessage,
  sendEmail,
  sendTestEmail
};

// If running this file directly, send a test email
if (require.main === module) {
  require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
  sendTestEmail();
}
