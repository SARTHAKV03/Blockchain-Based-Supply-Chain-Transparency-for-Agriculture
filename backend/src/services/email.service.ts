import nodemailer, { Transporter } from 'nodemailer';
import { NotificationType } from '@prisma/client';
import logger from '../utils/logger';

interface EmailOptions {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

interface EmailContext {
  userName?: string;
  orderNumber?: string;
  productName?: string;
  inspectionResult?: string;
  amount?: string;
  trackingNumber?: string;
  link?: string;
  [key: string]: any;
}

let transporter: Transporter | null = null;

/**
 * Initialize email transporter
 */
const initializeTransporter = (): Transporter => {
  if (transporter) {
    return transporter;
  }

  const config = {
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.SMTP_PORT || '587'),
    secure: process.env.SMTP_SECURE === 'true', // true for 465, false for other ports
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASSWORD,
    },
  };

  // Validate configuration
  if (!config.auth.user || !config.auth.pass) {
    logger.warn('Email service not configured. Set SMTP_USER and SMTP_PASSWORD in .env');
    return null as any;
  }

  transporter = nodemailer.createTransport(config);

  logger.info('Email transporter initialized');
  return transporter;
};

/**
 * Send email
 */
export const sendEmail = async (options: EmailOptions): Promise<boolean> => {
  try {
    const emailTransporter = initializeTransporter();

    if (!emailTransporter) {
      logger.warn('Email not sent: Transporter not configured');
      return false;
    }

    const from = process.env.EMAIL_FROM || '"AgriChain" <noreply@agrichain.com>';

    await emailTransporter.sendMail({
      from,
      to: options.to,
      subject: options.subject,
      html: options.html,
      text: options.text,
    });

    logger.info(`Email sent to ${options.to}: ${options.subject}`);
    return true;
  } catch (error) {
    logger.error('Failed to send email:', error);
    return false;
  }
};

/**
 * Generate HTML email template wrapper
 */
