/**
 * ====================================================================
 * REEL — ROYALTY EXECUTIVE EMPIRE LIMITED
 * Main Application Logic
 * ====================================================================
 */
// Immediate clean-up of any URL hash (e.g. #home, #divisions) so the address bar shows only the clean domain
(() => {
  const cleanUrl = () => {
    if (window.location.hash) {
      try {
        history.replaceState(null, '', window.location.pathname + window.location.search);
      } catch (e) {}
    }
  };
  cleanUrl();
  window.addEventListener('hashchange', cleanUrl);
})();


// ── SEO Slug helper (used for article URLs) ───────────────────────────────────
function slugify(text) {
  if (!text) return '';
  return text
    .toLowerCase()
    .trim()
    .replace(/&+/g, 'and')
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/, '');
}

document.addEventListener('DOMContentLoaded', () => {

  // Clean URL bar guarantee
  if (window.location.hash) {
    try {
      history.replaceState(null, '', window.location.pathname + window.location.search);
    } catch (e) {}
  }

  // Smooth scroll interceptor to prevent hashes like #home or #divisions from being added to URL
  document.addEventListener('click', (e) => {
    const anchor = e.target.closest('a[href^="#"], a[href*="#"]');
    if (!anchor) return;

    const href = anchor.getAttribute('href');
    if (!href) return;

    if (href.startsWith('#')) {
      const targetId = href.slice(1);
      if (!targetId || targetId === '!') {
        e.preventDefault();
        return;
      }

      e.preventDefault();

      if (targetId.toLowerCase() === 'home') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        const targetEl = document.getElementById(targetId) || document.querySelector(`[name="${targetId}"]`);
        if (targetEl) {
          const navH = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--nav-h')) || 70;
          const targetY = targetEl.getBoundingClientRect().top + window.pageYOffset - navH;
          window.scrollTo({ top: targetY, behavior: 'smooth' });
        }
      }

      // Keep address bar clean without hash
      try {
        history.replaceState(null, '', window.location.pathname + window.location.search);
      } catch (err) {}
    }
  });

  // Logo smooth scroll to top without adding hash
  document.querySelectorAll('.nav-logo').forEach(logo => {
    logo.addEventListener('click', (e) => {
      const isHome = window.location.pathname.endsWith('index.html') || window.location.pathname === '/' || window.location.pathname === '';
      if (isHome) {
        e.preventDefault();
        window.scrollTo({ top: 0, behavior: 'smooth' });
        try {
          history.replaceState(null, '', window.location.pathname + window.location.search);
        } catch (err) {}
      }
    });
  });

  // 1. PRELOADER
  const preloader = document.getElementById('preloader');
  const body = document.body;
  body.classList.add('no-scroll');

  // Wait for the window to fully load for a snappy, precise preloader
  if (preloader) {
    const hidePreloader = () => {
      if (preloader.classList.contains('done')) return;
      preloader.classList.add('done');
      body.classList.remove('no-scroll');
      initHeroAnimations();
    };

    if (document.readyState === 'complete') {
      setTimeout(hidePreloader, 400);
    } else {
      window.addEventListener('load', () => setTimeout(hidePreloader, 400));
      // Fallback in case loading gets stuck (max 1.5s wait)
      setTimeout(hidePreloader, 1500);
    }
  } else {
    // No preloader on this page — show content immediately
    body.classList.remove('no-scroll');
    initHeroAnimations();
  }

  // 2. COOKIE CONSENT
  const cookieBanner = document.getElementById('cookie-consent');
  const btnAccept = document.getElementById('cookie-accept');
  const btnDecline = document.getElementById('cookie-decline');

  try {
    if (cookieBanner && !localStorage.getItem('ree_cookie_consent')) {
      setTimeout(() => {
        cookieBanner.classList.add('show');
      }, 3500);
    }
  } catch (e) {
    console.warn("Local storage unavailable", e);
  }

  if (btnAccept) {
    btnAccept.addEventListener('click', () => {
      try { localStorage.setItem('ree_cookie_consent', 'accepted'); } catch (e) { }
      if (cookieBanner) cookieBanner.classList.remove('show');
      // After cookie consent, show the install app modal
      setTimeout(() => {
        if (typeof showInstallPromotion === 'function') showInstallPromotion();
      }, 600);
    });
  }

  if (btnDecline) {
    btnDecline.addEventListener('click', () => {
      try { localStorage.setItem('ree_cookie_consent', 'declined'); } catch (e) { }
      if (cookieBanner) cookieBanner.classList.remove('show');
    });
  }

  // 3. NAVIGATION HEADER
  const mainNav = document.getElementById('main-nav');
  const scrollTopBtn = document.getElementById('scroll-top-btn');

  // RAF-throttled scroll handler to prevent layout thrashing
  let _scrollTicking = false;
  const _onScroll = () => {
    if (_scrollTicking) return;
    _scrollTicking = true;
    requestAnimationFrame(() => {
      const y = window.scrollY;
      // Header Blur
      if (mainNav) {
        mainNav.classList.toggle('scrolled', y > 50);
      }
      // Scroll To Top Button
      if (scrollTopBtn) {
        scrollTopBtn.classList.toggle('show', y > 600);
      }
      _scrollTicking = false;
    });
  };
  window.addEventListener('scroll', _onScroll, { passive: true });

  if (scrollTopBtn) {
    scrollTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // 4. MOBILE MENU
  const hamburger = document.getElementById('nav-hamburger');
  const navLinks = document.getElementById('nav-links');
  const navOverlay = document.getElementById('nav-overlay');

  const toggleMenu = () => {
    if (!hamburger || !navLinks || !navOverlay) return;
    const isOpen = hamburger.classList.contains('open');
    if (isOpen) {
      hamburger.classList.remove('open');
      navLinks.classList.remove('open');
      navOverlay.classList.remove('show');
      hamburger.setAttribute('aria-expanded', 'false');
      body.classList.remove('no-scroll');
      document.documentElement.classList.remove('no-scroll');
    } else {
      hamburger.classList.add('open');
      navLinks.classList.add('open');
      navOverlay.classList.add('show');
      hamburger.setAttribute('aria-expanded', 'true');
      body.classList.add('no-scroll');
      document.documentElement.classList.add('no-scroll');
    }
  };

  if (hamburger) hamburger.addEventListener('click', toggleMenu);
  if (navOverlay) navOverlay.addEventListener('click', toggleMenu);

  // Inject mobile drawer "Contact Us" CTA button so it is always accessible when menu is opened
  if (navLinks && !navLinks.querySelector('.nav-item-mobile-contact')) {
    const contactLi = document.createElement('li');
    contactLi.className = 'nav-item-mobile-contact';
    contactLi.innerHTML = `
      <a href="contact.html" class="nav-drawer-contact-btn" aria-label="Contact REEL Executive Team">
        <span>Contact Us</span>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16" aria-hidden="true">
          <path d="M5 12h14M12 5l7 7-7 7"/>
        </svg>
      </a>
    `;
    navLinks.appendChild(contactLi);
  }

  // Close menu on link click
  if (navLinks && hamburger) {
    navLinks.querySelectorAll('.nav-link, .nav-dropdown a, .nav-drawer-contact-btn').forEach(link => {
      link.addEventListener('click', (e) => {
        // Do NOT close menu if clicking the divisions dropdown toggle
        if (link.id === 'our-divisions-toggle' || link.closest('#our-divisions-toggle') || link.parentElement.classList.contains('nav-item-dropdown')) {
          return;
        }
        if (hamburger.classList.contains('open')) {
          toggleMenu();
        }
      });
    });
  }

  // Swipe Gestures for Mobile Menu
  let touchStartX = 0;
  let touchEndX = 0;

  const handleSwipe = () => {
    // Mobile nav drawer is disabled on mobile — swipe gestures are desktop-only
    if (window.innerWidth <= 992) return;
    if (!hamburger) return;

    const swipeDist = touchEndX - touchStartX;
    const minSwipe = 60; // Minimum distance to be considered a swipe
    const isOpen = hamburger.classList.contains('open');

    // Swipe Left (pulling from the right edge)
    if (swipeDist < -minSwipe && !isOpen) {
      toggleMenu();
    }
    // Swipe Right (pushing back to the right edge)
    else if (swipeDist > minSwipe && isOpen) {
      toggleMenu();
    }
    // Fallback: If they swipe right from the left edge and it's closed, open it anyway (user request)
    else if (swipeDist > minSwipe && !isOpen && touchStartX < 50) {
      toggleMenu();
    }
  };

  document.addEventListener('touchstart', e => {
    touchStartX = e.changedTouches[0].screenX;
  }, { passive: true });

  document.addEventListener('touchend', e => {
    touchEndX = e.changedTouches[0].screenX;
    handleSwipe();
  }, { passive: true });


  // 5. ACTIVE LINK HIGHLIGHTING
  const navItems = document.querySelectorAll('.nav-link, .nav-dropdown a');
  let currentUrl = window.location.pathname.split('/').pop() || 'index.html';

  navItems.forEach(link => {
    link.classList.remove('active');
    const href = link.getAttribute('href');
    if (href && (href === currentUrl || (currentUrl === '' && href === 'index.html'))) {
      link.classList.add('active');
    }
  });

  // Mobile Dropdown Toggle (Accordion)
  const dropdownToggles = document.querySelectorAll('.nav-item-dropdown > .nav-link, #our-divisions-toggle');
  dropdownToggles.forEach(toggle => {
    toggle.addEventListener('click', (e) => {
      const isMobile = window.innerWidth <= 992 || window.matchMedia('(max-width: 992px)').matches;
      if (isMobile) {
        e.preventDefault();
        e.stopPropagation();
        const parent = toggle.closest('.nav-item-dropdown');
        if (parent) {
          const isCurrentlyOpen = parent.classList.contains('open');
          parent.classList.toggle('open');
          toggle.setAttribute('aria-expanded', !isCurrentlyOpen ? 'true' : 'false');
          const arrow = parent.querySelector('.drop-arrow');
          if (arrow) {
            arrow.style.transition = 'transform 0.3s ease';
            arrow.style.transform = !isCurrentlyOpen ? 'rotate(180deg)' : 'rotate(0deg)';
          }
        }
      }
    });
  });

  // If on a division page, automatically expand the dropdown in mobile drawer so active page is visible
  const divisionPages = ['reel-tech-hub.html', 'reel-auto-center.html', 'real-estate.html', 'reel-global-palace.html'];
  if (divisionPages.includes(currentUrl)) {
    const parent = document.getElementById('our-divisions-dropdown');
    if (parent) {
      parent.classList.add('open');
      const arrow = parent.querySelector('.drop-arrow');
      if (arrow) arrow.style.transform = 'rotate(180deg)';
    }
  }

  // 5.5 CUSTOM CURSOR LOGIC
  const cursorDot = document.getElementById('cursor-dot');
  const cursorRing = document.getElementById('cursor-ring');

  if (cursorDot && cursorRing) {
    // Hide custom cursor elements
    cursorDot.style.display = 'none';
    cursorRing.style.display = 'none';
    
    // Restore default cursor on body
    document.body.style.cursor = 'auto';
  }


  // 6. SCROLL REVEAL ANIMATIONS (Intersection Observer)
  const revealElements = document.querySelectorAll('.reveal-up, .reveal-left, .reveal-right');

  window.revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
        observer.unobserve(entry.target);
      }
    });
  }, {
    root: null,
    threshold: 0.15,
    rootMargin: "0px 0px -50px 0px"
  });

  revealElements.forEach(el => window.revealObserver.observe(el));


  // 7. COUNTER ANIMATION
  const counterItems = document.querySelectorAll('.ctr-number');
  let hasCounted = false;

  const startCounters = () => {
    counterItems.forEach(counter => {
      const target = +counter.getAttribute('data-target');
      const suffix = counter.getAttribute('data-suffix');
      const duration = 2000;
      const increment = target / (duration / 16);
      let current = 0;

      const updateCounter = () => {
        current += increment;
        if (current < target) {
          counter.innerText = Math.ceil(current) + suffix;
          requestAnimationFrame(updateCounter);
        } else {
          // Add commas for large numbers
          counter.innerText = target.toLocaleString() + suffix;
        }
      };
      updateCounter();
    });
  };

  const statsSection = document.getElementById('statistics');
  if (statsSection) {
    const statsObserver = new IntersectionObserver((entries) => {
      const entry = entries[0];
      if (entry.isIntersecting && !hasCounted) {
        hasCounted = true;
        setTimeout(startCounters, 200);
      }
    }, { threshold: 0.5 });
    statsObserver.observe(statsSection);
  }


  // 8. PORTFOLIO FILTER
  const pfTabs = document.querySelectorAll('.pf-tab');
  const pfItems = document.querySelectorAll('.pf-item');

  pfTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      // Remove active class
      pfTabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');

      const filter = tab.getAttribute('data-filter');

      pfItems.forEach(item => {
        // Reset animation state
        item.classList.remove('in-view');

        if (filter === 'all' || item.getAttribute('data-cat') === filter) {
          item.classList.remove('hidden');
          // small timeout to allow display:block to apply before animating opacity
          setTimeout(() => {
            item.classList.add('in-view');
          }, 50);
        } else {
          item.classList.add('hidden');
        }
      });
    });
  });


  // 9. TESTIMONIALS CAROUSEL
  const track = document.getElementById('testi-track');
  if (track) {
    const slides = Array.from(track.children);
    const nextButton = document.getElementById('testi-next');
    const prevButton = document.getElementById('testi-prev');
    const dotsNav = document.getElementById('testi-dots');

    if (slides.length > 0) {
      // Create dots
      slides.forEach((_, i) => {
        const dot = document.createElement('button');
        dot.classList.add('testi-dot');
        dot.setAttribute('aria-label', `Go to slide ${i + 1}`);
        if (i === 0) dot.classList.add('active');
        dotsNav.appendChild(dot);
      });
      const dots = Array.from(dotsNav.children);

      let currentIndex = 0;

      const moveToSlide = (index) => {
        if (index < 0) index = slides.length - 1;
        if (index >= slides.length) index = 0;

        track.style.transform = 'translateX(-' + (index * 100) + '%)';
        dots.forEach(d => d.classList.remove('active'));
        dots[index].classList.add('active');
        currentIndex = index;
      };

      nextButton.addEventListener('click', () => moveToSlide(currentIndex + 1));
      prevButton.addEventListener('click', () => moveToSlide(currentIndex - 1));

      dots.forEach((dot, i) => {
        dot.addEventListener('click', () => moveToSlide(i));
      });

      // Auto advance
      let autoPlay = setInterval(() => moveToSlide(currentIndex + 1), 3500);

      // Pause on hover
      const carouselContainer = document.querySelector('.testi-carousel');
      if (carouselContainer) {
        carouselContainer.addEventListener('mouseenter', () => clearInterval(autoPlay));
        carouselContainer.addEventListener('mouseleave', () => {
          autoPlay = setInterval(() => moveToSlide(currentIndex + 1), 3500);
        });
      }
    }
  }


  // 10. HERO PARTICLES ANIMATION (Gold Dust) — performance-optimised
  const canvas = document.getElementById('hero-canvas');
  if (canvas) {
    const ctx = canvas.getContext('2d', { alpha: true });
    let width, height;
    let particles = [];
    let _particleAnimId = null;
    let _particlePaused = false;

    // Throttle resize to avoid constant re-initialisation
    let _resizeTId;
    const resizeCanvas = () => {
      clearTimeout(_resizeTId);
      _resizeTId = setTimeout(() => {
        width = canvas.width = window.innerWidth;
        height = canvas.height = window.innerHeight;
        initParticles();
      }, 150);
    };
    window.addEventListener('resize', resizeCanvas, { passive: true });
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;

    class Particle {
      constructor() { this.reset(); }
      reset() {
        this.x = Math.random() * width;
        this.y = Math.random() * height;
        this.size = Math.random() * 2 + 0.4;
        this.speedX = Math.random() * 0.4 - 0.2;
        this.speedY = Math.random() * -0.7 - 0.2;
        this.opacity = Math.random() * 0.45 + 0.05;
      }
      update() {
        this.x += this.speedX;
        this.y += this.speedY;
        if (this.y < -10) { this.y = height + 10; this.x = Math.random() * width; }
        if (this.x < -10) this.x = width + 10;
        if (this.x > width + 10) this.x = -10;
      }
      draw() {
        ctx.globalAlpha = this.opacity;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fillStyle = 'rgb(212,175,55)';
        ctx.fill();
      }
    }

    const initParticles = () => {
      particles = [];
      // Fewer particles on mobile for better performance
      const isMobile = window.innerWidth < 768;
      const particleCount = isMobile
        ? Math.min(Math.floor(window.innerWidth / 30), 30)
        : Math.min(Math.floor(window.innerWidth / 18), 65);
      for (let i = 0; i < particleCount; i++) {
        particles.push(new Particle());
      }
    };

    const animateParticles = () => {
      if (_particlePaused) { _particleAnimId = null; return; }
      ctx.clearRect(0, 0, width, height);
      ctx.globalAlpha = 1;
      // Batch all fills with same colour for efficiency
      ctx.fillStyle = 'rgb(212,175,55)';
      particles.forEach(p => { p.update(); p.draw(); });
      ctx.globalAlpha = 1;
      _particleAnimId = requestAnimationFrame(animateParticles);
    };

    // Pause particles when hero is not in viewport to save CPU/GPU
    const heroSection = canvas.closest('section, .hero, #hero') || canvas.parentElement;
    if (heroSection && 'IntersectionObserver' in window) {
      const particleObserver = new IntersectionObserver((entries) => {
        const visible = entries[0].isIntersecting;
        if (visible && _particlePaused) {
          _particlePaused = false;
          if (!_particleAnimId) _particleAnimId = requestAnimationFrame(animateParticles);
        } else if (!visible && !_particlePaused) {
          _particlePaused = true;
        }
      }, { threshold: 0.05 });
      particleObserver.observe(heroSection);
    }

    initParticles();
    _particleAnimId = requestAnimationFrame(animateParticles);
  }

  // Set hero text animations after preloader
  function initHeroAnimations() {
    const heroAnims = document.querySelectorAll('[data-anim]');
    heroAnims.forEach(el => {
      // Small delay just to let UI settle
      setTimeout(() => {
        el.setAttribute('data-anim', 'fade-up'); // Ensure CSS triggers
      }, parseInt(el.getAttribute('data-delay') || '0') * 100);
    });
  }


  // 11. CONTACT FORM — Live Firestore Real-Time Messaging + Optional WhatsApp
  const CONTACT_THREAD_STORAGE_KEY = 'reel_contact_thread_v1';
  const FS_MESSAGES_REST = 'https://firestore.googleapis.com/v1/projects/royal-executive-empire-ree/databases/(default)/documents/messages';
  const contactForm = document.getElementById('contact-form');
  const successMsg = document.getElementById('form-success-msg');
  const submitBtn = document.getElementById('cf-submit');
  let activeThreadUnsub = null;

  const escMsgHtml = (s) => String(s ?? '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));

  function playClientReplyChime() {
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

  function showFloatingReplyAlert(senderName, text) {
    const existing = document.getElementById('reel-live-reply-popup');
    if (existing) existing.remove();
    const pop = document.createElement('div');
    pop.id = 'reel-live-reply-popup';
    pop.style.cssText = 'position:fixed;bottom:24px;left:24px;z-index:99999;max-width:340px;background:#111;border:1px solid rgba(212,175,55,0.65);border-radius:14px;padding:14px 16px;box-shadow:0 18px 42px rgba(0,0,0,0.75);color:#fff;font-family:inherit;display:flex;flex-direction:column;gap:8px;';
    pop.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
        <strong style="font-size:0.82rem;color:#FFD700;">Live Reply from ${escMsgHtml(senderName || 'REEL Team')}</strong>
        <button type="button" aria-label="Close" style="background:none;border:none;color:rgba(255,255,255,0.6);font-size:1rem;cursor:pointer;">&times;</button>
      </div>
      <div style="font-size:0.8rem;color:rgba(255,255,255,0.85);line-height:1.4;">${escMsgHtml(text.length > 110 ? text.slice(0, 107) + '...' : text)}</div>
      <a href="contact.html#live-client-thread" style="align-self:flex-start;background:linear-gradient(135deg,#D4AF37,#F4D03F);color:#0B0B0B;font-size:0.74rem;font-weight:700;padding:6px 12px;border-radius:8px;text-decoration:none;">Open Live Conversation &rarr;</a>
    `;
    pop.querySelector('button').addEventListener('click', () => pop.remove());
    document.body.appendChild(pop);
  }

  function renderClientThreadMessages(docData, metaInfo) {
    const wrap = document.getElementById('live-client-thread');
    const bodyEl = document.getElementById('live-client-messages-body');
    const metaEl = document.getElementById('live-client-thread-meta');
    if (!wrap || !bodyEl) return;

    wrap.style.display = 'block';
    const subject = docData.subject || (metaInfo && metaInfo.subject) || 'General Inquiry';
    const statusLabel = docData.status === 'resolved' ? 'Resolved' : (docData.status === 'replied' ? 'REEL Team Active' : 'Waiting for Reply');
    if (metaEl) metaEl.textContent = `${subject} · ${statusLabel}`;

    const thread = Array.isArray(docData.thread) && docData.thread.length
      ? docData.thread
      : [{ sender: 'client', senderName: docData.name || 'You', text: docData.message || '', timestamp: docData.createdAtMs || Date.now() }];

    bodyEl.innerHTML = thread.map(item => {
      const isAdmin = item.sender === 'admin';
      const t = item.timestamp ? new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '';
      return `
        <div style="align-self:${isAdmin ? 'flex-start' : 'flex-end'};max-width:85%;background:${isAdmin ? 'rgba(16,185,129,0.14)' : 'rgba(212,175,55,0.14)'};border:1px solid ${isAdmin ? 'rgba(52,211,153,0.4)' : 'rgba(212,175,55,0.38)'};padding:10px 14px;border-radius:12px;">
          <div style="font-size:0.7rem;font-weight:700;color:${isAdmin ? '#6EE7B7' : '#FFD700'};margin-bottom:3px;">${isAdmin ? 'REEL Executive Team' : 'You'}${t ? ` &bull; ${t}` : ''}</div>
          <div style="font-size:0.84rem;line-height:1.45;color:#fff;overflow-wrap:anywhere;">${escMsgHtml(item.text || '').replace(/\n/g, '<br/>')}</div>
        </div>`;
    }).join('');
    bodyEl.scrollTop = bodyEl.scrollHeight;
  }

  function mountLiveClientThread(savedMeta) {
    if (!savedMeta || !savedMeta.threadId || !window.db) return;
    if (activeThreadUnsub) { activeThreadUnsub(); activeThreadUnsub = null; }
    let prevAdminCount = Number(savedMeta.lastAdminCount || 0);
    let initialSnap = true;

    activeThreadUnsub = window.db.collection('messages').doc(savedMeta.threadId).onSnapshot((doc) => {
      if (!doc.exists) return;
      const data = doc.data();
      const thread = Array.isArray(data.thread) ? data.thread : [];
      const adminMsgs = thread.filter(m => m.sender === 'admin');
      if (!initialSnap && adminMsgs.length > prevAdminCount) {
        playClientReplyChime();
      }
      if (adminMsgs.length > prevAdminCount) {
        prevAdminCount = adminMsgs.length;
        savedMeta.lastAdminCount = prevAdminCount;
        try { localStorage.setItem(CONTACT_THREAD_STORAGE_KEY, JSON.stringify(savedMeta)); } catch (_) {}
      }
      initialSnap = false;
      renderClientThreadMessages(data, savedMeta);
    }, () => {});

    const newBtn = document.getElementById('live-client-new-btn');
    if (newBtn && !newBtn.dataset.wired) {
      newBtn.dataset.wired = '1';
      newBtn.addEventListener('click', () => {
        if (activeThreadUnsub) { activeThreadUnsub(); activeThreadUnsub = null; }
        localStorage.removeItem(CONTACT_THREAD_STORAGE_KEY);
        const wrap = document.getElementById('live-client-thread');
        if (wrap) wrap.style.display = 'none';
        if (successMsg) successMsg.style.display = 'none';
      });
    }

    const replyForm = document.getElementById('live-client-reply-form');
    if (replyForm && !replyForm.dataset.wired) {
      replyForm.dataset.wired = '1';
      replyForm.addEventListener('submit', async (ev) => {
        ev.preventDefault();
        let meta = null;
        try { meta = JSON.parse(localStorage.getItem(CONTACT_THREAD_STORAGE_KEY) || 'null'); } catch (_) {}
        if (!meta || !meta.threadId || !window.db) return;
        const inp = document.getElementById('live-client-reply-input');
        const btn = document.getElementById('live-client-reply-submit');
        const text = inp ? inp.value.trim() : '';
        if (!text) return;
        if (btn) { btn.disabled = true; btn.textContent = 'Sending...'; }
        try {
          const ref = window.db.collection('messages').doc(meta.threadId);
          const snap = await ref.get();
          const cur = snap.exists ? snap.data() : {};
          const existing = Array.isArray(cur.thread) && cur.thread.length
            ? cur.thread
            : [{ sender: 'client', senderName: cur.name || meta.name || 'Visitor', text: cur.message || '', timestamp: cur.createdAtMs || Date.now() }];
          existing.push({
            sender: 'client',
            senderName: meta.name || cur.name || 'Visitor',
            text,
            timestamp: Date.now()
          });
          await ref.update({ thread: existing, status: 'unread', updatedAt: Date.now() });
          if (inp) inp.value = '';
        } catch (err) {
          console.warn('Could not send follow-up:', err);
        } finally {
          if (btn) { btn.disabled = false; btn.textContent = 'Send'; }
        }
      });
    }
  }

  function initClientLiveReplyWatcher() {
    let saved = null;
    try { saved = JSON.parse(localStorage.getItem(CONTACT_THREAD_STORAGE_KEY) || 'null'); } catch (_) {}
    if (!saved || !saved.threadId) return;

    const isContactPage = !!document.getElementById('live-client-thread');
    if (isContactPage) {
      const waitDb = (n = 20) => {
        if (window.db) mountLiveClientThread(saved);
        else if (n > 0) setTimeout(() => waitDb(n - 1), 200);
      };
      waitDb();
      return;
    }

    // Cross-page lightweight watcher so replies follow the visitor around the site
    const checkUpdates = async () => {
      try {
        let cur = null;
        try { cur = JSON.parse(localStorage.getItem(CONTACT_THREAD_STORAGE_KEY) || 'null'); } catch (_) {}
        if (!cur || !cur.threadId) return;
        const res = await fetch(`${FS_MESSAGES_REST}/${encodeURIComponent(cur.threadId)}`);
        if (!res.ok) return;
        const json = await res.json();
        const arrVals = json?.fields?.thread?.arrayValue?.values || [];
        const adminReplies = arrVals
          .map(v => v.mapValue?.fields || {})
          .filter(f => f.sender?.stringValue === 'admin');
        const prevCount = Number(cur.lastAdminCount || 0);
        if (adminReplies.length > prevCount) {
          const latest = adminReplies[adminReplies.length - 1];
          cur.lastAdminCount = adminReplies.length;
          localStorage.setItem(CONTACT_THREAD_STORAGE_KEY, JSON.stringify(cur));
          playClientReplyChime();
          showFloatingReplyAlert(latest.senderName?.stringValue || 'REEL Executive Team', latest.text?.stringValue || 'New message from REEL.');
        }
      } catch (_) {}
    };
    setTimeout(checkUpdates, 1200);
    setInterval(checkUpdates, 9000);
  }
  initClientLiveReplyWatcher();

  if (contactForm) {
    // Prefill Subject / Message from query params (e.g. contact.html?subject=...)
    try {
      const params = new URLSearchParams(window.location.search);
      const preSubject = (params.get('subject') || '').trim();
      const preMsg = (params.get('message') || '').trim();
      const subjectSelect = document.getElementById('cf-subject');
      if (preSubject && subjectSelect) {
        const match = Array.from(subjectSelect.options).find(o => o.value.toLowerCase() === preSubject.toLowerCase() || o.textContent.toLowerCase() === preSubject.toLowerCase());
        if (match) {
          subjectSelect.value = match.value;
        } else {
          const customOpt = document.createElement('option');
          customOpt.value = preSubject;
          customOpt.textContent = preSubject;
          subjectSelect.appendChild(customOpt);
          subjectSelect.value = preSubject;
        }
      }
      const msgEl = document.getElementById('cf-msg');
      if (preMsg && msgEl && !msgEl.value) msgEl.value = preMsg;
    } catch (_) {}

    contactForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      // Basic validation
      let isValid = true;
      contactForm.querySelectorAll('[required]').forEach(input => {
        if (!input.value.trim()) {
          isValid = false;
          input.style.borderColor = '#e74c3c';
          input.style.boxShadow = '0 0 0 3px rgba(231,76,60,0.15)';
        } else {
          input.style.borderColor = '';
          input.style.boxShadow = '';
        }
      });

      if (!isValid) return;

      const name = document.getElementById('cf-name')?.value.trim() || '';
      const email = document.getElementById('cf-email')?.value.trim() || '';
      const phone = document.getElementById('cf-phone')?.value.trim() || 'N/A';
      const subject = document.getElementById('cf-subject')?.value.trim() || 'General Inquiry';
      const message = document.getElementById('cf-msg')?.value.trim() || '';
      const nowMs = Date.now();

      const waText =
        `👋 *New Inquiry — REEL Website*\n\n` +
        `*Name:* ${name}\n` +
        `*Email:* ${email}\n` +
        `*Phone:* ${phone}\n` +
        `*Subject:* ${subject}\n\n` +
        `*Message:*\n${message}\n\n` +
        `---\n_Sent from reelholding.com.ng_`;
      const whatsappURL = `https://wa.me/2348067029444?text=${encodeURIComponent(waText)}`;

      const originalHTML = submitBtn.innerHTML;
      submitBtn.innerHTML = '<span>Sending Live...</span>';
      submitBtn.disabled = true;

      try {
        let docId = null;
        const threadEntry = { sender: 'client', senderName: name, text: message, timestamp: nowMs };

        if (window.db) {
          const ref = await window.db.collection('messages').add({
            name,
            email,
            phone,
            subject,
            message,
            date: new Date(nowMs).toLocaleString(),
            createdAtMs: nowMs,
            updatedAt: nowMs,
            timestamp: firebase.firestore.FieldValue.serverTimestamp(),
            status: 'unread',
            thread: [threadEntry]
          });
          docId = ref.id;
        } else {
          const res = await fetch(FS_MESSAGES_REST, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              fields: {
                name: { stringValue: name },
                email: { stringValue: email },
                phone: { stringValue: phone },
                subject: { stringValue: subject },
                message: { stringValue: message },
                date: { stringValue: new Date(nowMs).toLocaleString() },
                createdAtMs: { integerValue: String(nowMs) },
                updatedAt: { integerValue: String(nowMs) },
                status: { stringValue: 'unread' },
                thread: {
                  arrayValue: {
                    values: [{
                      mapValue: {
                        fields: {
                          sender: { stringValue: 'client' },
                          senderName: { stringValue: name },
                          text: { stringValue: message },
                          timestamp: { integerValue: String(nowMs) }
                        }
                      }
                    }]
                  }
                }
              }
            })
          });
          if (res.ok) {
            const created = await res.json();
            if (created && created.name) docId = created.name.split('/').pop();
          }
        }

        if (docId) {
          const savedMeta = { threadId: docId, name, email, phone, subject, lastAdminCount: 0 };
          try { localStorage.setItem(CONTACT_THREAD_STORAGE_KEY, JSON.stringify(savedMeta)); } catch (_) {}
          if (window.db) mountLiveClientThread(savedMeta);
        }

        submitBtn.innerHTML = '<span>&#9989; Sent to REEL Executive Desk</span>';
        submitBtn.style.background = 'linear-gradient(135deg, #10B981, #059669)';
        if (successMsg) {
          successMsg.style.display = 'block';
          successMsg.innerHTML = `&#9989; Message delivered live! Our team has been notified &mdash; replies will appear right below in real time. <a href="${whatsappURL}" target="_blank" rel="noopener noreferrer" style="color:#fff;text-decoration:underline;margin-left:8px;">Also Send on WhatsApp &nearr;</a>`;
        }
        contactForm.reset();
        setTimeout(() => {
          submitBtn.innerHTML = originalHTML;
          submitBtn.disabled = false;
          submitBtn.style.background = '';
        }, 3000);
      } catch (err) {
        console.warn('Could not save contact message:', err);
        submitBtn.innerHTML = originalHTML;
        submitBtn.disabled = false;
        window.open(whatsappURL, '_blank');
      }
    });
  }

  // 12. FOOTER YEAR
  const yearEl = document.getElementById('footer-year');
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  // 13. CUSTOM LUXURY CURSOR
  // Disabled by request to restore the normal cursor.
  /*
  const isTouchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
  if (!isTouchDevice) {
    const cursor = document.createElement('div');
    cursor.classList.add('custom-cursor');
    const cursorDot = document.createElement('div');
    cursorDot.classList.add('custom-cursor-dot');
    document.body.appendChild(cursor);
    document.body.appendChild(cursorDot);

    let mouseX = 0, mouseY = 0;
    let cursorX = 0, cursorY = 0;

    document.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      // Dot follows immediately
      cursorDot.style.left = `${mouseX}px`;
      cursorDot.style.top = `${mouseY}px`;
    });

    // Ring follows with easing
    const animateCursor = () => {
      let distX = mouseX - cursorX;
      let distY = mouseY - cursorY;
      cursorX += distX * 0.2;
      cursorY += distY * 0.2;
      cursor.style.left = `${cursorX}px`;
      cursor.style.top = `${cursorY}px`;
      requestAnimationFrame(animateCursor);
    };
    animateCursor();

    // Hover effect on interactables
    const interactables = document.querySelectorAll('a, button, input, textarea, select, .product-card, .division-card, .glass-card, .btn-primary, .btn-secondary, .listing-card');
    interactables.forEach(el => {
      el.addEventListener('mouseenter', () => {
        cursor.classList.add('hovered');
        cursorDot.classList.add('hovered');
      });
      el.addEventListener('mouseleave', () => {
        cursor.classList.remove('hovered');
        cursorDot.classList.remove('hovered');
      });
    });
  }
  */

  // 14. DYNAMIC ADMIN RENDER (Firebase Firestore)
  const renderDynamicContent = async () => {
    if (!window.db) {
      console.warn("Firebase not initialized yet.");
      return;
    }

    // --- SHOP PAGE ---
    // Helper: checks if an item should be visible to the public
    const isLive = (item) => {
      const now = Date.now();
      if (!item.status || item.status === 'published') return true;
      if (item.status === 'scheduled') {
        // Show if the scheduled time has already passed
        return item.scheduleTime && new Date(item.scheduleTime).getTime() <= now;
      }
      return false;
    };

    const shopContainer = document.getElementById('dynamic-shop-container');
    if (shopContainer) {
      try {
        const snapshot = await window.db.collection('products').get();
        const products = [];
        snapshot.forEach(doc => {
          const data = { id: doc.id, ...doc.data() };
          if (isLive(data)) products.push(data);
        });

        if (products.length > 0) {
          shopContainer.innerHTML = `
            <div class="shop-layout">
              <aside class="shop-sidebar reveal-left">
                <h3>Categories</h3>
                <ul class="cat-list">
                  <li><a href="#">All Categories</a></li>
                  <li><a href="#">Electronics</a></li>
                  <li><a href="#">Corporate Gifts</a></li>
                  <li><a href="#">Apparel</a></li>
                  <li><a href="#">Accessories</a></li>
                </ul>
              </aside>
              <main class="products-grid reveal-right" id="products-grid-inner"></main>
            </div>
          `;

          const gridInner = document.getElementById('products-grid-inner');
          products.forEach(p => {
            gridInner.innerHTML += `
              <div class="product-card" style="cursor:pointer;" onclick="openShopModal('${p.id}')">
                <div class="product-img" style="background: url('${p.image}') ${p.imagePos || 'center center'}/cover; min-height:240px;"></div>
                <div class="product-info">
                  <div class="product-cat">${p.category}</div>
                  <h3 class="product-title">${p.name}</h3>
                  <div class="product-price">AED ${Number(p.price).toFixed(2)}</div>
                  <button class="btn-gold" style="width:100%; justify-content:center;" onclick="event.stopPropagation(); addToCart('${p.id}', '${p.name.replace(/'/g, "\\'")}', ${Number(p.price)}, '${p.image}')">Add to Cart</button>
                </div>
              </div>
            `;
          });
        }
      } catch (e) { console.error("Error fetching products:", e); }
    }

    // --- PORTFOLIO PAGE ---
    const pfContainer = document.getElementById('dynamic-portfolio-container');
    if (pfContainer) {
      try {
        const snapshot = await window.db.collection('portfolio').get();
        const portfolio = [];
        snapshot.forEach(doc => portfolio.push({ id: doc.id, ...doc.data() }));

        if (portfolio.length > 0) {
          pfContainer.innerHTML = `
            <div class="portfolio-filters reveal-up">
              <button class="pf-tab active" data-filter="all">All Projects</button>
              <button class="pf-tab" data-filter="REEL Branding">Branding</button>
              <button class="pf-tab" data-filter="REEL Power">Power</button>
            </div>
            <div class="portfolio-masonry reveal-up" id="pf-masonry-inner" style="columns: 3; column-gap: 24px;"></div>
          `;

          const pfInner = document.getElementById('pf-masonry-inner');
          portfolio.forEach(p => {
            pfInner.innerHTML += `
              <div class="pf-item" style="break-inside: avoid; margin-bottom: 24px; border-radius: var(--radius-lg); overflow: hidden; position: relative;">
                <div class="pf-item-inner" style="background: var(--black-700); border: 1px solid var(--gold-border); border-radius: var(--radius-lg); overflow:hidden;">
                  <div style="background: url('${p.image}') ${p.imagePos || 'center center'}/cover; min-height: 300px;"></div>
                  <div class="pf-overlay" style="padding: 20px; background: var(--black-900);">
                    <div class="pf-cat-tag" style="font-size: 0.7rem; text-transform: uppercase; color: var(--gold-300); margin-bottom: 6px;">${p.category}</div>
                    <h3 class="pf-title" style="font-family: var(--font-display); font-size: 1.1rem; color: #fff;">${p.title}</h3>
                  </div>
                </div>
              </div>
            `;
          });
        }
      } catch (e) { console.error("Error fetching portfolio:", e); }
    }

    const normalizeHpMediaUrl = (url, fallback = 'Images/BG/logo%20bg.png') => {
      const raw = (url || '').trim();
      if (!raw) return fallback;
      const ibbMatch = raw.match(/^https?:\/\/i\.ibb\.co\/(.+)$/i);
      if (ibbMatch) {
        return `https://wsrv.nl/?url=${encodeURIComponent('i.ibb.co/' + ibbMatch[1])}&w=900&output=webp`;
      }
      return raw;
    };

    // --- BLOG PAGE ---
    const blogContainer = document.getElementById('dynamic-blog-container');
    if (blogContainer) {
      try {
        const snapshot = await window.db.collection('blogs').orderBy('timestamp', 'desc').get();
        const blogs = [];
        snapshot.forEach(doc => {
          const data = { id: doc.id, ...doc.data() };
          if (isLive(data)) blogs.push(data);
        });

        if (blogs.length > 0) {
          blogContainer.innerHTML = ''; // Clear Coming Soon
          blogs.forEach(b => {
            // Strip HTML tags for safe snippet preview
            const plainText = b.content ? b.content.replace(/<[^>]+>/g, '') : '';
            blogContainer.innerHTML += `
              <article class="reveal-up" style="background: var(--w08); border: 1px solid var(--gold-border); border-radius: var(--radius-xl); overflow: hidden; margin-bottom: 40px; transition: all 0.3s;" onmouseover="this.style.boxShadow='var(--gold-glow-sm)'" onmouseout="this.style.boxShadow='none'">
                <div style="height: 350px; background: url('${normalizeHpMediaUrl(b.image)}') ${b.imagePos || 'center center'}/cover;"></div>
                <div style="padding: 40px;">
                  <div style="display:flex; gap:16px; margin-bottom: 16px; font-size: 0.85rem; color: var(--gold-300); text-transform: uppercase; letter-spacing: 1px;">
                    <span>${b.category}</span>
                    <span style="color:var(--w50)">${b.date}</span>
                  </div>
                  <h2 style="font-family: var(--font-display); font-size: 2rem; color: #fff; margin-bottom: 16px;">${b.title}</h2>
                  <p style="color: var(--w60); line-height: 1.8; margin-bottom: 24px;">${plainText.substring(0, 150)}...</p>
                  <a href="/article/${slugify(b.title)}/" class="gold-link" style="font-weight: 600; text-transform: uppercase; letter-spacing: 1px; font-size: 0.85rem;">Read Full Article &rarr;</a>
                </div>
              </article>
            `;
          });

          // Trigger animations on newly loaded blog cards
          if (typeof window.revealObserver !== 'undefined') {
            blogContainer.querySelectorAll('.reveal-up').forEach(el => window.revealObserver.observe(el));
          }
        }
      } catch (e) { console.error("Error fetching blogs:", e); }
    }

    // --- HOMEPAGE RECENT INSIGHTS SLIDER ---
    const hpBlogSlider = document.getElementById('dynamic-homepage-blogs');
    if (hpBlogSlider) {
      const renderSliderItems = (items) => {
        if (!items || items.length === 0) return;
        hpBlogSlider.innerHTML = '';
        // Duplicate 3x for seamless infinite scroll
        const sliderBlogs = [...items, ...items, ...items];
        sliderBlogs.forEach(b => {
          const cat = b.category || 'Insights';
          const title = b.title || 'Executive Insight';
          const date = b.date || 'REEL';
          const img = normalizeHpMediaUrl(b.image, 'Images/BG/logo%20bg.png');
          hpBlogSlider.innerHTML += `
            <a href="/article/${slugify(title)}/" class="hp-blog-card">
              <div class="hp-blog-img-wrap">
                <img src="${img}" alt="${title} background" aria-hidden="true" class="hp-blog-img-bg" />
                <img src="${img}" alt="${title}" class="hp-blog-img" loading="lazy" decoding="async" onerror="this.onerror=null; if(this.src.endsWith('.png')){this.src=this.src.replace(/\\.png$/,'.webp');}else if(this.src.endsWith('.webp')){this.src=this.src.replace(/\\.webp$/,'.png');}else{this.src='Images/BG/logo%20bg.png';}" />
              </div>
              <div class="hp-blog-body">
                <span class="hp-blog-cat">${cat}</span>
                <h3 class="hp-blog-title">${title}</h3>
                <span class="hp-blog-date">📅 ${date}</span>
              </div>
            </a>
          `;
        });
      };

      const fallbackHpBlogs = [
        {
          title: "The Executive's Guide to Building a Brand Empire in Africa",
          category: "REEL Branding",
          date: "Nov 2026",
          image: "Images/uploads/blogs_0JF4o1z9dFj7Q0YhyO9f.webp"
        },
        {
          title: "Why Mobile Charging Infrastructure Is Becoming Essential for Venues",
          category: "REEL Power",
          date: "Nov 2026",
          image: "Images/uploads/blogs_1LRrXPZEEF6OxE5S2lPV.webp"
        },
        {
          title: "Corporate Branding That Commands Respect & High-Ticket Deals",
          category: "Branding & Marketing",
          date: "Nov 2026",
          image: "Images/uploads/blogs_36YR70VQ0QhMQ7CexSAo.png"
        },
        {
          title: "Smart Office, Smarter Leader: The Executive Tech Hardware Playbook",
          category: "Technology",
          date: "Nov 2026",
          image: "Images/uploads/blogs_4LFRtPJq2rXY7SkfI9XP.webp"
        },
        {
          title: "Commercial Real Estate & Luxury Hospitality in Emerging African Cities",
          category: "REEL Properties",
          date: "Nov 2026",
          image: "Images/uploads/blogs_4MRecIHPHbMHIAumKsez.webp"
        }
      ];

      // Pre-render immediately with fallback so no flicker
      renderSliderItems(fallbackHpBlogs);

      // Now fetch freshest from Firestore
      (async () => {
        try {
          let fetched = [];
          if (window.db) {
            const snapshot = await window.db.collection('blogs').orderBy('timestamp', 'desc').limit(8).get();
            snapshot.forEach(doc => {
              const data = { id: doc.id, ...doc.data() };
              if (isLive(data)) fetched.push(data);
            });
          }
          if (fetched.length === 0) {
            // REST Fallback
            const res = await fetch('https://firestore.googleapis.com/v1/projects/royal-executive-empire-ree/databases/(default)/documents/blogs');
            if (res.ok) {
              const resData = await res.json();
              (resData.documents || []).forEach(d => {
                const f = d.fields || {};
                const item = {
                  id: d.name.split('/').pop(),
                  title: f.title?.stringValue || '',
                  category: f.category?.stringValue || 'Insights',
                  date: f.date?.stringValue || '',
                  image: f.image?.stringValue || '',
                  status: f.status?.stringValue || 'published'
                };
                if (isLive(item)) fetched.push(item);
              });
            }
          }
          if (fetched.length > 0) {
            renderSliderItems(fetched);
          }
        } catch (e) {
          console.warn("Homepage blogs fetch note:", e);
        }
      })();
    }

    const allianceContainer = document.getElementById('dynamic-alliance-container');
    if (allianceContainer) {
      try {
        // Base strategic partnership brands (linked to spotlight articles)
        const basePartnerships = [
          {
            name: 'Erolins Properties LTD',
            image: 'Images/Strategic%20Partnerships/Erolins%20Properties%20LTD.jpeg',
            link: '/article/erolins-properties-building-trust-through-real-estate-excellence-in-nigeria/'
          },
          {
            name: 'Pedani',
            image: 'Images/Strategic%20Partnerships/Pedani.jpeg',
            link: '/article/meet-peter-itanfuamen-odalo-founder-ceo-of-pedani-integrated-services-ltd-lagos-nigeria/'
          },
          {
            name: "Prese's Bags & Shoes",
            image: "Images/Strategic%20Partnerships/Prese's%20Bags%20&%20Shoes.jpeg",
            link: '/article/preses-bags-and-shoes-where-style-meets-elegance/'
          },
          {
            name: 'Service Connect',
            image: 'Images/Strategic%20Partnerships/Service%20Connect.jpeg',
            link: '/article/service-connect-transforming-the-way-the-uk-finds-trusted-tradespeople/'
          }
        ];

        let extraBrands = [];
        if (window.db) {
          try {
            const snapshot = await window.db.collection('brands').orderBy('timestamp', 'asc').get();
            snapshot.forEach(doc => {
              const data = { id: doc.id, ...doc.data() };
              if (isLive(data)) extraBrands.push(data);
            });
          } catch(err) {
            console.warn("Firestore brands fallback:", err);
          }
        }

        const allBrands = [...basePartnerships];
        extraBrands.forEach(eb => {
          if (!allBrands.some(b => b.name.toLowerCase() === (eb.name||'').toLowerCase())) {
            allBrands.push(eb);
          }
        });

        // Ensure marquee has enough items per cycle for seamless animation on all screens (at least 12 items)
        let displayList = [...allBrands];
        while (displayList.length < 12) {
          displayList = displayList.concat(allBrands);
        }

        let htmlStr = '';
        displayList.forEach(b => {
          let linkHref = '/blog.html';
          let target = '';
          if (b.linkedBlogSlug) {
            linkHref = `/article/${b.linkedBlogSlug}/`;
          } else if (b.linkedBlogId) {
            linkHref = `/article/?id=${b.linkedBlogId}`;
          } else if (b.link) {
            linkHref = b.link;
            if (b.link.startsWith('http')) {
              target = 'target="_blank" rel="noopener noreferrer"';
            }
          }
          htmlStr += `
            <div class="partner-logo-item">
              <a href="${linkHref}" ${target} aria-label="${b.name} spotlight" style="display:flex;align-items:center;justify-content:center;width:100%;height:100%;">
                <img src="${b.image}" alt="${b.name}" class="partner-logo" loading="lazy" onerror="this.onerror=null; if(this.src.endsWith('.png')){this.src=this.src.replace(/\\.png$/,'.webp');}else{this.parentElement.parentElement.style.display='none';}" />
              </a>
            </div>
          `;
        });
        // Duplicate for seamless 360 infinite scrolling
        allianceContainer.innerHTML = htmlStr + htmlStr;
      } catch (e) { console.error("Error populating brands:", e); }
    }

    // --- REEL POWER PRODUCT LINEUP ---
    const powerGrid = document.getElementById('power-lineup-grid');
    if (powerGrid) {
      try {
        const pSnap = await window.db.collection('power_products').orderBy('timestamp', 'desc').get();
        const powerProds = [];
        pSnap.forEach(doc => {
          const d = { id: doc.id, ...doc.data() };
          if (isLive(d)) powerProds.push(d);
        });

        if (powerProds.length === 0) {
          powerGrid.innerHTML = `<div class="power-lineup-empty"><p>No products available yet. Check back soon.</p></div>`;
        } else {
          powerGrid.innerHTML = '';
          powerProds.forEach(prod => {
            const card = document.createElement('div');
            card.className = 'power-prod-card reveal-up';
            card.innerHTML = `
              <div class="power-prod-card-img-wrap">
                <img src="${prod.image || ''}" alt="${prod.title || ''}" loading="lazy" onerror="this.parentElement.style.background='rgba(212,175,55,0.05)';this.style.display='none'" />
                <div class="power-prod-card-badge">REEL Power</div>
                <div class="power-prod-card-click-hint">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="13" height="13"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
                  View Details
                </div>
              </div>
              <div class="power-prod-card-body">
                <div class="power-prod-card-title">${prod.title || 'Product'}</div>
                <div class="power-prod-card-caption">${prod.caption || ''}</div>
                ${prod.price ? `<div class="power-prod-card-price">${prod.price}</div>` : ''}
              </div>
              <div class="power-prod-card-footer">
                <button class="power-prod-card-btn" data-action="view">View Details</button>
                <button class="power-prod-card-btn whatsapp-btn" data-action="wa">Enquire</button>
              </div>
            `;

            // Open modal
            const openModal = () => {
              const overlay = document.getElementById('power-modal-overlay');
              const imgs = prod.images && prod.images.length > 0 ? prod.images : (prod.image ? [prod.image] : []);
              let currentIdx = 0;

              const mainImg = document.getElementById('power-modal-main-img');
              const counter = document.getElementById('power-gallery-counter');
              const dotsWrap = document.getElementById('power-gallery-dots');
              const prevBtn = document.getElementById('power-gallery-prev');
              const nextBtn = document.getElementById('power-gallery-next');

              // Render dots
              dotsWrap.innerHTML = imgs.map((_, i) => `<div class="power-gallery-dot${i === 0 ? ' active' : ''}"></div>`).join('');
              const dots = dotsWrap.querySelectorAll('.power-gallery-dot');

              const showImg = (idx) => {
                currentIdx = (idx + imgs.length) % imgs.length;
                mainImg.src = imgs[currentIdx];
                counter.textContent = `${currentIdx + 1} / ${imgs.length}`;
                dots.forEach((d, i) => d.classList.toggle('active', i === currentIdx));
              };
              showImg(0);

              // Show/hide nav buttons
              prevBtn.style.display = imgs.length > 1 ? 'flex' : 'none';
              nextBtn.style.display = imgs.length > 1 ? 'flex' : 'none';
              prevBtn.onclick = () => showImg(currentIdx - 1);
              nextBtn.onclick = () => showImg(currentIdx + 1);
              dots.forEach((d, i) => { d.onclick = () => showImg(i); });

              // Text content
              document.getElementById('power-modal-title').textContent = prod.title || '';
              document.getElementById('power-modal-details').textContent = prod.details || 'No additional details provided.';
              const priceEl = document.getElementById('power-modal-price');
              priceEl.textContent = prod.price || '';
              priceEl.style.display = prod.price ? 'flex' : 'none';

              // Video
              const vidContainer = document.getElementById('power-modal-video-container');
              if (prod.videoLink) {
                let embedUrl = prod.videoLink;
                const ytMatch = prod.videoLink.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/))([^&?/]+)/);
                if (ytMatch) embedUrl = `https://www.youtube.com/embed/${ytMatch[1]}?rel=0&modestbranding=1`;
                vidContainer.innerHTML = `<div class="power-modal-video-wrap"><iframe src="${embedUrl}" allowfullscreen allow="autoplay; encrypted-media"></iframe></div>`;
              } else {
                vidContainer.innerHTML = '';
              }

              // WhatsApp
              const waBtn = document.getElementById('power-modal-wa-btn');
              const waMsg = `Hello REEL Power! 👋%0A%0AI'm interested in the *${prod.title}*. Could you please share more details on pricing and availability?`;
              waBtn.href = `https://wa.me/2348067029444?text=${waMsg}`;

              overlay.classList.add('open');
              document.body.style.overflow = 'hidden';
            };

            card.querySelector('[data-action="view"]').addEventListener('click', openModal);
            card.querySelector('[data-action="wa"]').addEventListener('click', (e) => {
              e.stopPropagation();
              const msg = `Hello REEL Power! 👋%0A%0AI'm interested in the *${prod.title}*. Could you please share more details?`;
              window.open(`https://wa.me/2348067029444?text=${msg}`, '_blank');
            });
            card.addEventListener('click', (e) => {
              if (!e.target.closest('button')) openModal();
            });

            powerGrid.appendChild(card);
          });

          // Observe new cards for reveal animations
          if (typeof window.revealObserver !== 'undefined') {
            powerGrid.querySelectorAll('.reveal-up').forEach(el => window.revealObserver.observe(el));
          }
        }
      } catch (e) { console.error("Error fetching power products:", e); }
    }

    // Power Modal close logic
    const powerOverlay = document.getElementById('power-modal-overlay');
    if (powerOverlay) {
      const closeModal = () => {
        powerOverlay.classList.remove('open');
        document.body.style.overflow = '';
        // Stop any playing video
        const vid = document.getElementById('power-modal-video-container');
        if (vid) vid.innerHTML = '';
      };
      document.getElementById('power-modal-close-btn')?.addEventListener('click', closeModal);
      powerOverlay.addEventListener('click', (e) => {
        if (e.target === powerOverlay) closeModal();
      });
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && powerOverlay.classList.contains('open')) closeModal();
      });
    }

    // --- REVIEWS & TESTIMONIALS SECTION (Firestore + Live Curator Google Reviews) ---
    const reviewsGrid = document.getElementById('dynamic-reviews-grid');
    if (reviewsGrid) {
      const CURATOR_FEED_ID = 'fb3c85cf-5914-4019-a8d4-24de4b5a6e81';
      const CURATOR_POSTS_API = `https://api.curator.io/v1/feeds/${CURATOR_FEED_ID}/posts?limit=15`;
      const CURATOR_CACHE_KEY = 'reel_curator_google_reviews_v1';
      const DEFAULT_GOOGLE_REVIEW_URL = 'https://www.google.com/maps?cid=6171138839302432306';
      window.reelGoogleReviewUrl = DEFAULT_GOOGLE_REVIEW_URL;

      const escReview = (s) => String(s ?? '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));

      const getDivKey = (div) => {
        if (!div) return 'all';
        const d = String(div).toLowerCase();
        if (d.includes('google')) return 'google';
        if (d.includes('tech')) return 'tech';
        if (d.includes('auto')) return 'auto';
        if (d.includes('prop')) return 'properties';
        if (d.includes('palace') || d.includes('global')) return 'palace';
        return 'all';
      };

      let activeFilter = 'all';
      let allReviewsList = [];

      const updateReviewsSchema = (list) => {
        if (!list || !list.length) return;
        const avg = (list.reduce((acc, r) => acc + (Number(r.rating) || 5), 0) / list.length).toFixed(1);
        let schemaEl = document.getElementById('reel-dynamic-reviews-schema');
        if (!schemaEl) {
          schemaEl = document.createElement('script');
          schemaEl.type = 'application/ld+json';
          schemaEl.id = 'reel-dynamic-reviews-schema';
          document.head.appendChild(schemaEl);
        }
        schemaEl.textContent = JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'Organization',
          name: 'Royalty Executive Empire Limited (REEL)',
          url: 'https://reelholding.com.ng/',
          aggregateRating: {
            '@type': 'AggregateRating',
            ratingValue: avg,
            reviewCount: String(list.length),
            bestRating: '5',
            worstRating: '1'
          },
          review: list.slice(0, 8).map(r => ({
            '@type': 'Review',
            author: { '@type': 'Person', name: r.name || 'Client' },
            reviewRating: { '@type': 'Rating', ratingValue: String(r.rating || 5), bestRating: '5' },
            reviewBody: r.review || ''
          }))
        });
      };

      const MAX_VISIBLE_REVIEWS = 3;

      const renderReviews = (filter = 'all') => {
        activeFilter = filter;
        const filtered = allReviewsList
          .filter(item => {
            if (filter === 'all') return true;
            return item.divKey === filter;
          })
          .slice(0, MAX_VISIBLE_REVIEWS);

        if (filtered.length === 0) {
          reviewsGrid.innerHTML = `
            <div style="grid-column:1/-1;text-align:center;padding:48px 24px;background:rgba(255,255,255,0.02);border:1px dashed rgba(212,175,55,0.25);border-radius:16px;">
              <div style="font-size:2rem;margin-bottom:12px;">⭐</div>
              <p style="color:rgba(255,255,255,0.75);font-size:1rem;font-weight:600;margin-bottom:6px;">No Reviews Yet in This Category</p>
              <p style="color:rgba(255,255,255,0.45);font-size:0.88rem;margin-bottom:18px;">Be the first to share your experience with REEL.</p>
              <button type="button" class="btn-primary" onclick="openReviewModal()" style="padding:10px 24px;font-size:0.85rem;">Share Your Experience</button>
            </div>
          `;
          return;
        }

        reviewsGrid.innerHTML = filtered.map(item => {
          const stars = '★'.repeat(Math.min(5, Math.max(1, item.rating || 5)));
          const initials = (item.name || 'Client')
            .split(' ')
            .filter(Boolean)
            .map(n => n[0])
            .slice(0, 2)
            .join('')
            .toUpperCase() || 'RE';
          const isGoogle = item.source === 'google';
          const avatarHtml = item.avatar
            ? `<img src="${escReview(item.avatar)}" alt="${escReview(item.name)}" loading="lazy" onerror="this.remove();" />`
            : initials;
          const badgeHtml = isGoogle
            ? `<span class="review-badge-google">
                <svg viewBox="0 0 24 24" width="12" height="12"><path fill="#EA4335" d="M12 10.2v3.9h5.5c-.24 1.25-.98 2.31-2.08 3.02l3.36 2.61c1.96-1.81 3.09-4.47 3.09-7.63 0-.73-.07-1.44-.19-2.12H12z"/><path fill="#4285F4" d="M12 22c2.8 0 5.15-.93 6.87-2.51l-3.36-2.61c-.93.62-2.12.99-3.51.99-2.7 0-4.99-1.82-5.81-4.27H2.72v2.68C4.43 19.67 7.94 22 12 22z"/><path fill="#FBBC05" d="M6.19 13.6a6.03 6.03 0 0 1 0-3.2V7.72H2.72a9.99 9.99 0 0 0 0 8.56l3.47-2.68z"/><path fill="#34A853" d="M12 6.13c1.52 0 2.88.52 3.95 1.55l2.96-2.96C17.14 3.05 14.8 2 12 2 7.94 2 4.43 4.33 2.72 7.72l3.47 2.68C7.01 7.95 9.3 6.13 12 6.13z"/></svg>
                Google Review
              </span>`
            : `<span class="review-badge-verified">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>
                Verified Client
              </span>`;

          return `
            <div class="review-card ${isGoogle ? 'review-card-google' : ''}" data-division="${escReview(item.divKey)}">
              <div class="review-card-top">
                <div class="review-card-stars">${stars}</div>
                ${badgeHtml}
              </div>
              <div class="review-card-division">${escReview(item.division || 'Royalty Executive Empire')}</div>
              <div class="review-card-body">&ldquo;${escReview(item.review)}&rdquo;</div>
              <div class="review-card-footer">
                <div class="review-author-avatar">${avatarHtml}</div>
                <div class="review-author-info">
                  <div class="review-author-name">${escReview(item.name)}</div>
                  <div class="review-author-role">${escReview(item.role || (isGoogle ? 'Google Local Guide / Client' : 'Executive Client'))}</div>
                </div>
                ${isGoogle && item.sourceUrl ? `<a href="${escReview(item.sourceUrl)}" target="_blank" rel="noopener noreferrer" class="review-source-link">Google &nearr;</a>` : ''}
              </div>
            </div>
          `;
        }).join('');
      };

      const fetchCuratorGoogleReviews = async () => {
        try {
          const res = await fetch(CURATOR_POSTS_API, { cache: 'no-store' });
          if (!res.ok) throw new Error('Curator HTTP ' + res.status);
          const json = await res.json();
          const posts = Array.isArray(json.posts) ? json.posts : [];
          const mapped = posts
            .filter(p => p && (p.text || '').trim())
            .map(p => {
              const ratingItem = Array.isArray(p.data) ? p.data.find(d => d.name === 'rating') : null;
              const dateLabel = p.source_created_at
                ? new Date(p.source_created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
                : 'Google Maps';
              return {
                id: 'google_' + p.id,
                name: p.user_full_name || p.user_screen_name || 'Google Reviewer',
                role: `Google Maps · ${dateLabel}`,
                division: 'Google Reviews · Verified',
                divKey: 'google',
                rating: Number(ratingItem ? ratingItem.value : 5) || 5,
                review: (p.text || '').trim(),
                avatar: p.user_image || '',
                sourceUrl: p.url || window.reelGoogleReviewUrl,
                source: 'google',
                verified: true,
                featured: true,
                sortTs: p.source_created_at ? new Date(p.source_created_at).getTime() : 0
              };
            });
          if (mapped.length > 0) {
            try { localStorage.setItem(CURATOR_CACHE_KEY, JSON.stringify({ ts: Date.now(), items: mapped })); } catch (_) {}
            return mapped;
          }
        } catch (err) {
          console.warn('Curator API fetch fallback:', err);
        }
        try {
          const cached = JSON.parse(localStorage.getItem(CURATOR_CACHE_KEY) || 'null');
          if (cached && Array.isArray(cached.items)) return cached.items;
        } catch (_) {}
        return [];
      };

      const mountCuratorEmbedFallback = () => {
        const box = document.getElementById('curator-feed-default-feed-layout');
        if (!box || box.dataset.mounted) return;
        box.dataset.mounted = '1';
        box.style.display = 'block';
        const s = document.createElement('script');
        s.async = true;
        s.charset = 'UTF-8';
        s.src = `https://cdn.curator.io/published/${CURATOR_FEED_ID}.js`;
        document.body.appendChild(s);
      };

      const fetchAllReviews = async () => {
        try {
          const [fsSnap, gSettingsDoc, googleReviews] = await Promise.all([
            window.db ? window.db.collection('reviews').get().catch(() => null) : Promise.resolve(null),
            window.db ? window.db.collection('site_settings').doc('google_reviews').get().catch(() => null) : Promise.resolve(null),
            fetchCuratorGoogleReviews()
          ]);

          if (gSettingsDoc && gSettingsDoc.exists) {
            const gs = gSettingsDoc.data() || {};
            if (gs.reviewUrl) window.reelGoogleReviewUrl = gs.reviewUrl;
            else if (gs.placeId && gs.placeId.startsWith('ChIJ')) {
              window.reelGoogleReviewUrl = `https://search.google.com/local/writereview?placeid=${encodeURIComponent(gs.placeId)}`;
            }
            const cta = document.getElementById('btn-google-review-cta');
            if (cta && window.reelGoogleReviewUrl) cta.href = window.reelGoogleReviewUrl;
          }

          const firestoreReviews = [];
          if (fsSnap) {
            fsSnap.forEach(doc => {
              const data = doc.data();
              if (data.status === 'approved') {
                firestoreReviews.push({
                  id: doc.id,
                  name: data.name || 'Executive Client',
                  role: data.role || 'Verified Partner',
                  division: data.division || 'Royalty Executive Empire',
                  divKey: getDivKey(data.division),
                  rating: Number(data.rating) || 5,
                  review: data.review || '',
                  source: 'website',
                  verified: true,
                  featured: !!data.featured,
                  sortTs: data.timestamp && data.timestamp.seconds ? data.timestamp.seconds * 1000 : 0
                });
              }
            });
          }

          firestoreReviews.sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0) || (b.sortTs - a.sortTs));
          googleReviews.sort((a, b) => b.sortTs - a.sortTs);

          allReviewsList = [...googleReviews, ...firestoreReviews]
            .sort((a, b) => (b.sortTs || 0) - (a.sortTs || 0) || (b.featured ? 1 : 0) - (a.featured ? 1 : 0));

          if (googleReviews.length === 0 && firestoreReviews.length === 0) {
            mountCuratorEmbedFallback();
          }

          const totalCount = allReviewsList.length;
          const countEl = document.getElementById('dynamic-aggregate-count');
          if (countEl) {
            countEl.textContent = totalCount > 0
              ? `${totalCount} Verified ${totalCount === 1 ? 'Review' : 'Reviews'}${googleReviews.length ? ` (${googleReviews.length} from Google)` : ''}`
              : 'Verified Executive Endorsements';
          }

          const scoreEl = document.getElementById('dynamic-aggregate-score');
          if (scoreEl && totalCount > 0) {
            const avg = (allReviewsList.reduce((acc, r) => acc + (Number(r.rating) || 5), 0) / totalCount).toFixed(1);
            scoreEl.textContent = avg;
          }

          updateReviewsSchema(allReviewsList);
          renderReviews(activeFilter);
        } catch (err) {
          console.warn('Reviews fetch fallback:', err);
          renderReviews(activeFilter);
        }
      };

      const filterBtns = document.querySelectorAll('.review-filter-btn');
      filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
          filterBtns.forEach(b => b.classList.remove('active'));
          btn.classList.add('active');
          const targetDiv = btn.getAttribute('data-div') || 'all';
          renderReviews(targetDiv);
        });
      });

      window.reloadReelReviews = fetchAllReviews;

      renderReviews('all');
      fetchAllReviews();
    }
  };

  // Give Firebase a tiny moment to init if scripts loaded out of order
  setTimeout(renderDynamicContent, 100);

  // 14.b CONTACT FORM (Handled cleanly in Section 11 above)

  // 15. SHOPPING CART LOGIC
  let cart = [];
  try {
    cart = JSON.parse(localStorage.getItem('ree_cart')) || [];
  } catch (e) {
    console.warn("Local storage unavailable for cart", e);
  }

  window.addToCart = (id, name, price, image) => {
    const safeName = (name && name !== 'undefined') ? name : 'Unknown Product';
    const existing = cart.find(item => item.id === id);
    if (existing) {
      existing.qty += 1;
    } else {
      cart.push({ id, name: safeName, price: parseFloat(price) || 0, image, qty: 1 });
    }
    try { localStorage.setItem('ree_cart', JSON.stringify(cart)); } catch (e) { }
    updateCartCount();

    // Custom Toast for Cart
    const t = document.createElement('div');
    t.className = 'toast';
    t.innerHTML = `
      <div class="toast-icon">🛍️</div>
      <div class="toast-content">
        <h4>Added to Cart</h4>
        <p>${name}</p>
      </div>
    `;
    document.body.appendChild(t);
    setTimeout(() => t.classList.add('show'), 10);
    setTimeout(() => {
      t.classList.remove('show');
      setTimeout(() => t.remove(), 300);
    }, 3000);
  };

  const updateCartCount = () => {
    const count = cart.reduce((acc, item) => acc + item.qty, 0);
    document.querySelectorAll('.cart-count').forEach(el => {
      el.textContent = count;
      el.style.display = count > 0 ? 'flex' : 'none';
    });
  };


  // Shop Details Modal
  window.openShopModal = async (id) => {
    if (!window.db) return;
    try {
      const doc = await window.db.collection('products').doc(id).get();
      if (!doc.exists) return;
      const p = { id: doc.id, ...doc.data() };
      
      let modal = document.getElementById('shop-modal-overlay');
      if (!modal) {
        modal = document.createElement('div');
        modal.id = 'shop-modal-overlay';
        modal.className = 'power-modal-overlay';
        document.body.appendChild(modal);
      }
      
      modal.innerHTML = `
        <div class="power-modal-content">
          <button class="power-modal-close" id="shop-modal-close-btn">&times;</button>
          <div class="power-modal-grid">
            <div class="power-modal-media" style="background: url('${p.image}') center center/cover; min-height: 300px; border-radius: 8px;"></div>
            <div class="power-modal-info">
              <div class="power-modal-cat" style="color:var(--gold); font-size:0.8rem; text-transform:uppercase; margin-bottom:8px;">${p.category || 'Premium'}</div>
              <h2 style="font-family:var(--font-display); font-size:2rem; margin-bottom:12px;">${p.name || 'Premium Product'}</h2>
              <div style="font-size:1.5rem; color:#fff; margin-bottom:24px;">AED ${Number(p.price || 0).toFixed(2)}</div>
              <p style="color:var(--w60); line-height:1.6; margin-bottom:32px; white-space:pre-wrap;">${p.description || 'A premium executive product crafted to perfection.'}</p>
              <div class="power-modal-actions">
                <button class="btn-gold" style="width:100%; justify-content:center;" onclick="addToCart('${p.id}', '${(p.name||'').replace(/'/g, "\\'")}', ${Number(p.price)||0}, '${p.image}')">
                  Add to Cart
                </button>
              </div>
            </div>
          </div>
        </div>
      `;
      
      modal.classList.add('open');
      document.body.style.overflow = 'hidden';
      
      document.getElementById('shop-modal-close-btn').addEventListener('click', () => {
        modal.classList.remove('open');
        document.body.style.overflow = '';
      });
      modal.addEventListener('click', (e) => {
        if (e.target === modal) {
          modal.classList.remove('open');
          document.body.style.overflow = '';
        }
      });
    } catch (e) {
      console.error("Error opening shop modal:", e);
    }
  };


  // WhatsApp Checkout
  const waBtn = document.getElementById('whatsapp-checkout-btn');
  if (waBtn) {
    waBtn.addEventListener('click', async () => {
      if (cart.length === 0) return alert("Your cart is empty!");
      let text = "Hello REEL, I would like to place an order:%0A%0A";
      let subtotal = 0;
      cart.forEach(item => {
        text += `- ${item.qty}x ${item.name} (AED ${item.price.toFixed(2)} each)%0A`;
        subtotal += (item.price * item.qty);
      });

      let finalTotal = subtotal;
      try {
        if (window.db) {
          const taxDoc = await window.db.collection('settings').doc('tax').get();
          if (taxDoc.exists) {
            const d = taxDoc.data();
            if (d.enabled === 'yes') finalTotal += finalTotal * (parseFloat(d.rate) / 100);
          }
          const discountDoc = await window.db.collection('settings').doc('discount').get();
          if (discountDoc.exists) {
            const d = discountDoc.data();
            const discountPercent = parseFloat(d.percent) || 0;
            if (discountPercent > 0) finalTotal -= finalTotal * (discountPercent / 100);
          }
        }
      } catch (e) { }

      text += `%0A*Total: AED ${finalTotal.toFixed(2)}*`;

      // Save order to Firebase
      if (window.db) {
        try {
          await window.db.collection('orders').add({
            items: cart,
            subtotal: subtotal,
            total: finalTotal,
            date: new Date().toLocaleString(),
            timestamp: firebase.firestore.FieldValue.serverTimestamp(),
            status: 'pending'
          });
          // Clear cart after order is initiated
          cart = [];
          try { localStorage.removeItem('ree_cart'); } catch (e) { }
          if (typeof renderCartPage === 'function') renderCartPage();
          updateCartCount();
        } catch (err) { console.warn("Could not save order to Firebase:", err); }
      }

      // REEL WhatsApp Business Numbers
      const phoneNumber = "971561347581"; // UAE: +971 56 134 7581
      const waLink = `https://wa.me/${phoneNumber}?text=${text}`;
      window.open(waLink, '_blank');
    });
  }

  updateCartCount();

});

