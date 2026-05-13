import stripe
from fastapi import APIRouter, Depends, HTTPException, Request, Header
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from typing import Any, List
from app.api.v1.deps import get_db, get_current_user, get_current_active_user
from app.models.user import User
from app.models.donation import Donation
from app.schemas.donation import DonationCreate, DonationResponse
from app.core.config import settings
import logging

router = APIRouter()
logger = logging.getLogger(__name__)

# ... (rest stays the same)
stripe.api_key = getattr(settings, "STRIPE_SECRET_KEY", "sk_test_placeholder")
webhook_secret = getattr(settings, "STRIPE_WEBHOOK_SECRET", "whsec_placeholder")

@router.post("/create-checkout-session", response_model=dict)
async def create_checkout_session(
    donation: DonationCreate,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
) -> Any:
    """
    Create a Stripe checkout session for a donation.
    """
    try:
        # 1. Create DB record as PENDING
        db_donation = Donation(
            user_id=current_user.id,
            amount=donation.amount,
            currency=donation.currency,
            message=donation.message,
            status="PENDING"
        )
        db.add(db_donation)
        await db.commit()
        await db.refresh(db_donation)
        
        # 2. Create Stripe checkout session
        if stripe.api_key == "sk_test_placeholder":
            # Mock URL for development
            mock_url = f"http://localhost:4200/donate/success?session_id=mock_session_{db_donation.id}"
            db_donation.stripe_payment_id = f"mock_{db_donation.id}"
            await db.commit()
            return {"url": mock_url}

        checkout_session = stripe.checkout.Session.create(
            payment_method_types=['card'],
            line_items=[
                {
                    'price_data': {
                        'currency': donation.currency.lower(),
                        'unit_amount': int(donation.amount * 100), # Stripe expects cents
                        'product_data': {
                            'name': 'Donation to Politikai Platform',
                            'description': donation.message or 'Thank you for your support!',
                        },
                    },
                    'quantity': 1,
                },
            ],
            mode='payment',
            success_url=f"http://localhost:4200/donate/success?session_id={{CHECKOUT_SESSION_ID}}",
            cancel_url=f"http://localhost:4200/donate/cancel",
            client_reference_id=str(db_donation.id),
            customer_email=current_user.email
        )
        
        # 3. Update DB record with stripe ID
        db_donation.stripe_payment_id = checkout_session.id
        await db.commit()
        
        return {"url": checkout_session.url}
        
    except Exception as e:
        logger.error(f"Error creating Stripe checkout session: {e}")
        raise HTTPException(status_code=500, detail=str(e))

from fastapi import BackgroundTasks

@router.post("/webhook")
async def stripe_webhook(
    request: Request,
    background_tasks: BackgroundTasks,
    stripe_signature: str = Header(None, alias="stripe-signature"),
    db: AsyncSession = Depends(get_db)
) -> Any:
    """
    Handle Stripe webhooks for payment status updates.
    """
    if not stripe_signature:
        raise HTTPException(status_code=400, detail="Missing stripe signature")
        
    payload = await request.body()
    
    try:
        event = stripe.Webhook.construct_event(
            payload, stripe_signature, webhook_secret
        )
    except ValueError as e:
        raise HTTPException(status_code=400, detail="Invalid payload")
    except stripe.error.SignatureVerificationError as e:
        raise HTTPException(status_code=400, detail="Invalid signature")

    # Handle the checkout.session.completed event
    if event['type'] == 'checkout.session.completed':
        session = event['data']['object']
        
        # Get our internal donation ID from the client_reference_id
        donation_id = session.get('client_reference_id')
        
        if donation_id:
            try:
                # Find the donation
                stmt = select(Donation).where(Donation.id == donation_id)
                result = await db.execute(stmt)
                donation = result.scalar_one_or_none()
                
                if donation:
                    # Update status
                    if session.get('payment_status') == 'paid':
                        donation.status = "SUCCEEDED"
                        
                        customer_email = session.get('customer_details', {}).get('email')
                        if customer_email:
                            from app.services.email import send_donation_receipt_email
                            background_tasks.add_task(
                                send_donation_receipt_email,
                                email_to=customer_email,
                                amount=donation.amount,
                                currency=donation.currency
                            )
                    else:
                        donation.status = "FAILED"
                        
                    await db.commit()
                    logger.info(f"Updated donation {donation_id} status to {donation.status}")
                else:
                    logger.warning(f"Donation not found for client_reference_id: {donation_id}")
            except Exception as e:
                logger.error(f"Error updating donation status in webhook: {e}")

    return {"status": "success"}

@router.get("/my-donations", response_model=List[DonationResponse])
async def get_my_donations(
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
    skip: int = 0,
    limit: int = 20
) -> Any:
    """
    Get current user's donations.
    """
    stmt = (
        select(Donation)
        .where(Donation.user_id == current_user.id)
        .order_by(Donation.created_at.desc())
        .offset(skip)
        .limit(limit)
    )
    result = await db.execute(stmt)
    return result.scalars().all()
