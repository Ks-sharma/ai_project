import smtplib
from email.message import EmailMessage

from core.config import settings

def send_login_otp(receiver_email: str, otp: str) -> None:
    if not all((settings.SMTP_HOST, settings.SMTP_EMAIL, settings.SMTP_PASSWORD)):
        raise RuntimeError("SMTP_HOST, SMTP_EMAIL, and SMTP_PASSWORD must be configured")

    message = EmailMessage()
    message["Subject"] = "Your login verification code"
    message["From"] = settings.SMTP_EMAIL
    message["To"] = receiver_email
    message.set_content(
        f"Your verification code is {otp}. It expires in "
        f"{settings.OTP_EXPIRE_MINUTES} minutes. If you did not request it, ignore this email."
    )

    with smtplib.SMTP(settings.SMTP_HOST, settings.SMTP_PORT) as server:
        server.starttls()
        server.login(settings.SMTP_EMAIL, settings.SMTP_PASSWORD)
        server.send_message(message)