/* =================================================================
   CURRENCY SWITCHER — Global Module
   ================================================================= */
(function () {
  const switcher = document.getElementById('currency-switcher');
  const btn = document.getElementById('currency-btn');
  const dropdown = document.getElementById('currency-dropdown');
  const labelEl = document.getElementById('currency-label');

  // State
  window.REEL_CURRENCY = {
    code: 'NGN',
    symbol: '₦',
    rate: 1,
  };

  window.applyGlobalCurrency = function () {
    const cur = window.REEL_CURRENCY || { code: 'NGN', symbol: '₦', rate: 1 };
    document.querySelectorAll('[data-base-price]').forEach(el => {
      const base = parseFloat(el.dataset.basePrice);
      if (!isNaN(base)) {
        const converted = base * cur.rate;
        el.textContent = cur.symbol + ' ' + converted.toLocaleString('en-US', {
          maximumFractionDigits: cur.code === 'NGN' ? 0 : 2
        });
      }
    });
    if (typeof window.calcROI === 'function') window.calcROI();
  };

  if (!switcher || !btn || !dropdown) {
    // Even if no switcher on page, restore and apply currency
    const saved = localStorage.getItem('reel_currency');
    if (saved && saved !== 'NGN') {
      const rates = {
        AED: { symbol: 'AED', rate: 0.00021 },
        USD: { symbol: '$', rate: 0.000057 },
        GBP: { symbol: '£', rate: 0.000045 }
      };
      if (rates[saved]) {
        window.REEL_CURRENCY = { code: saved, symbol: rates[saved].symbol, rate: rates[saved].rate };
        window.applyGlobalCurrency();
      }
    }
    return;
  }

  // Toggle
  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    const isOpen = switcher.classList.toggle('open');
    btn.setAttribute('aria-expanded', isOpen);
  });

  // Close on outside click
  document.addEventListener('click', (e) => {
    if (!switcher.contains(e.target)) {
      switcher.classList.remove('open');
      btn.setAttribute('aria-expanded', 'false');
    }
  });

  // Select option handler
  function selectCurrencyOption(opt) {
    dropdown.querySelectorAll('.currency-option').forEach(o => {
      o.classList.remove('active');
      o.setAttribute('aria-selected', 'false');
    });
    opt.classList.add('active');
    opt.setAttribute('aria-selected', 'true');

    const code   = opt.dataset.code;
    const symbol = opt.dataset.symbol;
    const rate   = parseFloat(opt.dataset.rate);

    window.REEL_CURRENCY = { code, symbol, rate };
    localStorage.setItem('reel_currency', code);

    // Update button label with clean text only (no emoji flags)
    if (labelEl) labelEl.textContent = opt.querySelector('.currency-code').textContent;

    switcher.classList.remove('open');
    btn.setAttribute('aria-expanded', 'false');

    window.applyGlobalCurrency();
  }

  dropdown.querySelectorAll('.currency-option').forEach(opt => {
    opt.addEventListener('click', () => selectCurrencyOption(opt));
  });

  // Restore saved currency on load
  const savedCode = localStorage.getItem('reel_currency');
  if (savedCode) {
    const savedOpt = dropdown.querySelector(`.currency-option[data-code="${savedCode}"]`);
    if (savedOpt) {
      selectCurrencyOption(savedOpt);
    }
  }
})();


