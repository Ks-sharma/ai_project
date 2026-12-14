
import smtplib

from email.message import EmailMessage

from core.config import settings


def send_otp_email(receiver_email: str, otp: str):

    message = EmailMessage()

    message["Subject"] = "Your AI Project Login OTP"
    message["From"] = settings.SMTP_EMAIL
    message["To"] = receiver_email

    message.set_content(
        f"""
Hello,

Your login OTP is: {otp}

This OTP expires in {settings.OTP_EXPIRE_MINUTES} minutes.

If you did not request this OTP, please ignore this email.

Thank you,
AI Project Team
"""
    )

    with smtplib.SMTP(
        settings.SMTP_HOST,
        settings.SMTP_PORT
    ) as server:

        server.starttls()

        server.login(
            settings.SMTP_EMAIL,
            settings.SMTP_PASSWORD
        )

        server.send_message(message)
