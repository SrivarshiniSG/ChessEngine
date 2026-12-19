import nodemailer from 'nodemailer'

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.MAIL_EMAIL,
    pass: process.env.MAIL_PASSWORD,
  },
})

export async function sendEmail({ to, subject, text, html }) {
  if (!process.env.MAIL_EMAIL || !process.env.MAIL_PASSWORD) {
    throw new Error('MAIL_EMAIL and MAIL_PASSWORD must be configured in server/.env to send auth emails.')
  }
  return transporter.sendMail({ from: process.env.MAIL_EMAIL, to, subject, text, html })
}
