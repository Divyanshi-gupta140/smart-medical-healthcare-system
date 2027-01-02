// Quick Test Script for Nodemailer Setup
// Run this to verify your email configuration works

require('dotenv').config({ path: require('path').join(__dirname, '.env') });
const nodemailer = require('nodemailer');

async function testEmailSetup(recipientEmail) {
  console.log('🔍 Testing nodemailer setup...\n');

  // Get recipient email from argument or default to sender
  // targetEmail = requested email for the OTP authorization
  const targetEmail = recipientEmail || process.env.EMAIL_USER;

  if (!targetEmail) {
    console.log('❌ Error: No recipient email provided');
    console.log('Usage: node test-email.js recipient@example.com');
    process.exit(1);
  }

  // Validate email format
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(targetEmail)) {
    console.log('❌ Error: Invalid email format for recipient:', targetEmail);
    process.exit(1);
  }

  // Check environment variables
  console.log('📋 Checking environment variables:');
  console.log('EMAIL_USER:', process.env.EMAIL_USER ? '✅ Set' : '❌ Not set');
  console.log('EMAIL_PASS:', process.env.EMAIL_PASS ? '✅ Set' : '❌ Not set');
  console.log('📧 Recipient:', targetEmail);

  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    console.log('\n❌ Error: EMAIL_USER and EMAIL_PASS must be set in .env file');
    console.log('Example:');
    console.log('EMAIL_USER=your-email@gmail.com');
    console.log('EMAIL_PASS=your-gmail-app-password');
    return;
  }

  // Step 1: Create transporter
  console.log('\n📤 Step 1: Creating transporter...');
  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS
    }
  });

  // Step 2: Verify transporter
  console.log('🔗 Step 2: Verifying transporter connection...');
  try {
    await transporter.verify();
    console.log('✅ Transporter verified successfully!');
  } catch (error) {
    console.log('❌ Transporter verification failed:', error.message);
    console.log('\n💡 Troubleshooting tips:');
    console.log('• For Gmail: Make sure you\'re using an app password, not your regular password');
    console.log('• Enable 2FA on your Google account first');
    console.log('• Generate app password at: https://myaccount.google.com/apppasswords');
    return;
  }

  // Step 3: Compose and send test message
  console.log('\n📝 Step 3: Composing and sending test email...');
  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: targetEmail, // Send to specified recipient
    subject: 'Send OTP from Smart Medical System',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <h2 style="color: #060606;">
       <strong>Dear User,</strong></h2>

     <p>Your One-Time Password (OTP) for accessing the Smart Medical System is 143583.
This OTP is valid for the next 10 minutes. Please enter it on the login page to proceed.
If you did not request this OTP, please ignore this message.
</p>
<br>
<p style="color: #060606;">Thank You,</p>
<br>Smart Medical System Team</p>

        <hr>
        ${new Date().toLocaleString()}</p>
        <p style="color: #666; font-size: 12px;">Smart Medical System </p>
      </div>
    `
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log('✅ Test email sent successfully!');
    console.log('📧 Message ID:', info.messageId);
    console.log('📬 Sent to:', targetEmail);

    if (info.accepted && info.accepted.length > 0) {
      console.log('✅ Email accepted by server');
    }

    console.log('\n🎉 All tests passed! Your nodemailer setup is working correctly.');
    console.log('📋 Next steps:');
    console.log('1. Check your email inbox for the test message');
    console.log('2. Run your server: npm start');
    console.log('3. Test the medicine reminder system');

  } catch (error) {
    console.log('❌ Failed to send test email:', error.message);
    console.log('\n💡 Common issues:');
    console.log('• Wrong app password (Gmail requires app passwords with 2FA)');
    console.log('• Firewall blocking SMTP port 587');
    console.log('• Incorrect email credentials');
    console.log('• Gmail security settings blocking less secure apps');
  }
}

// Run the test
// Get recipient email from command line argument: node test-email.js recipient@example.com
const recipientEmail = process.argv[2]; // Get second argument (first is 'node', second is script name)
testEmailSetup(recipientEmail).catch(console.error);
