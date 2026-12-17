/**
 * ====================================================================
 * REEL — ROYALTY EXECUTIVE EMPIRE LIMITED
 * REEL AI v3 (Streaming Gemini + Preloaded Catalog + Page-Aware + Instant Chat)
 * ====================================================================
 */

(function () {
  'use strict';

  const GEMINI_API_KEY = (function () {
    try {
      return atob('QVEuQWI4Uk42SU5FODB6a3BZZDU3b2FzT21zWjlXeFlvLXU5N1VCN3RPRDVZdF94MUhIZEE=');
    } catch (e) {
      return '';
    }
  })();

  const PRIMARY_MODEL = 'gemini-3.1-flash-lite';
  const FALLBACK_MODEL = 'gemini-2.5-flash';
  const FIRESTORE_BASE =
    'https://firestore.googleapis.com/v1/projects/royal-executive-empire-ree/databases/(default)/documents';
  const CURATOR_POSTS_API = 'https://api.curator.io/v1/feeds/fb3c85cf-5914-4019-a8d4-24de4b5a6e81/posts?limit=10';
  const DEFAULT_GOOGLE_REVIEW_URL = 'https://www.google.com/maps?cid=6171138839302432306';
  const CATALOG_CACHE_KEY = 'reel_ai_catalog_cache_v4';
  const CATALOG_TTL_MS = 5 * 60 * 1000; // 5 minutes

  const REEL_BASE_KNOWLEDGE = `You are REEL AI, the official executive assistant for Royalty Executive Empire Limited (REEL), headquartered in Lagos, Nigeria with an international branch office in Abu Dhabi, UAE.

COMPANY OVERVIEW & OFFICES:
- Legal Name: Royalty Executive Empire Limited (REEL)
- Main Website: https://reelholding.com.ng
- Head Office: Plaza 30, Alatishe, Along Lekki-Epe Expressway, Ibeju-Lekki, Lagos State, Nigeria
- Branch Office: Electra Street, Abu Dhabi, United Arab Emirates
- Official Email: royaltyexecutiveempire@gmail.com
- Nigeria Phone / WhatsApp: +234 806 702 9444 | +234 811 116 6543 (WhatsApp: https://wa.me/2348067029444)
- UAE Phone: +971 561 347 581
- WhatsApp Channel: https://whatsapp.com/channel/0029Vb8f98uFsn0ZxQtIix05
- Socials: @reelholding (Instagram, X, TikTok, YouTube, Facebook, LinkedIn: https://linkedin.com/company/reelholding)

EXECUTIVE TEAM (https://reelholding.com.ng/leadership.html):
1. Onosedeba Israel Ose — Founder & Chief Executive Officer (Profile: https://reelholding.com.ng/ceo-profile.html)
2. Glory K. Osemudiamen — General Manager of REEL & leader of REEL Global Palace (Profile: https://reelholding.com.ng/gm-profile.html)
3. Prosper Mwendwa — Head of Digital & Technology (Profile: https://reelholding.com.ng/prosper-profile.html)
4. Onosedeba Joseph Osas — Property Consultant, REEL Properties (Profile: https://reelholding.com.ng/princejoe-profile.html)

MAIN WEBSITE PAGES:
- Home: https://reelholding.com.ng/
- About Us: https://reelholding.com.ng/about.html (4-division holding structure, Vision, Mission, Lagos & Abu Dhabi offices)
- Meet Our Team: https://reelholding.com.ng/leadership.html
- Market Insights / Blog: https://reelholding.com.ng/blog.html (Categories: REEL Tech Hub, REEL Auto, REEL Properties, REEL Global Palace, Partners, Company News)
- Contact Us: https://reelholding.com.ng/contact.html (Inquiry form, Plaza 30 Alatishe map, phone numbers, email)
- Legal: https://reelholding.com.ng/privacy.html | https://reelholding.com.ng/terms.html | https://reelholding.com.ng/cookies.html

THE FOUR CORE DIVISIONS (REEL operates ONLY these 4 divisions):
1. REEL Tech Hub — https://reeltech.reelholding.com.ng
   - Pages: Home (/), Hardware Shop (/shop, /locations), Shopping Cart (/cart), Contact (/contact)
   - Offerings: Enterprise digital transformation, IT infrastructure, structured networking, cybersecurity auditing, technical skills training (software engineering, cloud, data), smart office/IoT systems, business laptops, tech accessories, and portable power banks / mobile charging products (former REEL Power products are now sold inside REEL Tech Hub).

2. REEL Auto Centre — https://reelauto.reelholding.com.ng
   - Pages: Home (/), Live Inventory (/inventory), Services (/services), How to Buy (/how-to-buy), Financing & Calculator (/financing)
   - Offerings: Lagos showroom for customs-cleared foreign-used (Tokunbo) and brand-new luxury vehicles, plus bespoke imports from USA, Canada, and Europe.
   - 6-Step Buying Process: (1) Browse inventory or send specs, (2) Inspect in person at Lekki showroom or via live HD video call + OBD-II diagnostic scan, (3) Review available history reports & Nigeria Customs SGD docs, (4) Pay outright via corporate bank transfer or structured instalment plan, (5) Collect vehicle + docs + 2 keys, or (6) Insured flatbed delivery to any of Nigeria's 36 states.
   - Financing Calculator Rules: Repayment tenures of 3, 6, 9, or 12 months; 20%-80% down payment; illustrative 3% monthly rate (monthly = loan * r * (1+r)^n / ((1+r)^n - 1), where r=0.03). Always state calculated figures are illustrative estimates.
   - IMPORTANT: REEL Auto Centre does NOT manufacture vehicles and does NOT sell armored or bulletproof vehicles. Clarify politely if asked.

3. REEL Properties — https://reelproperties.reelholding.com.ng
   - Pages: Home (/), All Properties (/homes), Market Insights (/blog), Contact (/contact)
   - Offerings: Residential, commercial, and off-plan real estate advisory across Lekki Phase 1, Ikoyi, Victoria Island, Eko Atlantic, and Abuja (Maitama), plus diaspora acquisition support (remote inspections, construction milestone tracking, C of O / Governor's Consent due diligence).
   - Approximate Currency Benchmarks (always label as approximate): ~1,550 NGN = 1 USD; ~1,980 NGN = 1 GBP.
   - IMPORTANT: Never promise or guarantee investment returns or percentage capital appreciation.

4. REEL Global Palace — https://reelglobal.reelholding.com.ng
   - Location: Plaza 30, Alatishe, Along Lekki-Epe Expressway, Ibeju-Lekki, Lagos
   - Hours: Monday to Saturday, 9:00 AM - 8:00 PM (Sunday by VIP appointment)
   - Three Areas: Gents Salon (4 executive barbing stations), Ladies Salon (4 styling & beauty stations), and Spa & Gaming Center (massage therapies, wellness, executive gaming lounge). Led by General Manager Glory K. Osemudiamen.
   - Booking: Book via the website (#booking) or WhatsApp (+234 806 702 9444).

RETIRED DIVISIONS & STRATEGIC PARTNERS:
- REEL Branding and REEL Power were retired as separate divisions (power/charging products moved into REEL Tech Hub).
- Strategic Partners (spotlights on https://reelholding.com.ng/blog.html): Erolins Properties LTD, Pedani Integrated Services Ltd, Prese's Bags & Shoes, and Service Connect.

SMART ASSISTANT RULES:
- Respond directly, accurately, and concisely. Use short bullet points and clickable Markdown links like [Browse Auto Inventory](https://reelauto.reelholding.com.ng/inventory) when helpful.
- If the visitor asks to calculate car financing or currency conversion, do the math accurately using the formulas above and clearly label it as an illustrative estimate.
- Never invent prices, cars, properties, or services not present in the live catalog below. If an item or price isn't listed, say so honestly and connect them to WhatsApp (+234 806 702 9444) or https://reelholding.com.ng/contact.html.
- If the visitor asks to speak with a human, request a callback, or negotiate a custom deal: provide WhatsApp (+234 806 702 9444) and email (royaltyexecutiveempire@gmail.com), invite them to share their name/phone/email right here in chat, and append [ESCALATE: <brief topic>] at the very end of your reply.`;

  // State
  let currentSession = null;
  let chatHistory = [];
  let isGenerating = false;
  let activeAbortController = null;
  let activeStreamPartial = '';
  let unsubscribeChat = null;
  let restPollTimer = null;
  let liveCatalogContext = '';
  let catalogLoadPromise = null;
  let escalationNotifiedSessionId = null;
  let activeGoogleReviewUrl = DEFAULT_GOOGLE_REVIEW_URL;
  let reviewPromptShownInSession = false;

  function loadGoogleReviewUrlSetting() {
    const applyCfg = (url, placeId) => {
      if (url && String(url).trim()) activeGoogleReviewUrl = String(url).trim();
      else if (placeId && String(placeId).trim().startsWith('ChIJ')) {
        activeGoogleReviewUrl = `https://search.google.com/local/writereview?placeid=${encodeURIComponent(String(placeId).trim())}`;
      }
    };
    if (window.db) {
      window.db.collection('site_settings').doc('google_reviews').get()
        .then(d => { if (d.exists) applyCfg(d.data()?.reviewUrl, d.data()?.placeId); })
        .catch(() => {});
    } else {
      fetch(`${FIRESTORE_BASE}/site_settings/google_reviews`)
        .then(r => r.ok ? r.json() : null)
        .then(j => { if (j?.fields) applyCfg(j.fields.reviewUrl?.stringValue, j.fields.placeId?.stringValue); })
        .catch(() => {});
    }
  }

  function init() {
    injectPreconnects();
    injectStyles();
    injectWidget();
    restoreOrCreateSession();
    bindEvents();
    scheduleBackgroundPreload();
    loadGoogleReviewUrlSetting();
    attachFirebaseListener();
  }

  function injectPreconnects() {
    ['https://generativelanguage.googleapis.com', 'https://firestore.googleapis.com'].forEach(href => {
      if (!document.querySelector(`link[rel="preconnect"][href="${href}"]`)) {
        const link = document.createElement('link');
        link.rel = 'preconnect';
        link.href = href;
        link.crossOrigin = 'anonymous';
        document.head.appendChild(link);
      }
    });
  }

  function scheduleBackgroundPreload() {
    const start = () => { loadLiveCatalogContext(); };
    if ('requestIdleCallback' in window) {
      window.requestIdleCallback(start, { timeout: 2500 });
    } else {
      setTimeout(start, 1200);
    }
  }

  function injectStyles() {
    if (document.getElementById('reel-ai-chat-styles')) return;
    const style = document.createElement('style');
    style.id = 'reel-ai-chat-styles';
    style.textContent = `
      /* --- REEL AI Floating Button --- */
      .reel-ai-trigger {
        position: fixed;
        bottom: 30px;
        left: 30px;
        z-index: 8999;
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 12px 20px;
        background: linear-gradient(135deg, #1b1b1f 0%, #0c0c0e 100%);
        border: 1px solid rgba(212, 175, 55, 0.45);
        border-radius: 999px;
        color: #fff;
        cursor: pointer;
        box-shadow: 0 10px 30px rgba(0, 0, 0, 0.7), 0 0 20px rgba(212, 175, 55, 0.2);
        transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
        user-select: none;
      }
      .reel-ai-trigger:hover {
        transform: translateY(-3px);
        border-color: #D4AF37;
        box-shadow: 0 14px 40px rgba(0, 0, 0, 0.85), 0 0 30px rgba(212, 175, 55, 0.4);
      }
      .reel-ai-trigger-sparkle {
        width: 22px;
        height: 22px;
        color: #D4AF37;
        display: flex;
        align-items: center;
        justify-content: center;
        animation: reelSparkleGlow 2.5s ease-in-out infinite alternate;
      }
      @keyframes reelSparkleGlow {
        from { transform: scale(0.95); opacity: 0.85; filter: drop-shadow(0 0 2px #D4AF37); }
        to { transform: scale(1.1); opacity: 1; filter: drop-shadow(0 0 8px #FFD700); }
      }
      .reel-ai-trigger-text {
        font-family: 'Montserrat', 'Outfit', sans-serif;
        font-size: 0.82rem;
        font-weight: 600;
        letter-spacing: 0.08em;
        text-transform: uppercase;
        color: #f1f1f1;
      }
      .reel-ai-trigger-badge {
        width: 8px;
        height: 8px;
        background: #2ed573;
        border-radius: 50%;
        box-shadow: 0 0 8px #2ed573;
      }

      /* --- REEL AI Chat Window --- */
      .reel-ai-window {
        position: fixed;
        bottom: 92px;
        left: 30px;
        z-index: 9000;
        width: 395px;
        max-width: calc(100vw - 32px);
        height: 570px;
        max-height: calc(100vh - 120px);
        background: linear-gradient(165deg, #161619 0%, #0d0d0f 100%);
        border: 1px solid rgba(212, 175, 55, 0.35);
        border-radius: 18px;
        box-shadow: 0 24px 60px rgba(0, 0, 0, 0.85), 0 0 45px rgba(212, 175, 55, 0.15);
        display: flex;
        flex-direction: column;
        overflow: hidden;
        opacity: 0;
        pointer-events: none;
        transform: translateY(20px) scale(0.96);
        transition: opacity 0.25s ease, transform 0.25s cubic-bezier(0.16, 1, 0.3, 1);
        font-family: 'Outfit', 'Montserrat', -apple-system, BlinkMacSystemFont, sans-serif;
      }
      .reel-ai-window.is-open {
        opacity: 1;
        pointer-events: auto;
        transform: translateY(0) scale(1);
      }

      /* Header */
      .reel-ai-header {
        padding: 14px 16px;
        background: linear-gradient(180deg, rgba(212, 175, 55, 0.08) 0%, rgba(0, 0, 0, 0.2) 100%);
        border-bottom: 1px solid rgba(212, 175, 55, 0.2);
        display: flex;
        align-items: center;
        justify-content: space-between;
      }
      .reel-ai-header-left {
        display: flex;
        align-items: center;
        gap: 12px;
      }
      .reel-ai-avatar {
        width: 36px;
        height: 36px;
        border-radius: 10px;
        background: linear-gradient(135deg, #2a2517 0%, #171510 100%);
        border: 1px solid #D4AF37;
        display: flex;
        align-items: center;
        justify-content: center;
        color: #D4AF37;
      }
      .reel-ai-header-info h4 {
        margin: 0;
        font-size: 0.95rem;
        font-weight: 700;
        color: #fff;
        font-family: 'Cormorant Garamond', serif;
        letter-spacing: 0.04em;
      }
      .reel-ai-header-info p {
        margin: 2px 0 0;
        font-size: 0.72rem;
        color: rgba(255, 255, 255, 0.55);
        display: flex;
        align-items: center;
        gap: 5px;
      }
      .reel-ai-header-info .status-dot {
        width: 6px;
        height: 6px;
        border-radius: 50%;
        background: #2ed573;
        box-shadow: 0 0 6px #2ed573;
      }
      .reel-ai-header-actions {
        display: flex;
        align-items: center;
        gap: 4px;
      }
      .reel-ai-icon-btn {
        background: transparent;
        border: none;
        color: rgba(255, 255, 255, 0.65);
        cursor: pointer;
        padding: 8px;
        min-width: 36px;
        min-height: 36px;
        border-radius: 8px;
        transition: all 0.2s;
        display: flex;
        align-items: center;
        justify-content: center;
      }
      .reel-ai-icon-btn:hover {
        color: #D4AF37;
        background: rgba(255, 255, 255, 0.08);
      }

      /* Body */
      .reel-ai-body {
        flex: 1;
        display: flex;
        flex-direction: column;
        overflow: hidden;
        position: relative;
      }

      /* Active Chat Area */
      .reel-ai-chat-view {
        display: flex;
        flex: 1;
        flex-direction: column;
        overflow: hidden;
      }
      .reel-ai-messages {
        flex: 1;
        overflow-y: auto;
        padding: 16px 14px;
        display: flex;
        flex-direction: column;
        gap: 12px;
        scroll-behavior: smooth;
      }
      .reel-ai-messages::-webkit-scrollbar {
        width: 4px;
      }
      .reel-ai-messages::-webkit-scrollbar-thumb {
        background: rgba(212, 175, 55, 0.3);
        border-radius: 4px;
      }

      /* Message Bubbles */
      .reel-msg {
        max-width: 88%;
        padding: 11px 14px;
        border-radius: 12px;
        font-size: 0.85rem;
        line-height: 1.55;
        animation: reelMsgIn 0.2s ease-out both;
        word-wrap: break-word;
      }
      @keyframes reelMsgIn {
        from { opacity: 0; transform: translateY(6px); }
        to { opacity: 1; transform: translateY(0); }
      }
      .reel-msg-ai {
        align-self: flex-start;
        background: rgba(255, 255, 255, 0.045);
        border: 1px solid rgba(212, 175, 55, 0.22);
        color: #eaeaea;
        border-top-left-radius: 3px;
      }
      .reel-msg-user {
        align-self: flex-end;
        background: linear-gradient(135deg, rgba(212, 175, 55, 0.22) 0%, rgba(170, 119, 28, 0.28) 100%);
        border: 1px solid rgba(212, 175, 55, 0.4);
        color: #fff;
        border-top-right-radius: 3px;
      }
      .reel-msg-admin {
        align-self: flex-start;
        background: rgba(46, 213, 115, 0.08);
        border: 1px solid rgba(46, 213, 115, 0.35);
        color: #fff;
        border-top-left-radius: 3px;
      }
      .reel-msg-admin-tag {
        display: inline-block;
        font-size: 0.68rem;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.06em;
        color: #2ed573;
        margin-bottom: 4px;
      }

      /* Formatting inside AI messages */
      .reel-msg-ai p { margin: 0 0 6px; }
      .reel-msg-ai p:last-child { margin-bottom: 0; }
      .reel-msg-ai strong { color: #D4AF37; }
      .reel-msg-ai ul { margin: 4px 0 6px 16px; padding: 0; }
      .reel-msg-ai li { margin-bottom: 4px; }
      .reel-msg-ai a {
        color: #D4AF37;
        text-decoration: underline;
        font-weight: 600;
      }
      .reel-msg-ai a:hover { color: #ffe082; }

      /* Quick Suggested Prompts */
      .reel-ai-chips {
        padding: 8px 14px;
        display: flex;
        gap: 6px;
        overflow-x: auto;
        white-space: nowrap;
        border-top: 1px solid rgba(255, 255, 255, 0.05);
        background: rgba(0, 0, 0, 0.15);
      }
      .reel-ai-chips::-webkit-scrollbar { display: none; }
      .reel-ai-chip {
        padding: 6px 12px;
        border-radius: 999px;
        background: rgba(255, 255, 255, 0.04);
        border: 1px solid rgba(212, 175, 55, 0.25);
        color: rgba(255, 255, 255, 0.82);
        font-size: 0.72rem;
        font-weight: 500;
        cursor: pointer;
        transition: all 0.2s;
        flex-shrink: 0;
      }
      .reel-ai-chip:hover {
        background: rgba(212, 175, 55, 0.15);
        border-color: #D4AF37;
        color: #FFD700;
      }

      /* Typing Indicator */
      .reel-ai-typing {
        display: none;
        align-self: flex-start;
        padding: 8px 14px;
        margin: 0 14px 8px;
        background: rgba(255, 255, 255, 0.03);
        border: 1px solid rgba(212, 175, 55, 0.2);
        border-radius: 12px;
        border-top-left-radius: 3px;
        gap: 4px;
        align-items: center;
      }
      .reel-ai-typing-dot {
        width: 5px;
        height: 5px;
        background: #D4AF37;
        border-radius: 50%;
        animation: reelTyping 1.2s infinite ease-in-out;
      }
      .reel-ai-typing-dot:nth-child(2) { animation-delay: 0.18s; }
      .reel-ai-typing-dot:nth-child(3) { animation-delay: 0.36s; }
      @keyframes reelTyping {
        0%, 80%, 100% { transform: scale(0.6); opacity: 0.4; }
        40% { transform: scale(1.1); opacity: 1; }
      }

      /* Input Area */
      .reel-ai-input-area {
        padding: 12px 14px;
        background: rgba(0, 0, 0, 0.35);
        border-top: 1px solid rgba(212, 175, 55, 0.18);
        display: flex;
        align-items: center;
        gap: 8px;
      }
      .reel-ai-input {
        flex: 1;
        background: rgba(255, 255, 255, 0.04);
        border: 1px solid rgba(255, 255, 255, 0.12);
        border-radius: 10px;
        padding: 10px 14px;
        color: #fff;
        font-size: 0.84rem;
        outline: none;
        font-family: inherit;
        transition: border-color 0.2s;
      }
      .reel-ai-input:focus {
        border-color: #D4AF37;
      }
      .reel-ai-send-btn {
        width: 38px;
        height: 38px;
        border-radius: 10px;
        background: linear-gradient(135deg, #D4AF37 0%, #AA771C 100%);
        border: none;
        color: #0b0b0d;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        transition: all 0.2s;
        flex-shrink: 0;
      }
      .reel-ai-send-btn:hover {
        transform: scale(1.05);
      }
      .reel-ai-send-btn.is-stop {
        background: rgba(239, 68, 68, 0.18);
        border: 1px solid rgba(239, 68, 68, 0.65);
        color: #f87171;
      }
      .reel-ai-send-btn.is-stop:hover {
        background: rgba(239, 68, 68, 0.3);
        color: #fff;
      }
      .reel-ai-stop-pill {
        background: rgba(239, 68, 68, 0.12);
        border: 1px solid rgba(239, 68, 68, 0.4);
        color: #fca5a5;
        cursor: pointer;
        padding: 5px 10px;
        min-height: 32px;
        border-radius: 999px;
        font-size: 0.7rem;
        font-weight: 600;
        letter-spacing: 0.04em;
        display: inline-flex;
        align-items: center;
        gap: 5px;
        transition: all 0.2s;
      }
      .reel-ai-stop-pill:hover {
        background: rgba(239, 68, 68, 0.25);
        border-color: #ef4444;
        color: #fff;
      }
      .reel-ai-send-btn:disabled {
        opacity: 0.45;
        cursor: not-allowed;
      }

      /* Inline Post-Help Google Review Card */
      .reel-review-prompt-card {
        align-self: stretch;
        background: linear-gradient(155deg, rgba(212, 175, 55, 0.16), rgba(14, 14, 18, 0.96));
        border: 1px solid rgba(212, 175, 55, 0.42);
        border-radius: 14px;
        padding: 13px 14px;
        color: #fff;
        font-size: 0.8rem;
        display: flex;
        flex-direction: column;
        gap: 9px;
        animation: reelMsgIn 0.25s ease;
      }
      .reel-review-stars {
        display: flex;
        gap: 6px;
        align-items: center;
      }
      .reel-review-star-btn {
        background: rgba(255, 255, 255, 0.05);
        border: 1px solid rgba(212, 175, 55, 0.25);
        color: rgba(255, 255, 255, 0.45);
        width: 30px;
        height: 30px;
        border-radius: 8px;
        font-size: 1rem;
        cursor: pointer;
        transition: all 0.15s;
      }
      .reel-review-star-btn.is-active {
        background: rgba(212, 175, 55, 0.22);
        border-color: #FFD700;
        color: #FFD700;
      }
      .reel-review-card-input, .reel-review-card-textarea {
        width: 100%;
        background: rgba(0, 0, 0, 0.35);
        border: 1px solid rgba(212, 175, 55, 0.24);
        border-radius: 8px;
        padding: 7px 10px;
        color: #fff;
        font-family: inherit;
        font-size: 0.78rem;
        outline: none;
      }
      .reel-review-card-input:focus, .reel-review-card-textarea:focus {
        border-color: #FFD700;
      }
      .reel-review-card-actions {
        display: flex;
        gap: 7px;
        flex-wrap: wrap;
      }
      .reel-review-submit-btn {
        flex: 1;
        min-width: 145px;
        padding: 8px 12px;
        border-radius: 9px;
        border: none;
        background: linear-gradient(135deg, #FFD700 0%, #D4AF37 100%);
        color: #0B0B0B;
        font-weight: 700;
        font-size: 0.75rem;
        cursor: pointer;
      }
      .reel-review-google-btn {
        padding: 8px 11px;
        border-radius: 9px;
        border: 1px solid rgba(212, 175, 55, 0.38);
        background: rgba(255, 255, 255, 0.05);
        color: #FFD700;
        font-weight: 600;
        font-size: 0.74rem;
        text-decoration: none;
        display: inline-flex;
        align-items: center;
      }

      /* Mobile responsiveness */
      @media (max-width: 600px) {
        .reel-ai-trigger {
          bottom: 18px;
          left: 18px;
          padding: 12px;
          border-radius: 50%;
          min-width: 44px;
          min-height: 44px;
        }
        .reel-ai-trigger-text { display: none; }
        .reel-ai-trigger-badge { display: none; }
        .reel-ai-window {
          left: 12px;
          right: 12px;
          bottom: 76px;
          width: auto;
          max-width: none;
          height: calc(100vh - 100px);
        }
      }
    `;
    document.head.appendChild(style);
  }

  function injectWidget() {
    if (document.getElementById('reel-ai-widget-wrap')) return;

    const wrap = document.createElement('div');
    wrap.id = 'reel-ai-widget-wrap';
    wrap.innerHTML = `
      <!-- Floating Trigger Button -->
      <button class="reel-ai-trigger" id="reel-ai-trigger-btn" aria-label="Open REEL AI">
        <div class="reel-ai-trigger-sparkle">
          <svg viewBox="0 0 24 24" fill="currentColor" width="20" height="20">
            <path d="M12 2L14.4 8.6L21 11L14.4 13.4L12 20L9.6 13.4L3 11L9.6 8.6L12 2Z"/>
          </svg>
        </div>
        <span class="reel-ai-trigger-text">REEL AI</span>
        <span class="reel-ai-trigger-badge"></span>
      </button>

      <!-- Chat Window -->
      <div class="reel-ai-window" id="reel-ai-chat-window" role="dialog" aria-modal="true" aria-label="REEL AI">
        <!-- Header -->
        <div class="reel-ai-header">
          <div class="reel-ai-header-left">
            <div class="reel-ai-avatar">
              <svg viewBox="0 0 24 24" fill="currentColor" width="20" height="20">
                <path d="M5 16L3 5L8.5 10L12 4L15.5 10L21 5L19 16H5M19 19C19 19.6 18.6 20 18 20H6C5.4 20 5 19.6 5 19V18H19V19Z"/>
              </svg>
            </div>
            <div class="reel-ai-header-info">
              <h4>REEL AI</h4>
              <p><span class="status-dot"></span> Online • Executive Assistant</p>
            </div>
          </div>
          <div class="reel-ai-header-actions">
            <button class="reel-ai-stop-pill" id="reel-ai-stop-convo-btn" aria-label="Stop Conversation" title="Stop &amp; End Conversation">
              <svg viewBox="0 0 24 24" fill="currentColor" width="11" height="11"><rect x="5" y="5" width="14" height="14" rx="2"/></svg>
              <span>End</span>
            </button>
            <button class="reel-ai-icon-btn" id="reel-ai-reset-btn" aria-label="Start New Chat" title="New Chat">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16">
                <polyline points="1 4 1 10 7 10"></polyline>
                <path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"></path>
              </svg>
            </button>
            <button class="reel-ai-icon-btn" id="reel-ai-close-btn" aria-label="Close Chat" title="Close">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="18" height="18">
                <line x1="18" y1="6" x2="6" y2="18"></line>
                <line x1="6" y1="6" x2="18" y2="18"></line>
              </svg>
            </button>
          </div>
        </div>

        <div class="reel-ai-body">
          <div class="reel-ai-chat-view" id="reel-ai-chat-view">
            <div class="reel-ai-messages" id="reel-ai-messages-list"></div>

            <div class="reel-ai-typing" id="reel-ai-typing">
              <span class="reel-ai-typing-dot"></span>
              <span class="reel-ai-typing-dot"></span>
              <span class="reel-ai-typing-dot"></span>
            </div>

            <!-- Quick Prompts Chips -->
            <div class="reel-ai-chips">
              <button type="button" class="reel-ai-chip" data-prompt="What properties are currently available?">🏡 Properties</button>
              <button type="button" class="reel-ai-chip" data-prompt="What cars does REEL Auto Centre currently have and how does financing work?">🏎️ Auto & Financing</button>
              <button type="button" class="reel-ai-chip" data-prompt="What products and services does REEL Tech Hub offer?">💻 Tech Hub</button>
              <button type="button" class="reel-ai-chip" data-prompt="What services, hours, and location does REEL Global Palace have?">✨ Global Palace</button>
              <button type="button" class="reel-ai-chip" data-prompt="How can I contact or visit REEL?">📞 Contact REEL</button>
              <button type="button" class="reel-ai-chip" id="reel-ai-review-chip" style="border-color:rgba(255,215,0,0.45);color:#FFD700;">⭐ Leave a Review</button>
            </div>

            <!-- Input Bar -->
            <div class="reel-ai-input-area">
              <input type="text" class="reel-ai-input" id="reel-ai-user-input" placeholder="Ask anything about REEL..." autocomplete="off" />
              <button class="reel-ai-send-btn" id="reel-ai-send-btn" aria-label="Send Message">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" width="16" height="16">
                  <line x1="22" y1="2" x2="11" y2="13"></line>
                  <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(wrap);
  }

  function createWelcomeHistory() {
    return [
      {
        sender: 'ai',
        text: 'Welcome to **Royalty Executive Empire Limited (REEL)**.\n\nAsk me anything about **REEL Tech Hub**, **REEL Auto Centre**, **REEL Properties**, **REEL Global Palace**, pricing/financing estimates, or how to reach our team.',
        timestamp: Date.now()
      }
    ];
  }

  function newSessionObject() {
    return {
      id: 'chat_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7),
      clientName: 'Website Visitor',
      clientEmail: '',
      clientPhone: '',
      division: 'General',
      createdAt: new Date().toISOString()
    };
  }

  function restoreOrCreateSession() {
    try {
      const stored = localStorage.getItem('reel_ai_session') || sessionStorage.getItem('reel_ai_session');
      if (stored) currentSession = JSON.parse(stored);

      const storedMsgs = localStorage.getItem('reel_ai_messages') || sessionStorage.getItem('reel_ai_messages');
      if (storedMsgs) {
        const parsed = JSON.parse(storedMsgs);
        if (Array.isArray(parsed) && parsed.length > 0) chatHistory = parsed;
      }
    } catch (e) {
      console.warn('Could not restore AI session:', e);
    }

    if (!currentSession) {
      currentSession = newSessionObject();
      persistSessionLocal();
    }
    if (!chatHistory.length) {
      chatHistory = createWelcomeHistory();
    }

    renderMessages();
  }

  function persistSessionLocal() {
    try {
      const s = JSON.stringify(currentSession);
      localStorage.setItem('reel_ai_session', s);
      sessionStorage.setItem('reel_ai_session', s);
    } catch (_) {}
  }

  function persistMessagesLocal() {
    try {
      const m = JSON.stringify(chatHistory.slice(-30));
      localStorage.setItem('reel_ai_messages', m);
      sessionStorage.setItem('reel_ai_messages', m);
    } catch (_) {}
  }

  function bindEvents() {
    const triggerBtn = document.getElementById('reel-ai-trigger-btn');
    const closeBtn = document.getElementById('reel-ai-close-btn');
    const resetBtn = document.getElementById('reel-ai-reset-btn');
    const stopConvoBtn = document.getElementById('reel-ai-stop-convo-btn');
    const windowEl = document.getElementById('reel-ai-chat-window');
    const sendBtn = document.getElementById('reel-ai-send-btn');
    const inputEl = document.getElementById('reel-ai-user-input');

    if (triggerBtn) {
      triggerBtn.addEventListener('click', () => {
        windowEl.classList.toggle('is-open');
        if (windowEl.classList.contains('is-open')) {
          loadLiveCatalogContext();
          attachFirebaseListener();
          setTimeout(() => inputEl && inputEl.focus(), 180);
        }
      });
    }

    if (closeBtn) {
      closeBtn.addEventListener('click', () => {
        windowEl.classList.remove('is-open');
      });
    }

    if (stopConvoBtn) {
      stopConvoBtn.addEventListener('click', stopConversation);
    }

    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        if (isGenerating) stopGeneration();
        currentSession = newSessionObject();
        chatHistory = createWelcomeHistory();
        persistSessionLocal();
        persistMessagesLocal();
        renderMessages();
        attachFirebaseListener();
        if (inputEl) inputEl.focus();
      });
    }

    if (sendBtn) {
      sendBtn.addEventListener('click', () => {
        if (isGenerating) {
          stopGeneration();
        } else {
          handleSendMessage();
        }
      });
    }

    if (inputEl) {
      inputEl.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
          e.preventDefault();
          handleSendMessage();
        }
      });
    }

    document.querySelectorAll('.reel-ai-chip').forEach(chip => {
      chip.addEventListener('click', () => {
        if (chip.id === 'reel-ai-review-chip') {
          showInlineReviewPrompt(true);
          return;
        }
        const prompt = chip.getAttribute('data-prompt');
        if (prompt && inputEl) {
          inputEl.value = prompt;
          handleSendMessage();
        }
      });
    });
  }

  // Slug helper for direct /article/<slug>/ links
  function slugify(text) {
    return String(text || '')
      .toLowerCase()
      .trim()
      .replace(/&+/g, 'and')
      .replace(/[^\w\s-]/g, '')
      .replace(/[\s_-]+/g, '-')
      .replace(/^-+|-+$/g, '');
  }

  // Preload and cache live Firestore catalog (5 min TTL)
  function loadLiveCatalogContext() {
    if (liveCatalogContext) return Promise.resolve(liveCatalogContext);
    if (catalogLoadPromise) return catalogLoadPromise;

    try {
      const cachedRaw = sessionStorage.getItem(CATALOG_CACHE_KEY);
      if (cachedRaw) {
        const cached = JSON.parse(cachedRaw);
        if (cached && cached.ts && (Date.now() - cached.ts < CATALOG_TTL_MS) && cached.text) {
          liveCatalogContext = cached.text;
          return Promise.resolve(liveCatalogContext);
        }
      }
    } catch (_) {}

    const parseVal = (v) => {
      if (!v) return '';
      if (v.stringValue !== undefined) return v.stringValue;
      if (v.integerValue !== undefined) return v.integerValue;
      if (v.doubleValue !== undefined) return v.doubleValue;
      return '';
    };

    const fetchCol = async (col, size = 15) => {
      try {
        const res = await fetch(`${FIRESTORE_BASE}/${col}?pageSize=${size}`);
        if (!res.ok) return [];
        const data = await res.json();
        return (data.documents || []).map(d => d.fields || {});
      } catch {
        return [];
      }
    };

    catalogLoadPromise = Promise.all([
      fetchCol('auto_cars', 15),
      fetchCol('properties', 15),
      fetchCol('tech_products', 20),
      fetchCol('palace_services', 20),
      fetchCol('blogs', 10),
      fetch(CURATOR_POSTS_API).then(r => r.ok ? r.json() : null).catch(() => null)
    ]).then(([cars, props, tech, palace, blogs, curatorFeed]) => {
      const sections = [];

      if (curatorFeed && Array.isArray(curatorFeed.posts) && curatorFeed.posts.length) {
        const revs = curatorFeed.posts.slice(0, 5).map(p => {
          const rObj = Array.isArray(p.data) ? p.data.find(d => d.name === 'rating') : null;
          return `- ${p.user_full_name || 'Client'} (${rObj ? rObj.value : 5}★ on Google): "${(p.text || '').trim()}"`;
        }).join('\n');
        sections.push(`Verified Google Reviews (5.0★ rated on Google Maps — link: ${activeGoogleReviewUrl}):\n${revs}`);
      }

      if (cars.length) {
        const list = cars.map(f => {
          const name = parseVal(f.name) || parseVal(f.title);
          const ym = parseVal(f.yearMileage);
          const price = parseVal(f.price);
          const status = parseVal(f.status);
          const specs = parseVal(f.specs);
          return `- ${name}${ym ? ` (${ym})` : ''}${price ? ` | Price: ${price}` : ''}${status ? ` [${status}]` : ''}${specs ? ` — ${specs.slice(0, 70)}` : ''}`;
        }).filter(Boolean).join('\n');
        if (list) sections.push(`REEL Auto Live Inventory (https://reelauto.reelholding.com.ng/inventory):\n${list}`);
      }

      if (props.length) {
        const list = props.map(f => {
          const title = parseVal(f.title) || parseVal(f.name);
          const loc = parseVal(f.location);
          const price = parseVal(f.price);
          const type = parseVal(f.type);
          const status = parseVal(f.status);
          const beds = parseVal(f.bedrooms);
          return `- ${title}${loc ? ` — ${loc}` : ''}${beds ? ` (${beds} beds)` : ''}${type ? ` [${type}]` : ''}${price ? ` | ${price}` : ''}${status ? ` (${status})` : ''}`;
        }).filter(Boolean).join('\n');
        if (list) sections.push(`REEL Properties Live Listings (https://reelproperties.reelholding.com.ng/homes):\n${list}`);
      }

      if (tech.length) {
        const list = tech.map(f => {
          const name = parseVal(f.name);
          const cat = parseVal(f.category);
          const price = parseVal(f.price);
          const status = parseVal(f.status);
          const specs = parseVal(f.specs);
          return `- ${name}${cat ? ` [${cat}]` : ''}${price ? ` | ${price}` : ''}${status ? ` (${status})` : ''}${specs ? ` — ${specs.slice(0, 60)}` : ''}`;
        }).filter(Boolean).join('\n');
        if (list) sections.push(`REEL Tech Hub Live Shop (https://reeltech.reelholding.com.ng/shop):\n${list}`);
      }

      if (palace.length) {
        const list = palace.map(f => {
          const name = parseVal(f.name) || parseVal(f.title);
          const cat = parseVal(f.category);
          const price = parseVal(f.price);
          const dur = parseVal(f.duration);
          return `- ${name}${cat ? ` [${cat}]` : ''}${price ? ` | ${price}` : ''}${dur ? ` (${dur})` : ''}`;
        }).filter(Boolean).join('\n');
        if (list) sections.push(`REEL Global Palace Live Service Menu (https://reelglobal.reelholding.com.ng):\n${list}`);
      }

      if (blogs.length) {
        const list = blogs.map(f => {
          const title = parseVal(f.title);
          const cat = parseVal(f.category);
          if (!title) return '';
          return `- ${title}${cat ? ` [${cat}]` : ''} -> https://reelholding.com.ng/article/${slugify(title)}/`;
        }).filter(Boolean).join('\n');
        if (list) sections.push(`Recent News & Articles:\n${list}`);
      }

      if (sections.length) {
        liveCatalogContext = '\n\nLIVE DATABASE CATALOG:\n' + sections.join('\n\n');
        try {
          sessionStorage.setItem(CATALOG_CACHE_KEY, JSON.stringify({ ts: Date.now(), text: liveCatalogContext }));
        } catch (_) {}
      }
      return liveCatalogContext;
    }).catch(() => liveCatalogContext);

    return catalogLoadPromise;
  }

  function getCurrentPageContext() {
    const path = window.location.pathname || '/';
    const title = document.title || '';
    const h1 = document.querySelector('h1');
    const h1Text = h1 ? h1.textContent.replace(/\s+/g, ' ').trim().slice(0, 120) : '';
    return `\n\nCURRENT VISITOR CONTEXT:\n- Page URL Path: ${path}\n- Page Title: ${title}${h1Text ? `\n- Page Heading: ${h1Text}` : ''}`;
  }

  function renderMessages() {
    const container = document.getElementById('reel-ai-messages-list');
    if (!container) return;

    const existingReviewCard = document.getElementById('reel-ai-review-card');
    container.innerHTML = chatHistory.map((m, idx) => renderSingleBubble(m, idx)).join('');
    if (existingReviewCard) container.appendChild(existingReviewCard);
    container.scrollTop = container.scrollHeight;
    persistMessagesLocal();
  }

  function showInlineReviewPrompt(force = false) {
    if (!force && reviewPromptShownInSession) return;
    const container = document.getElementById('reel-ai-messages-list');
    if (!container) return;
    if (document.getElementById('reel-ai-review-card')) {
      document.getElementById('reel-ai-review-card').scrollIntoView({ behavior: 'smooth', block: 'end' });
      return;
    }
    reviewPromptShownInSession = true;
    let selectedStars = 5;

    const card = document.createElement('div');
    card.id = 'reel-ai-review-card';
    card.className = 'reel-review-prompt-card';
    card.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
        <strong style="color:#FFD700;font-size:0.84rem;">How was REEL's assistance today?</strong>
        <button type="button" id="reel-rev-dismiss" style="background:none;border:none;color:rgba(255,255,255,0.55);cursor:pointer;font-size:1rem;">&times;</button>
      </div>
      <div class="reel-review-stars" id="reel-ai-star-row">
        ${[1, 2, 3, 4, 5].map(n => `<button type="button" class="reel-review-star-btn is-active" data-star="${n}">&#9733;</button>`).join('')}
        <span id="reel-ai-star-label" style="font-size:0.72rem;color:#FFD700;margin-left:4px;font-weight:600;">5 / 5</span>
      </div>
      <input type="text" id="reel-ai-rev-name" class="reel-review-card-input" placeholder="Your Name (e.g. Chinedu O.)" value="${escapeHtml(currentSession?.clientName && currentSession.clientName !== 'Website Visitor' ? currentSession.clientName : '')}" />
      <textarea id="reel-ai-rev-text" class="reel-review-card-textarea" rows="2" placeholder="Share a quick word about your REEL experience..."></textarea>
      <div id="reel-ai-rev-status" style="display:none;font-size:0.74rem;color:#6EE7B7;"></div>
      <div class="reel-review-card-actions">
        <button type="button" id="reel-ai-rev-submit" class="reel-review-submit-btn">Save &amp; Post on Google &rarr;</button>
        <a href="${escapeHtml(activeGoogleReviewUrl)}" id="reel-ai-rev-google-direct" target="_blank" rel="noopener noreferrer" class="reel-review-google-btn">Google &nearr;</a>
      </div>
    `;

    card.querySelector('#reel-rev-dismiss').addEventListener('click', () => card.remove());
    const starBtns = card.querySelectorAll('.reel-review-star-btn');
    const starLbl = card.querySelector('#reel-ai-star-label');
    starBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        selectedStars = Number(btn.dataset.star) || 5;
        starBtns.forEach(b => b.classList.toggle('is-active', Number(b.dataset.star) <= selectedStars));
        if (starLbl) starLbl.textContent = `${selectedStars} / 5`;
      });
    });

    card.querySelector('#reel-ai-rev-submit').addEventListener('click', async () => {
      const nameVal = (card.querySelector('#reel-ai-rev-name').value || '').trim() || 'REEL Client';
      const textVal = (card.querySelector('#reel-ai-rev-text').value || '').trim();
      const statusEl = card.querySelector('#reel-ai-rev-status');
      const submitBtn = card.querySelector('#reel-ai-rev-submit');
      if (!textVal) {
        statusEl.style.display = 'block';
        statusEl.style.color = '#FCA5A5';
        statusEl.textContent = 'Please type a brief review first, or click Google ↗.';
        return;
      }

      submitBtn.disabled = true;
      submitBtn.textContent = 'Saving...';

      const nowIso = new Date().toISOString();
      const createdAt = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
      try {
        if (window.db) {
          await window.db.collection('reviews').add({
            name: nameVal,
            role: 'REEL AI Verified Visitor',
            division: currentSession?.division && currentSession.division !== 'General' ? currentSession.division : 'General Empire Holding',
            rating: selectedStars,
            review: textVal,
            status: 'pending',
            featured: false,
            source: 'reel-ai',
            createdAt,
            timestamp: firebase.firestore.FieldValue.serverTimestamp()
          });
        } else {
          await fetch(`${FIRESTORE_BASE}/reviews`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              fields: {
                name: { stringValue: nameVal },
                role: { stringValue: 'REEL AI Verified Visitor' },
                division: { stringValue: 'General Empire Holding' },
                rating: { integerValue: String(selectedStars) },
                review: { stringValue: textVal },
                status: { stringValue: 'pending' },
                featured: { booleanValue: false },
                source: { stringValue: 'reel-ai' },
                createdAt: { stringValue: createdAt },
                timestamp: { timestampValue: nowIso }
              }
            })
          });
        }

        if (selectedStars >= 4 && navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(textVal).catch(() => {});
        }

        statusEl.style.display = 'block';
        statusEl.style.color = '#6EE7B7';
        statusEl.innerHTML = selectedStars >= 4
          ? 'Saved! Your review text is copied — opening REEL on Google so you can paste &amp; post.'
          : 'Thank you! Your feedback has been saved for REEL leadership.';
        submitBtn.textContent = selectedStars >= 4 ? 'Opened Google Reviews ✓' : 'Feedback Saved ✓';

        if (selectedStars >= 4) {
          window.open(activeGoogleReviewUrl, '_blank', 'noopener,noreferrer');
        }
      } catch (err) {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Save & Post on Google →';
        statusEl.style.display = 'block';
        statusEl.style.color = '#FCA5A5';
        statusEl.textContent = 'Could not save right now — click Google ↗ to review directly.';
      }
    });

    container.appendChild(card);
    container.scrollTop = container.scrollHeight;
  }

  function renderSingleBubble(m, idx) {
    if (m.sender === 'user') {
      return `<div class="reel-msg reel-msg-user" data-msg-idx="${idx}">${escapeHtml(m.text)}</div>`;
    } else if (m.sender === 'admin') {
      return `
        <div class="reel-msg reel-msg-admin" data-msg-idx="${idx}">
          <span class="reel-msg-admin-tag">🛡️ REEL Executive Team</span>
          <div>${formatMarkdown(m.text)}</div>
        </div>
      `;
    }
    return `<div class="reel-msg reel-msg-ai" data-msg-idx="${idx}">${formatMarkdown(m.text)}</div>`;
  }

  function extractContactFromMessage(text) {
    if (!currentSession) return;
    let updated = false;
    const emailMatch = text.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i);
    if (emailMatch) {
      currentSession.clientEmail = emailMatch[0];
      updated = true;
    }
    const phoneMatch = text.match(/(?:\+?\d[\d\s-]{7,15}\d)/);
    if (phoneMatch) {
      currentSession.clientPhone = phoneMatch[0].trim();
      updated = true;
    }
    const nameMatch = text.match(/(?:my name is|i am|i'm|call me)\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+){0,2})/i);
    if (nameMatch && nameMatch[1]) {
      currentSession.clientName = nameMatch[1].trim();
      updated = true;
    }
    if (updated) persistSessionLocal();
  }

  const SEND_ICON_SVG = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" width="16" height="16"><line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg>`;
  const STOP_ICON_SVG = `<svg viewBox="0 0 24 24" fill="currentColor" width="14" height="14"><rect x="5" y="5" width="14" height="14" rx="2"></rect></svg>`;

  function setGeneratingUI(active) {
    const sendBtn = document.getElementById('reel-ai-send-btn');
    if (!sendBtn) return;
    if (active) {
      sendBtn.classList.add('is-stop');
      sendBtn.setAttribute('aria-label', 'Stop response');
      sendBtn.setAttribute('title', 'Stop response');
      sendBtn.innerHTML = STOP_ICON_SVG;
    } else {
      sendBtn.classList.remove('is-stop');
      sendBtn.setAttribute('aria-label', 'Send Message');
      sendBtn.setAttribute('title', 'Send');
      sendBtn.innerHTML = SEND_ICON_SVG;
    }
  }

  function stopGeneration() {
    if (activeAbortController) {
      try { activeAbortController.abort(); } catch (_) {}
      activeAbortController = null;
    }
    showTyping(false);
    setGeneratingUI(false);
  }

  function stopConversation() {
    stopGeneration();
    if (unsubscribeChat) {
      try { unsubscribeChat(); } catch (_) {}
      unsubscribeChat = null;
    }

    // Mark current session closed in Firestore if visitor had sent at least 1 message
    const hadUserMsgs = chatHistory.some(m => m.sender === 'user');
    if (hadUserMsgs && currentSession) {
      saveChatToFirestore(false, '', 'stopped');
    }

    try {
      localStorage.removeItem('reel_ai_session');
      localStorage.removeItem('reel_ai_messages');
      sessionStorage.removeItem('reel_ai_session');
      sessionStorage.removeItem('reel_ai_messages');
    } catch (_) {}

    currentSession = newSessionObject();
    chatHistory = [
      {
        sender: 'ai',
        text: 'Conversation ended. Whenever you\'re ready, type a new question below to start a fresh chat.',
        timestamp: Date.now()
      }
    ];
    persistSessionLocal();
    persistMessagesLocal();
    renderMessages();
    attachFirebaseListener();
    const inputEl = document.getElementById('reel-ai-user-input');
    if (inputEl) inputEl.focus();
  }

  async function handleSendMessage() {
    if (isGenerating) return;
    const inputEl = document.getElementById('reel-ai-user-input');
    const text = inputEl ? inputEl.value.trim() : '';
    if (!text) return;

    inputEl.value = '';
    setGeneratingUI(true);

    extractContactFromMessage(text);

    chatHistory.push({
      sender: 'user',
      text: text,
      timestamp: Date.now()
    });
    renderMessages();

    const lower = text.toLowerCase();
    const explicitHumanRequest = lower.includes('speak to human') ||
      lower.includes('call me') ||
      lower.includes('talk to a person') ||
      lower.includes('speak to management') ||
      lower.includes('contact me directly');

    // Sync visitor message to Admin Office immediately (do not wait for Gemini stream to finish)
    saveChatToFirestore(explicitHumanRequest, 'Client inquiry', explicitHumanRequest ? 'escalated' : 'active');

    showTyping(true);

    // Wait briefly (max 400ms) for preloaded catalog if still finishing
    await Promise.race([
      loadLiveCatalogContext(),
      new Promise(r => setTimeout(r, 400))
    ]);

    try {
      isGenerating = true;
      activeAbortController = new AbortController();
      activeStreamPartial = '';
      const aiIdx = chatHistory.length;

      const onStreamChunk = (partial) => {
        showTyping(false);
        activeStreamPartial = partial;
        const cleanLive = partial.replace(/\[ESCALATE:[^\]]*\]?/gi, '').trim();
        updateOrAppendStreamingBubble(aiIdx, cleanLive);
      };

      const fullReply = await callGeminiAI(onStreamChunk, activeAbortController.signal);
      showTyping(false);

      let cleanReply = fullReply;
      let isEscalated = explicitHumanRequest;
      let escalationReason = 'Client requested follow-up';

      const tagMatch = fullReply.match(/\[ESCALATE:\s*([^\]]+)\]/i);
      if (tagMatch) {
        isEscalated = true;
        escalationReason = tagMatch[1].trim();
        cleanReply = fullReply.replace(/\[ESCALATE:\s*[^\]]+\]/gi, '').trim();
      }

      chatHistory.push({
        sender: 'ai',
        text: cleanReply,
        timestamp: Date.now()
      });
      renderMessages();

      saveChatToFirestore(isEscalated, escalationReason);

      const userTurnCount = chatHistory.filter(m => m.sender === 'user').length;
      const closingCue = /\b(thanks|thank you|appreciate|awesome|helpful|great help|perfect|god bless|cheers)\b/i.test(text);
      if (closingCue && userTurnCount >= 2 && !isEscalated) {
        setTimeout(() => showInlineReviewPrompt(false), 600);
      }
    } catch (err) {
      showTyping(false);
      if (err && err.name === 'AbortError') {
        const partialClean = (activeStreamPartial || '').replace(/\[ESCALATE:[^\]]*\]?/gi, '').trim();
        if (partialClean) {
          chatHistory.push({
            sender: 'ai',
            text: `${partialClean}\n\n*(Response stopped)*`,
            timestamp: Date.now()
          });
          renderMessages();
          saveChatToFirestore(false);
        } else {
          renderMessages();
        }
      } else {
        console.error('Gemini AI call failed:', err);
        const fallbackReply = 'Thank you for your message. Please reach our team directly on WhatsApp at **+234 806 702 9444**, email **royaltyexecutiveempire@gmail.com**, or visit [Contact Us](https://reelholding.com.ng/contact.html).';
        chatHistory.push({
          sender: 'ai',
          text: fallbackReply,
          timestamp: Date.now()
        });
        renderMessages();
        saveChatToFirestore(true, 'AI Service Fallback');
      }
    } finally {
      isGenerating = false;
      activeAbortController = null;
      activeStreamPartial = '';
      setGeneratingUI(false);
      if (inputEl) inputEl.focus();
    }
  }

  function updateOrAppendStreamingBubble(idx, text) {
    const container = document.getElementById('reel-ai-messages-list');
    if (!container) return;
    let bubble = container.querySelector(`[data-stream-idx="${idx}"]`);
    if (!bubble) {
      bubble = document.createElement('div');
      bubble.className = 'reel-msg reel-msg-ai';
      bubble.setAttribute('data-stream-idx', String(idx));
      container.appendChild(bubble);
    }
    bubble.innerHTML = formatMarkdown(text || '...');
    container.scrollTop = container.scrollHeight;
  }

  function showTyping(show) {
    const typing = document.getElementById('reel-ai-typing');
    const container = document.getElementById('reel-ai-messages-list');
    if (typing) typing.style.display = show ? 'flex' : 'none';
    if (container && show) container.scrollTop = container.scrollHeight;
  }

  async function callGeminiAI(onChunk, signal) {
    const formattedHistory = chatHistory.slice(-10).map(m => ({
      role: m.sender === 'user' ? 'user' : 'model',
      parts: [{ text: m.text }]
    }));

    // Try streaming primary model first for fast TTFT, fallback to standard JSON / fallback model
    try {
      return await executeGeminiStream(PRIMARY_MODEL, formattedHistory, onChunk, signal);
    } catch (e1) {
      if (e1 && e1.name === 'AbortError') throw e1;
      console.warn(`Stream ${PRIMARY_MODEL} failed, trying standard ${PRIMARY_MODEL}:`, e1);
      try {
        return await executeGeminiStandard(PRIMARY_MODEL, formattedHistory, signal);
      } catch (e2) {
        if (e2 && e2.name === 'AbortError') throw e2;
        console.warn(`Standard ${PRIMARY_MODEL} failed, trying fallback ${FALLBACK_MODEL}:`, e2);
        return await executeGeminiStandard(FALLBACK_MODEL, formattedHistory, signal);
      }
    }
  }

  function buildGeminiPayload(contents) {
    return {
      systemInstruction: {
        parts: [{ text: REEL_BASE_KNOWLEDGE + getCurrentPageContext() + liveCatalogContext }]
      },
      contents: contents,
      generationConfig: {
        maxOutputTokens: 700,
        temperature: 0.55
      }
    };
  }

  async function executeGeminiStream(modelName, contents, onChunk, signal) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:streamGenerateContent?alt=sse`;
    const res = await fetch(url, {
      method: 'POST',
      signal: signal,
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': GEMINI_API_KEY
      },
      body: JSON.stringify(buildGeminiPayload(contents))
    });

    if (!res.ok || !res.body) {
      throw new Error(`Stream error [${res.status}]`);
    }

    const reader = res.body.getReader();
    const decoder = new TextDecoder('utf-8');
    let buffer = '';
    let accumulated = '';

    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });

      const lines = buffer.split('\n');
      buffer = lines.pop() || '';

      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed.startsWith('data:')) continue;
        const jsonStr = trimmed.slice(5).trim();
        if (!jsonStr || jsonStr === '[DONE]') continue;
        try {
          const parsed = JSON.parse(jsonStr);
          const partText = parsed?.candidates?.[0]?.content?.parts?.[0]?.text || '';
          if (partText) {
            accumulated += partText;
            if (typeof onChunk === 'function') onChunk(accumulated);
          }
        } catch (_) {}
      }
    }

    if (!accumulated) throw new Error('Empty streamed response');
    return accumulated;
  }

  async function executeGeminiStandard(modelName, contents, signal) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent`;
    const res = await fetch(url, {
      method: 'POST',
      signal: signal,
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': GEMINI_API_KEY
      },
      body: JSON.stringify(buildGeminiPayload(contents))
    });

    if (!res.ok) {
      const errBody = await res.text();
      throw new Error(`Gemini API error [${res.status}]: ${errBody}`);
    }

    const data = await res.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (text) return text;
    throw new Error('Empty response from Gemini API');
  }

  function playClientAdminReplyChime() {
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      const ctx = new Ctx();
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(784, now);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(0.09, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.3);
    } catch (_) {}
  }

  function msgKey(m) {
    return `${m.sender || ''}|${Number(m.timestamp) || 0}|${String(m.text || '')}`;
  }

  function mergeIncomingMessages(remoteMsgs) {
    if (!Array.isArray(remoteMsgs) || remoteMsgs.length === 0) return false;
    const localKeys = new Set(chatHistory.map(msgKey));
    let addedAdmin = false;
    let changed = false;

    remoteMsgs.forEach((rm) => {
      if (!rm || !rm.text) return;
      const key = msgKey(rm);
      if (!localKeys.has(key)) {
        localKeys.add(key);
        chatHistory.push(rm);
        changed = true;
        if (rm.sender === 'admin') addedAdmin = true;
      }
    });

    if (changed) {
      chatHistory.sort((a, b) => (Number(a.timestamp) || 0) - (Number(b.timestamp) || 0));
      renderMessages();
      if (addedAdmin) {
        playClientAdminReplyChime();
        const w = document.getElementById('reel-ai-chat-window');
        if (w && !w.classList.contains('is-open')) w.classList.add('is-open');
      }
    }
    return changed;
  }

  async function saveChatToFirestore(isEscalated = false, reason = '', statusOverride = '') {
    if (!currentSession) return;

    const shouldNotify = isEscalated && escalationNotifiedSessionId !== currentSession.id;
    if (shouldNotify) escalationNotifiedSessionId = currentSession.id;

    const payload = {
      id: currentSession.id,
      clientName: currentSession.clientName || 'Website Visitor',
      clientEmail: currentSession.clientEmail || '',
      clientPhone: currentSession.clientPhone || '',
      division: currentSession.division || 'General',
      pagePath: window.location.pathname || '/',
      messages: chatHistory,
      updatedAt: Date.now(),
      lastMessage: chatHistory.length ? chatHistory[chatHistory.length - 1].text : '',
      status: statusOverride || (isEscalated ? 'escalated' : 'active')
    };

    if (isEscalated) {
      payload.escalated = true;
      payload.escalationReason = reason || 'Client requires follow-up';
      payload.escalatedAt = Date.now();
    }

    try {
      if (window.db) {
        if (shouldNotify) {
          await window.db.collection('notifications').add({
            title: `🚨 AI Inquiry: ${payload.clientName}`,
            message: `Topic: ${reason || 'Consultation'}${payload.clientEmail ? ` | Email: ${payload.clientEmail}` : ''}${payload.clientPhone ? ` | Phone: ${payload.clientPhone}` : ''}`,
            timestamp: Date.now(),
            type: 'escalation'
          });
        }
        // Pull latest remote admin messages before overwriting array so concurrent executive replies are never lost
        const docSnap = await window.db.collection('chats').doc(currentSession.id).get().catch(() => null);
        if (docSnap && docSnap.exists) {
          const remote = docSnap.data();
          if (Array.isArray(remote.messages)) {
            const adminMsgs = remote.messages.filter(m => m && m.sender === 'admin');
            if (adminMsgs.length) mergeIncomingMessages(adminMsgs);
            payload.messages = chatHistory;
          }
        }
        await window.db.collection('chats').doc(currentSession.id).set(payload, { merge: true });
      } else {
        // REST fallback for pages that don't load Firebase SDK
        const toFsVal = (val) => {
          if (typeof val === 'number') return { integerValue: String(Math.round(val)) };
          if (typeof val === 'boolean') return { booleanValue: val };
          if (Array.isArray(val)) {
            return {
              arrayValue: {
                values: val.map(item => ({
                  mapValue: {
                    fields: {
                      sender: { stringValue: String(item.sender || '') },
                      text: { stringValue: String(item.text || '') },
                      timestamp: { integerValue: String(Math.round(item.timestamp || 0)) }
                    }
                  }
                }))
              }
            };
          }
          return { stringValue: String(val ?? '') };
        };

        const fields = {};
        Object.keys(payload).forEach(k => { fields[k] = toFsVal(payload[k]); });

        await fetch(`${FIRESTORE_BASE}/chats/${encodeURIComponent(currentSession.id)}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ fields })
        });

        if (shouldNotify) {
          await fetch(`${FIRESTORE_BASE}/notifications`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              fields: {
                title: { stringValue: `🚨 AI Inquiry: ${payload.clientName}` },
                message: { stringValue: `Topic: ${reason || 'Consultation'}` },
                timestamp: { integerValue: String(Date.now()) },
                type: { stringValue: 'escalation' }
              }
            })
          });
        }
      }
    } catch (e) {
      console.warn('Could not sync chat to Firestore:', e);
    }
  }

  function attachFirebaseListener(retry = 8) {
    if (!currentSession) return;
    if (unsubscribeChat) { unsubscribeChat(); unsubscribeChat = null; }
    if (restPollTimer) { clearInterval(restPollTimer); restPollTimer = null; }

    if (window.db) {
      unsubscribeChat = window.db.collection('chats').doc(currentSession.id).onSnapshot(doc => {
        if (doc.exists) {
          const data = doc.data();
          if (Array.isArray(data.messages)) {
            mergeIncomingMessages(data.messages);
          }
          if (data.status === 'resolved' && chatHistory.some(m => m.sender === 'user')) {
            setTimeout(() => showInlineReviewPrompt(false), 450);
          }
        }
      }, () => {});
      return;
    }

    if (retry > 0) {
      setTimeout(() => attachFirebaseListener(retry - 1), 250);
      return;
    }

    // Fast REST fallback for pages without Firebase Compat SDK so executive replies appear live everywhere
    const pollRestChat = async () => {
      if (!currentSession) return;
      try {
        const res = await fetch(`${FIRESTORE_BASE}/chats/${encodeURIComponent(currentSession.id)}`, { cache: 'no-store' });
        if (!res.ok) return;
        const json = await res.json();
        const vals = json?.fields?.messages?.arrayValue?.values || [];
        const parsed = vals.map(v => {
          const f = v.mapValue?.fields || {};
          return {
            sender: f.sender?.stringValue || 'ai',
            text: f.text?.stringValue || '',
            timestamp: Number(f.timestamp?.integerValue || f.timestamp?.doubleValue || 0)
          };
        });
        mergeIncomingMessages(parsed);
      } catch (_) {}
    };
    pollRestChat();
    restPollTimer = setInterval(pollRestChat, 2500);
  }

  function formatMarkdown(text) {
    if (!text) return '';
    let html = escapeHtml(text);
    // Markdown links [label](https://...)
    html = html.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>');
    // Bare https URLs not already inside href="..."
    html = html.replace(/(^|[\s(>])(https?:\/\/[^\s<)]+)/g, '$1<a href="$2" target="_blank" rel="noopener noreferrer">$2</a>');
    html = html.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    html = html.replace(/\*([^*]+)\*/g, '<em>$1</em>');
    html = html.replace(/^\s*[-*]\s+(.+)$/gm, '<li>$1</li>');
    html = html.replace(/(?:<li>.*<\/li>\n?)+/g, match => `<ul>${match.replace(/\n/g, '')}</ul>`);
    html = html.replace(/\n\n+/g, '</p><p>').replace(/\n/g, '<br/>');
    return `<p>${html}</p>`;
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  window.reelAIChat = {
    open: () => {
      const w = document.getElementById('reel-ai-chat-window');
      const inputEl = document.getElementById('reel-ai-user-input');
      if (w) w.classList.add('is-open');
      loadLiveCatalogContext();
      attachFirebaseListener();
      setTimeout(() => inputEl && inputEl.focus(), 180);
    },
    close: () => {
      const w = document.getElementById('reel-ai-chat-window');
      if (w) w.classList.remove('is-open');
    }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