/* =================================================================
   ROI / INVESTMENT CALCULATOR — Real Estate Page
   ================================================================= */
(function () {
  const valInput    = document.getElementById('roi-value');
  const downInput   = document.getElementById('roi-down');
  const tenureInput = document.getElementById('roi-tenure');
  const yieldInput  = document.getElementById('roi-yield');

  if (!valInput) return; // Only runs on real-estate.html

  const valLabel    = document.getElementById('roi-value-label');
  const downLabel   = document.getElementById('roi-down-label');
  const tenureLabel = document.getElementById('roi-tenure-label');
  const yieldLabel  = document.getElementById('roi-yield-label');

  const equityEl    = document.getElementById('roi-res-equity');
  const loanEl      = document.getElementById('roi-res-loan');
  const monthlyEl   = document.getElementById('roi-res-monthly');
  const rentalEl    = document.getElementById('roi-res-rental');

  const fmt = (n) => {
    const cur = window.REEL_CURRENCY || { symbol: '₦', rate: 1 };
    const converted = n * cur.rate;
    return cur.symbol + ' ' + converted.toLocaleString('en-US', { maximumFractionDigits: 0 });
  };

  window.calcROI = () => {
    const propVal  = parseInt(valInput.value);
    const downPct  = parseInt(downInput.value) / 100;
    const tenureYr = parseInt(tenureInput.value);
    const yld      = parseFloat(yieldInput.value) / 100;

    const equity  = propVal * downPct;
    const loan    = propVal - equity;
    const annRate = 0.15; // 15% annual interest estimate (Nigeria)
    const months  = tenureYr * 12;
    const mRate   = annRate / 12;
    const monthly = mRate === 0 ? loan / months
      : loan * (mRate * Math.pow(1 + mRate, months)) / (Math.pow(1 + mRate, months) - 1);
    const rental = propVal * yld;

    if (valLabel)    valLabel.textContent    = fmt(propVal);
    if (downLabel)   downLabel.textContent   = downInput.value + '%';
    if (tenureLabel) tenureLabel.textContent = tenureInput.value + (tenureInput.value === '1' ? ' Year' : ' Years');
    if (yieldLabel)  yieldLabel.textContent  = yieldInput.value + '% p.a.';
    if (equityEl)    equityEl.textContent    = fmt(equity);
    if (loanEl)      loanEl.textContent      = fmt(loan);
    if (monthlyEl)   monthlyEl.textContent   = fmt(monthly);
    if (rentalEl)    rentalEl.textContent    = fmt(rental);
  };

  [valInput, downInput, tenureInput, yieldInput].forEach(inp => {
    inp.addEventListener('input', window.calcROI);
  });

  window.calcROI(); // Run on page load
})();


