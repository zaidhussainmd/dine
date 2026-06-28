# Verdant Table — API Keys Setup Guide

## Fill in every value below before running the project.
## Do NOT commit your real .env.local to GitHub.
## Step 1: Create .env.local in the project root and paste your real values there.

## 1. SUPABASE — Sign up free at supabase.com
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key_here
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key_here

## 2. RAZORPAY — Sign up free at razorpay.com
RAZORPAY_KEY_ID=rzp_test_your_key_id
RAZORPAY_KEY_SECRET=your_razorpay_key_secret_here

## 3. TWILIO — Sign up free at twilio.com (optional, for WhatsApp notifications)
TWILIO_ACCOUNT_SID=your_twilio_account_sid
TWILIO_AUTH_TOKEN=your_twilio_auth_token
TWILIO_WHATSAPP_FROM=whatsapp:+14155238886
RESTAURANT_WHATSAPP_NUMBER=whatsapp:+91XXXXXXXXXX

## 4. RESEND — Sign up free at resend.com (optional, for email notifications)
RESEND_API_KEY=re_your_resend_api_key_here
RESTAURANT_EMAIL=your-restaurant-email@example.com

## 5. APP URL
NEXT_PUBLIC_APP_URL=http://localhost:3000