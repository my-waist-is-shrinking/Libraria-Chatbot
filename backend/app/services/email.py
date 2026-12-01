import httpx

from app.core.config import settings

BREVO_URL = "https://api.brevo.com/v3/smtp/email"


def send_reset_email(to_email: str, to_name: str, reset_link: str) -> None:
    """Send a password reset email via Brevo's transactional API."""
    if not settings.brevo_api_key or not settings.email_from:
        raise RuntimeError("Email service is not configured (missing BREVO_API_KEY or EMAIL_FROM).")

    payload = {
        "sender": {"name": settings.email_from_name, "email": settings.email_from},
        "to": [{"email": to_email, "name": to_name}],
        "subject": "Reset your Libraria password",
        "htmlContent": f"""
            <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; color: #251E36;">
              <h2>Reset your password</h2>
              <p>Hi {to_name},</p>
              <p>We received a request to reset your Libraria password. Click the button below to choose a new one (this link expires in 15 minutes):</p>
              <p style="margin: 24px 0;">
                <a href="{reset_link}"
                   style="background-color: #4E426D; color: #ffffff; padding: 12px 24px; border-radius: 999px; text-decoration: none; font-weight: bold;">
                  Reset Password
                </a>
              </p>
              <p style="font-size: 12px; color: #8E8EA0;">
                If you didn't ask for this, you can safely ignore this email.
              </p>
            </div>
        """,
    }

    response = httpx.post(
        BREVO_URL,
        headers={
            "api-key": settings.brevo_api_key,
            "Content-Type": "application/json",
            "Accept": "application/json",
        },
        json=payload,
        timeout=10.0,
    )
    response.raise_for_status()