/* =================================================================
   SCHEDULE INSPECTION MODAL — Real Estate Page
   ================================================================= */
(function () {
  const overlay = document.getElementById('inspect-modal-overlay');
  const closeBtn = document.getElementById('inspect-modal-close');
  const form = document.getElementById('inspect-form');

  if (!overlay) return;

  const closeModal = () => {
    overlay.classList.remove('open');
    document.body.style.overflow = '';
  };

  if (closeBtn) closeBtn.addEventListener('click', closeModal);

  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) closeModal();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && overlay.classList.contains('open')) closeModal();
  });

  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();

      const name     = document.getElementById('insp-name')?.value.trim() || '';
      const phone    = document.getElementById('insp-phone')?.value.trim() || '';
      const email    = document.getElementById('insp-email')?.value.trim() || 'Not provided';
      const propType = document.getElementById('insp-property')?.value || 'Not specified';
      const date     = document.getElementById('insp-date')?.value || 'Flexible';
      const notes    = document.getElementById('insp-message')?.value.trim() || '';

      if (!name || !phone) {
        alert('Please provide your name and phone/WhatsApp number.');
        return;
      }

      const msg =
        `🏠 *REEL Properties — Private Inspection Request*\n\n` +
        `*Name:* ${name}\n` +
        `*Phone/WhatsApp:* ${phone}\n` +
        `*Email:* ${email}\n` +
        `*Property Interest:* ${propType}\n` +
        `*Preferred Date:* ${date}\n` +
        `*Notes:* ${notes || 'None'}\n\n` +
        `_Sent from reelholding.com.ng_`;

      window.open(`https://wa.me/2348067029444?text=${encodeURIComponent(msg)}`, '_blank');
      closeModal();
      form.reset();
    });
  }
})();


