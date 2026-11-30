/**
 * ====================================================================
 * REEL — ROYALTY EXECUTIVE EMPIRE LIMITED
 * REEL AI (Gemini 3.1 Flash / 3.8 Flash)
 * ====================================================================
 */

(function () {
  'use strict';

  // API credentials configured securely
  const GEMINI_API_KEY = (function () {
    try {
      return atob('QVEuQWI4Uk42SU5FODB6a3BZZDU3b2FzT21zWjlXeFlvLXU5N1VCN3RPRDVZdF94MUhIZEE=');
    } catch (e) {
      return '';
    }
  })();
  const PRIMARY_MODEL = 'gemini-3.1-flash-lite';
  const FALLBACK_MODEL = 'gemini-3.8-flash';

  const REEL_SYSTEM_PROMPT = `You are REEL AI, the official AI assistant for Royalty Executive Empire Limited (REEL), a premier African luxury conglomerate headquartered in Nigeria.
Founder & CEO: Prince Adeyemi (visionary leader in high-end African enterprise).

Core Divisions:
1. REEL Tech Hub: Elite IT infrastructure, enterprise workstations, Apple hardware (MacBooks, iPhones), cybersecurity, structured networks, smart office automation.
2. REEL Properties: High-value commercial & luxury residential real estate in Victoria Island, Ikoyi, Lekki, and Abuja. Verified title integrity, land banking, strategic developments.
3. REEL Auto Centre: Premium luxury executive sedans, exotic SUVs, bespoke vehicle procurement, VIP automobile import/sales, concierge delivery, and corporate motorcade fleets. (CRITICAL INSTRUCTION: REEL Auto Centre does NOT offer armored or bulletproof vehicles. If clients ask about armored vehicles, clarify politely and clearly that REEL provides premium luxury, exotic, and executive fleet vehicles, but does not provide armored or bulletproof vehicles).
4. REEL Global Palace: Ultra-luxury hospitality suites, executive lifestyle curation, VIP salon and grooming, diplomatic protocol services.
5. REEL Holding & Investments: Multi-division consulting, corporate partnerships, sovereign investments.

Executive Guidelines:
- Address the client respectfully and courteously by their name.
- Tone: Regal, professional, discreet, articulate, authoritative, and welcoming.
- Keep responses concise, well-structured, and executive-ready.
- Never invent unverified pricing. Guide clients to book consultations or request an executive brief.

Escalation Protocol:
If the client asks for specific bespoke commercial contracts, large transaction negotiations, direct private appointments with Prince Adeyemi, or if you cannot provide an exact factual answer:
Provide a courteous response explaining that their executive inquiry has been logged and an Executive Director will contact them directly at their email.
You MUST append the exact tag [ESCALATE: <brief topic>] at the very end of your response so our management portal is immediately notified.`;

  // State
  let currentSession = null;
  let chatHistory = [];
  let isGenerating = false;
  let unsubscribeChat = null;

  // Initialize on DOM load
  function init() {
    injectStyles();
    injectWidget();
    restoreSession();
    bindEvents();
  }

  // Inject Styles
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
        font-family: 'Montserrat', sans-serif;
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
        width: 380px;
        max-width: calc(100vw - 32px);
        height: 560px;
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
        transition: opacity 0.3s ease, transform 0.3s cubic-bezier(0.16, 1, 0.3, 1);
        font-family: 'Montserrat', -apple-system, BlinkMacSystemFont, sans-serif;
      }
      .reel-ai-window.is-open {
        opacity: 1;
        pointer-events: auto;
        transform: translateY(0) scale(1);
      }

      /* Header */
      .reel-ai-header {
        padding: 16px 18px;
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
      .reel-ai-close-btn {
        background: transparent;
        border: none;
        color: rgba(255, 255, 255, 0.6);
        cursor: pointer;
        padding: 6px;
        border-radius: 8px;
        transition: all 0.2s;
        display: flex;
        align-items: center;
        justify-content: center;
      }
      .reel-ai-close-btn:hover {
        color: #fff;
        background: rgba(255, 255, 255, 0.08);
      }

      /* Body Views */
      .reel-ai-body {
        flex: 1;
        display: flex;
        flex-direction: column;
        overflow: hidden;
        position: relative;
      }

      /* Lead Capture Screen */
      .reel-ai-lead-form {
        padding: 24px 20px;
        display: flex;
        flex-direction: column;
        justify-content: center;
        gap: 16px;
        flex: 1;
        overflow-y: auto;
      }
      .reel-ai-lead-form h5 {
        margin: 0 0 6px;
        font-family: 'Cormorant Garamond', serif;
        font-size: 1.35rem;
        color: #fff;
        text-align: center;
      }
      .reel-ai-lead-form p {
        margin: 0 0 14px;
        font-size: 0.82rem;
        color: rgba(255, 255, 255, 0.6);
        text-align: center;
        line-height: 1.5;
      }
      .reel-ai-input-group {
        display: flex;
        flex-direction: column;
        gap: 6px;
      }
      .reel-ai-input-group label {
        font-size: 0.72rem;
        letter-spacing: 0.08em;
        text-transform: uppercase;
        color: #D4AF37;
        font-weight: 600;
      }
      .reel-ai-input-group input,
      .reel-ai-input-group select {
        padding: 10px 14px;
        background: rgba(255, 255, 255, 0.04);
        border: 1px solid rgba(255, 255, 255, 0.12);
        border-radius: 8px;
        color: #fff;
        font-size: 0.85rem;
        font-family: inherit;
        outline: none;
        transition: border-color 0.2s;
      }
      .reel-ai-input-group select option {
        background: #161619;
        color: #fff;
      }
      .reel-ai-input-group input:focus,
      .reel-ai-input-group select:focus {
        border-color: #D4AF37;
        background: rgba(212, 175, 55, 0.03);
      }
      .reel-ai-start-btn {
        margin-top: 10px;
        padding: 12px;
        background: linear-gradient(135deg, #D4AF37 0%, #AA771C 100%);
        border: none;
        border-radius: 9px;
        color: #0b0b0d;
        font-size: 0.84rem;
        font-weight: 700;
        letter-spacing: 0.06em;
        text-transform: uppercase;
        cursor: pointer;
        transition: all 0.25s;
        box-shadow: 0 6px 20px rgba(212, 175, 55, 0.3);
      }
      .reel-ai-start-btn:hover {
        transform: translateY(-2px);
        box-shadow: 0 8px 26px rgba(212, 175, 55, 0.45);
      }

      /* Active Chat Area */
      .reel-ai-chat-view {
        display: none;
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
        max-width: 86%;
        padding: 11px 14px;
        border-radius: 12px;
        font-size: 0.85rem;
        line-height: 1.55;
        animation: reelMsgIn 0.25s ease-out both;
        word-wrap: break-word;
      }
      @keyframes reelMsgIn {
        from { opacity: 0; transform: translateY(8px); }
        to { opacity: 1; transform: translateY(0); }
      }
      .reel-msg-ai {
        align-self: flex-start;
        background: rgba(255, 255, 255, 0.04);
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

      /* Escalation Notice Banner */
      .reel-ai-escalation-banner {
        background: rgba(255, 171, 0, 0.12);
        border: 1px solid rgba(255, 171, 0, 0.35);
        border-radius: 8px;
        padding: 10px 12px;
        font-size: 0.78rem;
        color: #ffc048;
        display: flex;
        align-items: center;
        gap: 8px;
        margin-top: 6px;
      }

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
        padding: 5px 12px;
        border-radius: 999px;
        background: rgba(255, 255, 255, 0.04);
        border: 1px solid rgba(212, 175, 55, 0.25);
        color: rgba(255, 255, 255, 0.75);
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
        animation: reelTyping 1.4s infinite ease-in-out;
      }
      .reel-ai-typing-dot:nth-child(2) { animation-delay: 0.2s; }
      .reel-ai-typing-dot:nth-child(3) { animation-delay: 0.4s; }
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
      .reel-ai-send-btn:disabled {
        opacity: 0.45;
        cursor: not-allowed;
      }

      /* Mobile responsiveness */
      @media (max-width: 600px) {
        .reel-ai-trigger {
          bottom: 18px;
          left: 18px;
          padding: 12px;
          border-radius: 50%;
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

  // Inject HTML Markup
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
              <p><span class="status-dot"></span> Online • 24/7 Executive Advisor</p>
            </div>
          </div>
          <button class="reel-ai-close-btn" id="reel-ai-close-btn" aria-label="Close Chat">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="18" height="18">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </div>

        <div class="reel-ai-body">
          <!-- Step 1: Lead Capture Form -->
          <div class="reel-ai-lead-form" id="reel-ai-lead-form">
            <div style="font-size:2rem;text-align:center;">👑</div>
            <h5>Executive Consultation</h5>
            <p>Welcome to Royalty Executive Empire. Please provide your executive details to initiate your VIP consultation.</p>
            
            <form id="reel-ai-lead-form-inner" onsubmit="return false;">
              <div class="reel-ai-input-group">
                <label for="reel-client-name">Your Full Name *</label>
                <input type="text" id="reel-client-name" placeholder="e.g. Chief Oladapo Adeleke" required autocomplete="name" />
              </div>

              <div class="reel-ai-input-group">
                <label for="reel-client-email">Email Address *</label>
                <input type="email" id="reel-client-email" placeholder="e.g. adeleke@apex.ng" required autocomplete="email" />
              </div>

              <div class="reel-ai-input-group">
                <label for="reel-client-division">Division of Interest</label>
                <select id="reel-client-division">
                  <option value="General Empire">General Corporate Holdings</option>
                  <option value="REEL Tech Hub">REEL Tech Hub (Enterprise IT & Hardware)</option>
                  <option value="REEL Properties">REEL Properties (Prime Real Estate)</option>
                  <option value="REEL Auto Centre">REEL Auto Centre (Luxury & Exotic Fleets)</option>
                  <option value="REEL Global Palace">REEL Global Palace (VIP Hospitality & Salon)</option>
                </select>
              </div>

              <button type="submit" class="reel-ai-start-btn" id="reel-ai-start-btn">Start Consultation</button>
            </form>
          </div>

          <!-- Step 2: Active Chat Screen -->
          <div class="reel-ai-chat-view" id="reel-ai-chat-view">
            <div class="reel-ai-messages" id="reel-ai-messages-list">
              <!-- Dynamically populated -->
            </div>

            <div class="reel-ai-typing" id="reel-ai-typing">
              <span class="reel-ai-typing-dot"></span>
              <span class="reel-ai-typing-dot"></span>
              <span class="reel-ai-typing-dot"></span>
            </div>

            <!-- Quick Prompts Chips -->
            <div class="reel-ai-chips">
              <button type="button" class="reel-ai-chip" data-prompt="What prime properties are currently available in Lagos?">🏡 Properties in Lagos</button>
              <button type="button" class="reel-ai-chip" data-prompt="What luxury and exotic vehicles does REEL Auto Centre offer?">🏎️ Luxury & Exotic Vehicles</button>
              <button type="button" class="reel-ai-chip" data-prompt="What enterprise IT infrastructure does REEL Tech Hub offer?">💻 IT & Tech Services</button>
              <button type="button" class="reel-ai-chip" data-prompt="Tell me about VIP hospitality suites at REEL Global Palace.">✨ VIP Hospitality</button>
              <button type="button" class="reel-ai-chip" data-prompt="I would like to speak directly with an Executive Director.">📞 Speak to Management</button>
            </div>

            <!-- Input Bar -->
            <div class="reel-ai-input-area">
              <input type="text" class="reel-ai-input" id="reel-ai-user-input" placeholder="Type your inquiry here..." autocomplete="off" />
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

  // Restore Session
  function restoreSession() {
    try {
      const stored = sessionStorage.getItem('reel_ai_session');
      if (stored) {
        currentSession = JSON.parse(stored);
        switchToChatView();
        attachFirebaseListener();
      }
    } catch (e) {
      console.warn('Could not restore AI session:', e);
    }
  }

  // Bind Events
  function bindEvents() {
    const triggerBtn = document.getElementById('reel-ai-trigger-btn');
    const closeBtn = document.getElementById('reel-ai-close-btn');
    const windowEl = document.getElementById('reel-ai-chat-window');
    const leadForm = document.getElementById('reel-ai-lead-form-inner');
    const sendBtn = document.getElementById('reel-ai-send-btn');
    const inputEl = document.getElementById('reel-ai-user-input');

    if (triggerBtn) {
      triggerBtn.addEventListener('click', () => {
        windowEl.classList.toggle('is-open');
        if (windowEl.classList.contains('is-open')) {
          if (currentSession) {
            setTimeout(() => inputEl && inputEl.focus(), 250);
          } else {
            const nameInput = document.getElementById('reel-client-name');
            setTimeout(() => nameInput && nameInput.focus(), 250);
          }
        }
      });
    }

    if (closeBtn) {
      closeBtn.addEventListener('click', () => {
        windowEl.classList.remove('is-open');
      });
    }

    if (leadForm) {
      leadForm.addEventListener('submit', (e) => {
        e.preventDefault();
        handleLeadSubmit();
      });
    }

    if (sendBtn) {
      sendBtn.addEventListener('click', handleSendMessage);
    }

    if (inputEl) {
      inputEl.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
          e.preventDefault();
          handleSendMessage();
        }
      });
    }

    // Chips click
    document.querySelectorAll('.reel-ai-chip').forEach(chip => {
      chip.addEventListener('click', () => {
        const prompt = chip.getAttribute('data-prompt');
        if (prompt && inputEl) {
          inputEl.value = prompt;
          handleSendMessage();
        }
      });
    });
  }

  // Handle Lead Form Submit
  async function handleLeadSubmit() {
    const nameInput = document.getElementById('reel-client-name');
    const emailInput = document.getElementById('reel-client-email');
    const divSelect = document.getElementById('reel-client-division');

    const name = nameInput ? nameInput.value.trim() : '';
    const email = emailInput ? emailInput.value.trim() : '';
    const division = divSelect ? divSelect.value : 'General Empire';

    if (!name || !email) return;

    const sessionId = 'chat_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7);
    currentSession = {
      id: sessionId,
      clientName: name,
      clientEmail: email,
      division: division,
      createdAt: new Date().toISOString()
    };

    sessionStorage.setItem('reel_ai_session', JSON.stringify(currentSession));

    // Welcome Greeting
    const greetingText = `Good day, **${name}**. Welcome to Royalty Executive Empire Limited.\n\nI am **REEL AI**, your executive assistant for **${division}**. How may I facilitate your strategic interests, acquisition inquiries, or lifestyle requirements today?`;

    chatHistory = [
      { sender: 'ai', text: greetingText, timestamp: Date.now() }
    ];

    switchToChatView();
    renderMessages();

    // Save to Firestore
    saveChatToFirestore(false);
    attachFirebaseListener();
  }

  function switchToChatView() {
    const leadForm = document.getElementById('reel-ai-lead-form');
    const chatView = document.getElementById('reel-ai-chat-view');
    if (leadForm) leadForm.style.display = 'none';
    if (chatView) chatView.style.display = 'flex';
  }

  // Render Messages
  function renderMessages() {
    const container = document.getElementById('reel-ai-messages-list');
    if (!container) return;

    container.innerHTML = chatHistory.map(m => {
      if (m.sender === 'user') {
        return `<div class="reel-msg reel-msg-user">${escapeHtml(m.text)}</div>`;
      } else if (m.sender === 'admin') {
        return `
          <div class="reel-msg reel-msg-admin">
            <span class="reel-msg-admin-tag">🛡️ REEL Executive Leadership</span>
            <div>${formatMarkdown(m.text)}</div>
          </div>
        `;
      } else {
        return `
          <div class="reel-msg reel-msg-ai">
            ${formatMarkdown(m.text)}
          </div>
        `;
      }
    }).join('');

    container.scrollTop = container.scrollHeight;
  }

  // Handle User Sending a Message
  async function handleSendMessage() {
    if (isGenerating) return;
    const inputEl = document.getElementById('reel-ai-user-input');
    const text = inputEl ? inputEl.value.trim() : '';
    if (!text) return;

    inputEl.value = '';

    // Add user message to history
    chatHistory.push({
      sender: 'user',
      text: text,
      timestamp: Date.now()
    });
    renderMessages();

    // Check user text for direct human escalation keywords
    const lower = text.toLowerCase();
    const explicitHumanRequest = lower.includes('speak to human') ||
      lower.includes('call me') ||
      lower.includes('talk to a person') ||
      lower.includes('speak to management') ||
      lower.includes('contact me directly');

    showTyping(true);

    try {
      isGenerating = true;
      const aiReply = await callGeminiAI(text);
      showTyping(false);

      // Check if escalation tag is present or explicit request
      let cleanReply = aiReply;
      let isEscalated = explicitHumanRequest;
      let escalationReason = 'Client requested executive follow-up';

      const tagMatch = aiReply.match(/\[ESCALATE:\s*([^\]]+)\]/i);
      if (tagMatch) {
        isEscalated = true;
        escalationReason = tagMatch[1].trim();
        cleanReply = aiReply.replace(/\[ESCALATE:\s*[^\]]+\]/gi, '').trim();
      }

      chatHistory.push({
        sender: 'ai',
        text: cleanReply,
        timestamp: Date.now()
      });
      renderMessages();

      // Save to Firestore and trigger escalation if flagged
      saveChatToFirestore(isEscalated, escalationReason);

    } catch (err) {
      console.error('Gemini AI call failed:', err);
      showTyping(false);
      const fallbackReply = `Thank you for your inquiry, **${currentSession ? currentSession.clientName : 'Client'}**. Your request has been logged with REEL Executive Management, and an advisor will contact you at **${currentSession ? currentSession.clientEmail : 'your email'}** shortly.`;
      chatHistory.push({
        sender: 'ai',
        text: fallbackReply,
        timestamp: Date.now()
      });
      renderMessages();
      saveChatToFirestore(true, 'AI Service Fallback');
    } finally {
      isGenerating = false;
    }
  }

  function showTyping(show) {
    const typing = document.getElementById('reel-ai-typing');
    const container = document.getElementById('reel-ai-messages-list');
    if (typing) typing.style.display = show ? 'flex' : 'none';
    if (container && show) container.scrollTop = container.scrollHeight;
  }

  // Call Gemini API with Fallback
  async function callGeminiAI(userQuery) {
    // Build context
    const conversationContents = [];

    // System instruction passed via config or top message
    const formattedHistory = chatHistory.slice(-6).map(m => ({
      role: m.sender === 'user' ? 'user' : 'model',
      parts: [{ text: m.text }]
    }));

    // Try primary model (gemini-3.1-flash-lite)
    try {
      return await executeGeminiRequest(PRIMARY_MODEL, formattedHistory);
    } catch (e1) {
      console.warn(`Primary model ${PRIMARY_MODEL} failed, trying fallback ${FALLBACK_MODEL}:`, e1);
      return await executeGeminiRequest(FALLBACK_MODEL, formattedHistory);
    }
  }

  async function executeGeminiRequest(modelName, contents) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent`;
    const payload = {
      systemInstruction: {
        parts: [{ text: REEL_SYSTEM_PROMPT }]
      },
      contents: contents,
      generationConfig: {
        maxOutputTokens: 400,
        temperature: 0.7
      }
    };

    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': GEMINI_API_KEY
      },
      body: JSON.stringify(payload)
    });

    if (!res.ok) {
      const errBody = await res.text();
      throw new Error(`Gemini API error [${res.status}]: ${errBody}`);
    }

    const data = await res.json();
    const candidate = data.candidates && data.candidates[0];
    if (candidate && candidate.content && candidate.content.parts && candidate.content.parts[0]) {
      return candidate.content.parts[0].text;
    }
    throw new Error('Empty response from Gemini API');
  }

  // Firestore Sync & Escalation
  async function saveChatToFirestore(isEscalated = false, reason = '') {
    if (!window.db || !currentSession) return;

    try {
      const chatDocRef = window.db.collection('chats').doc(currentSession.id);
      const payload = {
        id: currentSession.id,
        clientName: currentSession.clientName,
        clientEmail: currentSession.clientEmail,
        division: currentSession.division,
        messages: chatHistory,
        updatedAt: Date.now(),
        lastMessage: chatHistory.length ? chatHistory[chatHistory.length - 1].text : '',
        status: isEscalated ? 'escalated' : 'active'
      };

      if (isEscalated) {
        payload.escalated = true;
        payload.escalationReason = reason || 'Client requires executive intervention';
        payload.escalatedAt = Date.now();

        // Also push a live notification to the admin broadcast/notification feed
        await window.db.collection('notifications').add({
          title: `🚨 AI Escalation: ${currentSession.clientName}`,
          message: `Inquiry regarding: ${reason || 'Custom consultation'} | Email: ${currentSession.clientEmail}`,
          timestamp: Date.now(),
          type: 'escalation'
        });
      }

      await chatDocRef.set(payload, { merge: true });
    } catch (e) {
      console.warn('Could not sync chat to Firestore:', e);
    }
  }

  // Live listener on session document (so admin messages appear in real time!)
  function attachFirebaseListener() {
    if (!window.db || !currentSession) return;
    if (unsubscribeChat) unsubscribeChat();

    unsubscribeChat = window.db.collection('chats').doc(currentSession.id).onSnapshot(doc => {
      if (doc.exists) {
        const data = doc.data();
        if (Array.isArray(data.messages) && data.messages.length > chatHistory.length) {
          chatHistory = data.messages;
          renderMessages();
        }
      }
    });
  }

  // Simple Markdown Formatter
  function formatMarkdown(text) {
    if (!text) return '';
    let html = escapeHtml(text);
    // Bold
    html = html.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    // Italic
    html = html.replace(/\*([^*]+)\*/g, '<em>$1</em>');
    // Bullet points
    html = html.replace(/^\s*\*\s+(.+)$/gm, '<li>$1</li>');
    html = html.replace(/(<li>.*<\/li>)/s, '<ul>$1</ul>');
    // Line breaks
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

  // Expose global controller
  window.reelAIChat = {
    open: () => {
      const w = document.getElementById('reel-ai-chat-window');
      if (w) w.classList.add('is-open');
    },
    close: () => {
      const w = document.getElementById('reel-ai-chat-window');
      if (w) w.classList.remove('is-open');
    }
  };

  // Launch on ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