const generateEmailTemplate = (title: string, content: string): string => {
  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title}</title>
  <style>
    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; background-color: #f4f4f4; margin: 0; padding: 0; }
    .container { max-width: 600px; margin: 20px auto; background: white; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 4px rgba(0,0,0,0.1); }
    .header { background: #22c55e; color: white; padding: 30px 20px; text-align: center; }
    .header h1 { margin: 0; font-size: 24px; }
    .content { padding: 30px 20px; }
    .content h2 { color: #22c55e; margin-top: 0; }
    .button { display: inline-block; padding: 12px 24px; background: #22c55e; color: white; text-decoration: none; border-radius: 4px; margin: 20px 0; }
    .button:hover { background: #16a34a; }
    .footer { background: #f8f8f8; padding: 20px; text-align: center; font-size: 12px; color: #666; }
    .info-box { background: #f0fdf4; border-left: 4px solid #22c55e; padding: 15px; margin: 20px 0; }
    .alert-box { background: #fef2f2; border-left: 4px solid #ef4444; padding: 15px; margin: 20px 0; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>🌾 AgriChain</h1>
    </div>
    <div class="content">
      ${content}
    </div>
    <div class="footer">
      <p>&copy; ${new Date().getFullYear()} AgriChain. All rights reserved.</p>
      <p>This is an automated message. Please do not reply to this email.</p>
    </div>
  </div>
</body>
</html>
  `;
};

/**
 * Order Created Email
 */
export const sendOrderCreatedEmail = async (
  to: string,
  context: EmailContext
): Promise<boolean> => {
  const content = `
    <h2>Order Confirmation</h2>
    <p>Hi ${context.userName || 'Customer'},</p>
    <p>Thank you for your order! Your order has been successfully placed.</p>
    <div class="info-box">
      <strong>Order Number:</strong> ${context.orderNumber}<br>
      <strong>Total Amount:</strong> ${context.amount}
    </div>
    <p>We'll send you another email when your order is confirmed by the seller.</p>
    ${context.link ? `<a href="${context.link}" class="button">View Order Details</a>` : ''}
    <p>Thank you for choosing AgriChain!</p>
  `;

  return sendEmail({
    to,
    subject: `Order Confirmation - ${context.orderNumber}`,
    html: generateEmailTemplate('Order Confirmation', content),
  });
};

/**
 * Order Confirmed Email
 */
export const sendOrderConfirmedEmail = async (
  to: string,
  context: EmailContext
): Promise<boolean> => {
  const content = `
    <h2>Order Confirmed</h2>
    <p>Hi ${context.userName || 'Customer'},</p>
    <p>Great news! Your order has been confirmed by the seller and is being prepared for shipment.</p>
    <div class="info-box">
      <strong>Order Number:</strong> ${context.orderNumber}<br>
      <strong>Status:</strong> Confirmed
    </div>
    <p>You'll receive another notification when your order ships.</p>
    ${context.link ? `<a href="${context.link}" class="button">Track Order</a>` : ''}
  `;

  return sendEmail({
    to,
    subject: `Order Confirmed - ${context.orderNumber}`,
    html: generateEmailTemplate('Order Confirmed', content),
  });
};

/**
 * Order Shipped Email
 */
export const sendOrderShippedEmail = async (
  to: string,
  context: EmailContext
): Promise<boolean> => {
  const content = `
    <h2>Order Shipped</h2>
    <p>Hi ${context.userName || 'Customer'},</p>
    <p>Your order is on its way! 📦</p>
    <div class="info-box">
      <strong>Order Number:</strong> ${context.orderNumber}<br>
      <strong>Tracking Number:</strong> ${context.trackingNumber || 'Not available'}
    </div>
    <p>You can track your shipment using the tracking number above.</p>
    ${context.link ? `<a href="${context.link}" class="button">Track Shipment</a>` : ''}
  `;

  return sendEmail({
    to,
    subject: `Order Shipped - ${context.orderNumber}`,
    html: generateEmailTemplate('Order Shipped', content),
  });
};

/**
 * Order Delivered Email
 */
export const sendOrderDeliveredEmail = async (
  to: string,
  context: EmailContext
): Promise<boolean> => {
  const content = `
    <h2>Order Delivered</h2>
    <p>Hi ${context.userName || 'Customer'},</p>
    <p>Your order has been successfully delivered! 🎉</p>
    <div class="info-box">
      <strong>Order Number:</strong> ${context.orderNumber}<br>
      <strong>Delivered On:</strong> ${new Date().toLocaleDateString()}
    </div>
    <p>We hope you enjoy your purchase! Please let us know if you have any feedback.</p>
    ${context.link ? `<a href="${context.link}" class="button">Leave a Review</a>` : ''}
  `;

  return sendEmail({
    to,
    subject: `Order Delivered - ${context.orderNumber}`,
    html: generateEmailTemplate('Order Delivered', content),
  });
};

/**
 * Inspection Completed Email
 */
export const sendInspectionCompletedEmail = async (
  to: string,
  context: EmailContext
): Promise<boolean> => {
  const content = `
    <h2>Quality Inspection Completed</h2>
    <p>Hi ${context.userName || 'Producer'},</p>
    <p>The quality inspection for your product has been completed.</p>
    <div class="info-box">
      <strong>Product:</strong> ${context.productName}<br>
      <strong>Grade:</strong> ${context.inspectionResult || 'Not specified'}<br>
      <strong>Inspector Score:</strong> ${context.inspectorScore || 'N/A'}<br>
      ${context.farmerScore ? `<strong>Your Score:</strong> ${context.farmerScore}<br>` : ''}
      ${context.finalScore ? `<strong>Final Score (70-30):</strong> ${context.finalScore}` : ''}
    </div>
    <p>You can now view the detailed inspection report and add your own evaluation.</p>
    ${context.link ? `<a href="${context.link}" class="button">View Inspection Report</a>` : ''}
  `;

  return sendEmail({
    to,
    subject: `Quality Inspection Completed - ${context.productName}`,
    html: generateEmailTemplate('Inspection Completed', content),
  });
};

/**
 * Inspection Failed Email
 */
export const sendInspectionFailedEmail = async (
  to: string,
  context: EmailContext
): Promise<boolean> => {
  const content = `
    <h2>Quality Inspection Failed</h2>
    <p>Hi ${context.userName || 'Producer'},</p>
    <p>Unfortunately, your product did not pass the quality inspection.</p>
    <div class="alert-box">
      <strong>Product:</strong> ${context.productName}<br>
      <strong>Reason:</strong> ${context.reason || 'Quality standards not met'}
    </div>
    <p>Please review the inspection report for details on the issues found.</p>
    ${context.link ? `<a href="${context.link}" class="button">View Report</a>` : ''}
  `;

  return sendEmail({
    to,
    subject: `Quality Inspection Failed - ${context.productName}`,
    html: generateEmailTemplate('Inspection Failed', content),
  });
};

/**
 * Payment Received Email
 */
export const sendPaymentReceivedEmail = async (
  to: string,
  context: EmailContext
): Promise<boolean> => {
  const content = `
    <h2>Payment Received</h2>
    <p>Hi ${context.userName || 'User'},</p>
    <p>We've received your payment successfully! 💰</p>
    <div class="info-box">
      <strong>Order Number:</strong> ${context.orderNumber}<br>
      <strong>Amount Paid:</strong> ${context.amount}<br>
      <strong>Payment Method:</strong> ${context.paymentMethod || 'Not specified'}
    </div>
    <p>Your order will be processed shortly.</p>
    ${context.link ? `<a href="${context.link}" class="button">View Receipt</a>` : ''}
  `;

  return sendEmail({
    to,
    subject: `Payment Received - ${context.orderNumber}`,
    html: generateEmailTemplate('Payment Received', content),
  });
};

/**
 * Batch Created Email
 */
export const sendBatchCreatedEmail = async (
  to: string,
  context: EmailContext
): Promise<boolean> => {
  const content = `
    <h2>Batch Created</h2>
    <p>Hi ${context.userName || 'Producer'},</p>
    <p>A new batch has been successfully created.</p>
    <div class="info-box">
      <strong>Batch Name:</strong> ${context.batchName}<br>
      <strong>Batch Code:</strong> ${context.batchCode}<br>
      <strong>Products:</strong> ${context.productCount || '0'}
    </div>
    ${context.link ? `<a href="${context.link}" class="button">View Batch Details</a>` : ''}
  `;

  return sendEmail({
    to,
    subject: `Batch Created - ${context.batchName}`,
    html: generateEmailTemplate('Batch Created', content),
  });
};

/**
 * Harvest Ready Email
 */
export const sendHarvestReadyEmail = async (
  to: string,
  context: EmailContext
): Promise<boolean> => {
  const content = `
    <h2>Harvest Ready</h2>
    <p>Hi ${context.userName || 'Producer'},</p>
    <p>Your harvest is ready for processing! 🌾</p>
    <div class="info-box">
      <strong>Crop Type:</strong> ${context.cropType}<br>
      <strong>Quantity:</strong> ${context.quantity}
    </div>
    ${context.link ? `<a href="${context.link}" class="button">View Harvest</a>` : ''}
  `;

  return sendEmail({
    to,
    subject: `Harvest Ready - ${context.cropType}`,
    html: generateEmailTemplate('Harvest Ready', content),
  });
};

/**
 * Generic notification email based on type
 */
export const sendNotificationEmail = async (
  to: string,
  type: NotificationType,
  context: EmailContext
): Promise<boolean> => {
  switch (type) {
    case 'ORDER_CREATED':
      return sendOrderCreatedEmail(to, context);
    case 'ORDER_CONFIRMED':
      return sendOrderConfirmedEmail(to, context);
    case 'ORDER_SHIPPED':
      return sendOrderShippedEmail(to, context);
    case 'ORDER_DELIVERED':
      return sendOrderDeliveredEmail(to, context);
    case 'INSPECTION_COMPLETED':
      return sendInspectionCompletedEmail(to, context);
    case 'INSPECTION_FAILED':
      return sendInspectionFailedEmail(to, context);
    case 'PAYMENT_RECEIVED':
      return sendPaymentReceivedEmail(to, context);
    case 'BATCH_CREATED':
      return sendBatchCreatedEmail(to, context);
    case 'HARVEST_READY':
      return sendHarvestReadyEmail(to, context);
    default:
      logger.warn(`No email template for notification type: ${type}`);
      return false;
  }
};

export default {
  sendEmail,
  sendOrderCreatedEmail,
  sendOrderConfirmedEmail,
  sendOrderShippedEmail,
  sendOrderDeliveredEmail,
  sendInspectionCompletedEmail,
  sendInspectionFailedEmail,
  sendPaymentReceivedEmail,
  sendBatchCreatedEmail,
  sendHarvestReadyEmail,
  sendNotificationEmail,
};
