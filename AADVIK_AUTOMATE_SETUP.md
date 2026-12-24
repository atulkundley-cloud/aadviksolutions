# Aadvik Automate — Meta Tech Provider Setup Guide (`+91 75662 45566`)

## 1. Live Production Endpoints (Already Deployed on Vercel)
- **Webhook Callback URL:** `https://www.aadvik.solutions/api/webhooks/whatsapp`
- **Connection Status Check:** `https://www.aadvik.solutions/api/whatsapp/status`
- **Privacy Policy URL (Meta required):** `https://www.aadvik.solutions/privacy-policy`
- **Terms of Service URL (Meta required):** `https://www.aadvik.solutions/terms-of-service`
- **Data Deletion URL (Meta required):** `https://www.aadvik.solutions/data-deletion`
- **Official WhatsApp Business Number:** `+91 75662 45566` (`917566245566`)

---

## 2. Vercel Environment Variables
Add these under **Vercel → Project Settings → Environment Variables** (then **Redeploy**):

| Key | Value / Where to get it |
|---|---|
| `META_WEBHOOK_VERIFY_TOKEN` | Any strong random string you invent (e.g. `aadvik_wa_verify_2026_xxxx`). Paste the exact same token in Meta Webhook settings. |
| `META_APP_ID` | Meta Developers → Your App → App Settings → Basic → **App ID** |
| `META_APP_SECRET` | Meta Developers → Your App → App Settings → Basic → **App Secret** (used for `X-Hub-Signature-256` verification) |
| `META_ACCESS_TOKEN` | Meta Business Settings → System Users → Generate Permanent Token with `whatsapp_business_messaging` & `whatsapp_business_management` |
| `META_PHONE_NUMBER_ID` | Meta Developers → WhatsApp → API Setup → **Phone Number ID** for `+91 75662 45566` |
| `META_WABA_ID` | Meta Developers → WhatsApp → API Setup → **WhatsApp Business Account ID** |
| `META_GRAPH_VERSION` | `v21.0` *(optional default)* |

*(Already configured: `GEMINI_API_KEY` powers automatic Hindi/English/Hinglish WhatsApp AI replies when live Meta credentials are added.)*

---

## 3. Becoming an Official Meta Tech Provider (Checklist)
1. **Business Verification:**
   - Go to [business.facebook.com](https://business.facebook.com) → **Security Center** → Complete **Business Verification** using legal business documents (GST / Udyam / Incorporation certificate matching **Aadvik Solutions** & `www.aadvik.solutions`).
2. **Create Meta Developer App:**
   - Go to [developers.facebook.com](https://developers.facebook.com) → **My Apps → Create App → Other → Business**.
   - Add **WhatsApp** product and **Facebook Login for Business** (for Embedded Signup).
3. **Register `+91 75662 45566`:**
   - **Important:** If `+91 75662 45566` is currently active on the regular WhatsApp / WhatsApp Business mobile app, either back up and delete the app account first OR enable Meta **Coexistence** if eligible.
   - Add `+91 75662 45566` under **WhatsApp → API Setup → Add phone number** and verify via SMS/Voice OTP.
4. **Configure Webhook:**
   - Go to **WhatsApp → Configuration → Webhook → Edit**.
   - Callback URL: `https://www.aadvik.solutions/api/webhooks/whatsapp`
   - Verify token: *(same value as `META_WEBHOOK_VERIFY_TOKEN` on Vercel)*
   - Click **Verify and save**.
   - Under **Webhook fields**, subscribe to **`messages`**.
5. **App Settings → Basic (Required Before Going Live):**
   - App Domain: `aadvik.solutions`
   - Privacy Policy URL: `https://www.aadvik.solutions/privacy-policy`
   - Terms of Service URL: `https://www.aadvik.solutions/terms-of-service`
   - User Data Deletion URL: `https://www.aadvik.solutions/data-deletion`
6. **Tech Provider Onboarding & App Review:**
   - In **WhatsApp → Quickstart / Tech Provider**, submit **App Review** for:
     - `whatsapp_business_messaging`
     - `whatsapp_business_management`
   - Record short screencast showing Embedded Signup + sending a template/reply from Aadvik Automate.
   - Switch App Mode from **Development** to **Live**.
7. **Verify Deployment Status:**
   - Open `https://www.aadvik.solutions/api/whatsapp/status` to confirm all required flags show `true` (never exposes secret values).

---

## 4. Existing Local Multi-Tenant Routes
- Product Page & Live Pricing Configurator: `/whatsapp-automation` (alias `/aadvik-automate`)
- 8-Step Onboarding Wizard: `/aadvik-automate/onboarding`
- Client Dashboard: `/aadvik-automate/dashboard`
- Super Admin Console: `/aadvik-automate/admin`
- Interactive Vendor Console Demo: `/services/whatsapp-automation/demo`
- Prepared Supabase Migration: `supabase/migrations/20261224000000_aadvik_automate_schema.sql`