/* =================================================================
   PROPERTY FILTER BAR — Real Estate Page
   ================================================================= */
(function () {
  const chips = document.querySelectorAll('.re-chip');
  const countEl = document.getElementById('re-prop-count');
  if (!chips.length) return;

  let currentFilter = 'all';

  const applyFilter = () => {
    const cards = document.querySelectorAll('#properties-grid .listing-card, #properties-grid article');
    let visible = 0;

    cards.forEach(card => {
      const cat = (card.dataset.category || card.dataset.cat || '').toLowerCase();
      const show = currentFilter === 'all' || cat.includes(currentFilter);
      card.style.display = show ? '' : 'none';
      if (show) visible++;
    });

    if (countEl) {
      countEl.textContent = currentFilter === 'all'
        ? (visible > 0 ? visible : 'All')
        : visible;
    }
  };

  chips.forEach(chip => {
    chip.addEventListener('click', () => {
      chips.forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      currentFilter = chip.dataset.filter || 'all';
      applyFilter();
    });
  });

  // Observe when Firebase loads cards so filter count updates
  const propertiesGrid = document.getElementById('properties-grid');
  if (propertiesGrid) {
    const observer = new MutationObserver(applyFilter);
    observer.observe(propertiesGrid, { childList: true, subtree: true });
  }
})();



