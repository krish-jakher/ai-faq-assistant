import os
import sys
import random

sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from database.database import SessionLocal, engine, Base
from database.models import FAQ

# Create tables
Base.metadata.create_all(bind=engine)

CATEGORIES = {
    "Account": [
        ("How do I update my profile?", "You can update your profile by navigating to Settings > Profile."),
        ("Where can I change my email?", "Go to Settings > Account Details to change your email."),
        ("How do I delete my account?", "Account deletion can be requested from the Privacy Settings page."),
    ],
    "Authentication": [
        ("How do I reset my password?", "Click on 'Forgot Password' on the login screen to receive a reset link."),
        ("How do I enable 2FA?", "2FA can be enabled in Settings > Security > Two-Factor Authentication."),
        ("Why is my account locked?", "Accounts are locked after 5 failed login attempts. Please reset your password."),
    ],
    "Orders": [
        ("How do I track my order?", "You can track your order using the tracking link sent to your email."),
        ("Can I cancel my order?", "Orders can be canceled within 24 hours of placement from your Orders dashboard."),
        ("How do I view past orders?", "Your order history is available in the 'My Orders' section."),
    ],
    "Payments": [
        ("What payment methods do you accept?", "We accept Visa, Mastercard, American Express, PayPal, and Apple Pay."),
        ("Why was my card declined?", "Please check your card details or contact your bank for more information."),
        ("How do I update my billing information?", "Update your billing details in Settings > Payment Methods."),
    ],
    "Delivery": [
        ("How long does delivery take?", "Standard delivery takes 3-5 business days. Express delivery takes 1-2 days."),
        ("Do you ship internationally?", "Yes, we ship to over 50 countries worldwide. Shipping fees apply."),
        ("What happens if I'm not home for delivery?", "The courier will leave a note or attempt redelivery the next day."),
    ],
    "Refunds": [
        ("How do I request a refund?", "Refunds can be requested from the 'My Orders' page within 30 days of purchase."),
        ("How long do refunds take?", "Refunds typically process within 5-7 business days depending on your bank."),
        ("What is your return policy?", "Items must be returned unused and in their original packaging within 30 days."),
    ],
    "Technical Issues": [
        ("Why is the app crashing?", "Please ensure you have the latest version installed. Try clearing your cache."),
        ("How do I report a bug?", "Use the 'Report an Issue' form in the Help Center to report bugs."),
        ("Why are images not loading?", "Check your internet connection or disable any ad-blockers that might interfere."),
    ],
    "Support": [
        ("How do I contact customer support?", "You can reach us via live chat, email at support@example.com, or phone."),
        ("What are your support hours?", "Our support team is available 24/7."),
        ("Do you offer live chat?", "Yes, click the chat icon in the bottom right corner of the screen."),
    ]
}

# Generate more by combining templates to reach 200
templates = {
    "Account": ["How can I manage my {}?", "Where do I see my {}?", "What is the process to update {}?", "Can I change my {}?", "Is it possible to view {}?"],
    "Account_subjects": ["account details", "username", "profile picture", "privacy settings", "notification preferences", "language settings", "time zone", "personal info", "linked accounts"],
    
    "Authentication": ["What should I do if I forgot my {}?", "How to recover {}?", "Can I reset my {}?", "Is my {} secure?", "Why is my {} invalid?"],
    "Authentication_subjects": ["password", "login credentials", "2FA backup codes", "security questions", "authentication token", "biometric login", "session", "SSO login", "login PIN"],

    "Orders": ["Where is my {}?", "How to track {}?", "Can I modify my {}?", "What is the status of {}?", "How do I return my {}?"],
    "Orders_subjects": ["recent order", "bulk order", "custom order", "pre-order", "gift order", "subscription order", "pending order", "shipped order", "canceled order"],

    "Payments": ["Do you accept {}?", "Is {} supported?", "How to pay using {}?", "Can I use {}?", "Why did {} fail?"],
    "Payments_subjects": ["crypto", "bank transfer", "store credit", "gift cards", "rewards points", "installment plans", "wire transfer", "Google Pay", "discover card"],

    "Delivery": ["Do you deliver to {}?", "What is the shipping cost for {}?", "Can I expedite delivery for {}?", "Is tracking available for {}?", "Who delivers {}?"],
    "Delivery_subjects": ["PO boxes", "remote areas", "international addresses", "business addresses", "my country", "APO/FPO addresses", "apartments", "secure lockers", "my workplace"],

    "Refunds": ["Can I get a refund for {}?", "How to return {}?", "Is {} eligible for refund?", "What if {} is damaged?", "Where do I send {}?"],
    "Refunds_subjects": ["digital goods", "sale items", "gift items", "opened products", "defective items", "late deliveries", "wrong items", "missing parts", "subscriptions"],

    "Technical Issues": ["Why is {} not working?", "How to fix {}?", "I am getting an error with {}?", "What to do if {} crashes?", "Is {} down?"],
    "Technical Issues_subjects": ["the mobile app", "the website", "checkout page", "login page", "search feature", "video player", "image uploads", "push notifications", "syncing"],

    "Support": ["How do I escalate {}?", "Who can help with {}?", "Where can I find docs for {}?", "Is there a tutorial for {}?", "Can I talk to a human about {}?"],
    "Support_subjects": ["a complex issue", "billing dispute", "enterprise features", "API access", "developer tools", "account suspension", "security concerns", "privacy policy", "terms of service"]
}

def generate_faqs():
    db = SessionLocal()
    
    # Check if we already have FAQs
    if db.query(FAQ).count() > 0:
        print("Database already seeded with FAQs.")
        db.close()
        return

    print("Generating FAQs...")
    faqs_to_add = []
    
    # Add initial explicit FAQs
    for cat, qa_list in CATEGORIES.items():
        for q, a in qa_list:
            faqs_to_add.append(FAQ(question=q, answer=a, category=cat))
            
    # Programmatically generate the rest to reach ~200
    for cat in CATEGORIES.keys():
        t_list = templates[cat]
        s_list = templates[f"{cat}_subjects"]
        
        for t in t_list:
            for s in s_list:
                q = t.format(s)
                a = f"For information regarding {s}, please check our {cat} policy in the Help Center or contact our support team. We provide comprehensive tools to manage {s} directly from your dashboard."
                faqs_to_add.append(FAQ(question=q, answer=a, category=cat))

    # Shuffle and pick exact 200 (or add all which might be ~360)
    # We will just add 200 total
    random.shuffle(faqs_to_add)
    final_faqs = faqs_to_add[:200]
    
    db.add_all(final_faqs)
    db.commit()
    print(f"Successfully inserted {len(final_faqs)} FAQs into the database.")
    db.close()

if __name__ == "__main__":
    generate_faqs()
