/* ============================================================
   PAK GPT — Monetization & Publish Configuration
   ------------------------------------------------------------
   MUHAMMAD: apni asal IDs yahan bharein. Jab tak khali/test hain,
   ads aur payments live nahi honge aur koi kamai nahi hogi.
   Saari kamai seedha aap ke apne accounts mein jayegi — in
   accounts ka malik aap hain, is liye IDs bhi aap hi denge.
   ============================================================ */
window.PAKGPT_CONFIG = {
  // --- Google AdMob (Android app ads) ---
  // AdMob console -> Apps -> PAK GPT -> App ID (ca-app-pub-XXXX~YYYY)
  admobAppId: "",                 // misal: "ca-app-pub-1234567890123456~1234567890"
  admobBannerId: "",              // ca-app-pub-XXXX/1111111111
  admobInterstitialId: "",        // ca-app-pub-XXXX/2222222222
  admobRewardedId: "",            // ca-app-pub-XXXX/3333333333 (ad dekh kar credits)

  // --- Google AdSense (Web/PWA ads) ---
  adsensePublisherId: "",         // misal: "ca-pub-1234567890123456"
  adsenseSlots: {                 // AdSense -> Ads -> By ad unit -> slot IDs
    dashboard: "",                // misal: "1234567890"
    credits: ""
  },

  // --- Google / Gmail Sign-In ---
  // console.cloud.google.com -> APIs & Services -> Credentials ->
  // Create OAuth Client ID (Web application) -> Authorized JavaScript origins
  // mein apni website ka URL lagayein, phir Client ID yahan paste karein:
  googleClientId: "",             // misal: "1234567890-abc.apps.googleusercontent.com"

  // --- Google Play Billing (Android subscriptions / credits) ---
  // Play Console -> Monetize -> Products mein yehi IDs banayein:
  playProducts: {
    starterMonthly: "pakgpt_starter_monthly",
    creatorMonthly: "pakgpt_creator_monthly",
    proMonthly: "pakgpt_pro_monthly",
    credits500: "pakgpt_credits_500",
    credits2000: "pakgpt_credits_2000"
  },

  // --- Web payments (aap ke account mein seedha paisa) ---
  stripePaymentLinkPro: "",       // Stripe Dashboard -> Payment Links -> Pro plan link
  stripePaymentLinkCredits: "",   // Stripe Payment Link credits pack ke liye
  jazzcashNumber: "",             // aap ka JazzCash number (title ke saath)
  jazzcashTitle: "",
  easypaisaNumber: "",            // aap ka EasyPaisa number
  easypaisaTitle: "",
  bankIban: "",                   // bank IBAN (agar bank transfer lena hai)
  bankTitle: "",

  // --- App / publish info ---
  backendUrl: "https://pak-gpt-api.zohan00011125.workers.dev",                 // PAK GPT FastAPI backend (Render) URL — key server par rehti hai
  appName: "PAK GPT",
  packageName: "com.pakgpt.app",
  supportEmail: "",               // Play Store listing + privacy policy ke liye
  websiteUrl: "https://zohan00011125-a11y.github.io/pak-gpt-web/",
  privacyPolicyUrl: "https://zohan00011125-a11y.github.io/pak-gpt-web/privacy.html"
};