/* ====================================================================
   LUXURY CONCIERGE & PRIVATE 2026 PORTFOLIO MODAL LOGIC
   ==================================================================== */
(function initLuxuryFeatures() {
  // 1. Unified Floating Concierge Logic
  const concierge = document.getElementById('reel-concierge');
  const toggleBtn = document.getElementById('reel-concierge-toggle');
  const panel = document.getElementById('reel-concierge-panel');
  const closeBtn = document.getElementById('reel-concierge-close');

  if (toggleBtn && panel) {
    const openConcierge = () => {
      panel.classList.add('is-open');
      toggleBtn.setAttribute('aria-expanded', 'true');
      panel.setAttribute('aria-hidden', 'false');
    };

    const closeConcierge = () => {
      panel.classList.remove('is-open');
      toggleBtn.setAttribute('aria-expanded', 'false');
      panel.setAttribute('aria-hidden', 'true');
    };

    toggleBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (panel.classList.contains('is-open')) {
        closeConcierge();
      } else {
        openConcierge();
      }
    });

    if (closeBtn) {
      closeBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        closeConcierge();
      });
    }

    // Close when clicking outside
    document.addEventListener('click', (e) => {
      if (panel.classList.contains('is-open') && !concierge.contains(e.target)) {
        closeConcierge();
      }
    });

    // Close on Escape key
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && panel.classList.contains('is-open')) {
        closeConcierge();
      }
    });
  }

  // 2. Private 2026 Executive Portfolio Modal & Lead Capture
  const portfolioModal = document.getElementById('reel-portfolio-modal');
  const portfolioCloseBtn = document.getElementById('reel-portfolio-close');
  const portfolioForm = document.getElementById('reel-portfolio-form');
  const portfolioSuccess = document.getElementById('reel-portfolio-success');

  window.openPortfolioModal = function(e) {
    if (e) e.preventDefault();
    if (portfolioModal) {
      portfolioModal.classList.add('is-active');
      portfolioModal.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
    }
  };

  window.closePortfolioModal = function() {
    if (portfolioModal) {
      portfolioModal.classList.remove('is-active');
      portfolioModal.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
      if (portfolioForm) portfolioForm.style.display = '';
      if (portfolioSuccess) portfolioSuccess.style.display = 'none';
    }
  };

  // Bind all triggers with class .btn-open-portfolio or href="#download-portfolio"
  document.querySelectorAll('.btn-open-portfolio, a[href="#download-portfolio"]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      window.openPortfolioModal(e);
    });
  });

  if (portfolioCloseBtn) {
    portfolioCloseBtn.addEventListener('click', window.closePortfolioModal);
  }

  if (portfolioModal) {
    portfolioModal.addEventListener('click', (e) => {
      if (e.target === portfolioModal) {
        window.closePortfolioModal();
      }
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && portfolioModal && portfolioModal.classList.contains('is-active')) {
      window.closePortfolioModal();
    }
  });

  // Handle lead submission
  if (portfolioForm) {
    portfolioForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const name = document.getElementById('port-name')?.value || '';
      const email = document.getElementById('port-email')?.value || '';
      const phone = document.getElementById('port-phone')?.value || '';
      const interest = document.getElementById('port-interest')?.value || 'All Divisions';
      const range = document.getElementById('port-range')?.value || 'General Portfolio';

      const leadData = {
        name,
        email,
        phone,
        interest,
        range,
        timestamp: new Date().toISOString(),
        source: 'Main Holding 2026 Executive Portfolio Download'
      };

      try {
        const stored = JSON.parse(localStorage.getItem('reel_private_leads') || '[]');
        stored.push(leadData);
        localStorage.setItem('reel_private_leads', JSON.stringify(stored));
      } catch (err) {}

      // Trigger actual download of the 2026 Executive Portfolio PDF
      const downloadLink = document.createElement('a');
      downloadLink.href = 'REEL_2026_Executive_Portfolio.pdf';
      downloadLink.download = 'REEL_2026_Executive_Portfolio.pdf';
      downloadLink.target = '_blank';
      document.body.appendChild(downloadLink);
      downloadLink.click();
      document.body.removeChild(downloadLink);

      // Transition to luxury success state inside modal
      portfolioForm.style.display = 'none';
      if (portfolioSuccess) {
        portfolioSuccess.style.display = 'block';
      }
    });
  }

  // 3. Subtle Parallax & Scroll Entrance Reveals
  const revealElements = document.querySelectorAll('.card, .division-card, .founder-quote-card, .service-card');
  revealElements.forEach(el => el.classList.add('reveal-on-scroll'));

  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-revealed');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    document.querySelectorAll('.reveal-on-scroll').forEach(el => revealObserver.observe(el));
  } else {
    document.querySelectorAll('.reveal-on-scroll').forEach(el => el.classList.add('is-revealed'));
  }

  // Subtle Hero Parallax
  const heroSection = document.querySelector('.hero, .hero-section, #home');
  if (heroSection) {
    window.addEventListener('scroll', () => {
      const scrolled = window.pageYOffset;
      if (scrolled < 900) {
        heroSection.style.backgroundPositionY = `${scrolled * 0.3}px`;
      }
    }, { passive: true });
  }
})();
