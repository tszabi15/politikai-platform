import logging
from typing import Any
import aiosmtplib
from email.message import EmailMessage

from app.core.config import settings

logger = logging.getLogger(__name__)

async def send_email(
    email_to: str,
    subject: str,
    html_content: str,
) -> None:
    if not settings.SMTP_HOST:
        logger.warning("SMTP_HOST not figured out. Skip sending email to %s", email_to)
        return

    message = EmailMessage()
    message["From"] = f"{settings.EMAILS_FROM_NAME or settings.PROJECT_NAME} <{settings.EMAILS_FROM_EMAIL}>"
    message["To"] = email_to
    message["Subject"] = subject
    message.set_content(html_content, subtype="html")

    try:
        await aiosmtplib.send(
            message,
            hostname=settings.SMTP_HOST,
            port=settings.SMTP_PORT,
            username=settings.SMTP_USER,
            password=settings.SMTP_PASSWORD,
            use_tls=settings.SMTP_TLS,
        )
        logger.info(f"Email sent successfully to {email_to}")
    except Exception as e:
        logger.error(f"Failed to send email to {email_to}: {str(e)}")


async def send_donation_receipt_email(email_to: str, amount: int, currency: str) -> None:
    subject = f"Thank you for your donation to {settings.PROJECT_NAME}"
    html_content = f"""
    <html>
        <body>
            <h2>Donation Received</h2>
            <p>Dear Supporter, </p>
            <p>We have successfully received your generous donation of <strong>{amount} {currency.upper()}</strong>.</p>
            <p>Your contribution helps keep the `{settings.PROJECT_NAME}` transparent and operational.</p>
            <br>
            <p>Best regards,</p>
            <p>The {settings.PROJECT_NAME} Team</p>
        </body>
    </html>
    """
    await send_email(email_to=email_to, subject=subject, html_content=html_content)

async def send_account_verification_email(email_to: str, name: str) -> None:
    subject = f"Welcome to {settings.PROJECT_NAME}"
    html_content = f"""
    <html>
        <body>
            <h2>Welcome {name}!</h2>
            <p>Thank you for joining {settings.PROJECT_NAME}. Your account has been created successfully.</p>
        </body>
    </html>
    """
    await send_email(email_to=email_to, subject=subject, html_content=html_content)
