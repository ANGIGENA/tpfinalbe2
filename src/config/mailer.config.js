import nodemailer from 'nodemailer';
import dotenv from 'dotenv';
dotenv.config();

export const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.MAIL_USER,
    pass: process.env.MAIL_PASS,
  },
});

export const sendPasswordResetEmail = async (toEmail, resetToken) => {
  const resetUrl = `http://localhost:${process.env.PORT || 8080}/reset-password/${resetToken}`;

  await transporter.sendMail({
    from: `"E-commerce Support" <${process.env.MAIL_USER}>`,
    to: toEmail,
    subject: 'Recuperación de contraseña',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <h2 style="color: #667eea;">Recuperar Contraseña</h2>
        <p>Recibimos una solicitud para restablecer tu contraseña.</p>
        <p>Haz clic en el botón a continuación para crear una nueva contraseña. <strong>Este enlace expira en 1 hora.</strong></p>
        <div style="text-align: center; margin: 30px 0;">
          <a href="${resetUrl}"
             style="background: #667eea; color: white; padding: 14px 28px; border-radius: 8px;
                    text-decoration: none; font-size: 16px; font-weight: bold;">
            Restablecer Contraseña
          </a>
        </div>
        <p style="color: #666; font-size: 13px;">Si no solicitaste esto, ignora este correo. Tu contraseña no cambiará.</p>
        <p style="color: #666; font-size: 13px;">El enlace expirará el: <strong>${new Date(Date.now() + 3600000).toLocaleString('es-AR')}</strong></p>
      </div>
    `,
  });
};

export const sendPurchaseConfirmationEmail = async (toEmail, ticket) => {
  await transporter.sendMail({
    from: `"E-commerce" <${process.env.MAIL_USER}>`,
    to: toEmail,
    subject: `Confirmación de compra - Ticket ${ticket.code}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <h2 style="color: #10b981;">¡Compra realizada con éxito!</h2>
        <p>Tu ticket de compra: <strong>${ticket.code}</strong></p>
        <p>Total: <strong>$${ticket.amount}</strong></p>
        <p>Fecha: ${new Date(ticket.purchase_datetime).toLocaleString('es-AR')}</p>
        <p>¡Gracias por tu compra!</p>
      </div>
    `,
  });
};
