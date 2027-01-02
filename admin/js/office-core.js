/**
 * REEL Executive Office — Shared Core Controller
 * Handles Auth Guard, Sidebar/Topbar Shell, Timezone Clock, Backups,
 * Media/3000px Upload Pipeline, Live Counters, Scheduler, and Entity List Rendering.
 */
(function () {
  'use strict';

  const ADMIN_EMAILS = ['royaltyexecutiveempire@gmail.com', 'admin@royaltyexecutiveempire.com'];
  const isAllowedAdmin = (email) => ADMIN_EMAILS.includes(String(email || '').toLowerCase());
  const IMGBB_API_KEY = '40fad5b164f7be1f49b470b9563cc0c7';
  const IMG_SETTINGS_KEY = 'reel_image_settings_v1';

  const NAV_GROUPS = [
    {
      label: 'Executive Desk',
      items: [
        { key: 'overview', label: 'Overview Desk', href: 'index.html', icon: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>' },
        { key: 'holding', label: 'REEL Holding', href: 'holding.html', icon: '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>' }
      ]
    },
    {
      label: 'The 4 Divisions',
      items: [
        { key: 'tech-hub', label: 'REEL Tech Hub', href: 'tech-hub.html', badgeId: 'sb-count-tech', icon: '<rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/>' },
        { key: 'properties', label: 'REEL Properties', href: 'properties.html', badgeId: 'sb-count-prop', icon: '<path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>' },
        { key: 'auto-centre', label: 'REEL Auto Centre', href: 'auto-centre.html', badgeId: 'sb-count-auto', icon: '<path d="M5 17H3a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2h1.5l2-3h9l2 3H21a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2h-2"/><circle cx="7" cy="17" r="2"/><circle cx="17" cy="17" r="2"/>' },
        { key: 'global-palace', label: 'REEL Global Palace', href: 'global-palace.html', badgeId: 'sb-count-palace', icon: '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>' }
      ]
    },
    {
      label: 'Inbox, Finance & Docs',
      items: [
        { key: 'inbox', label: 'Inbox & Messages', href: 'inbox.html', badgeId: 'sb-count-inbox', icon: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>' },
        { key: 'finance', label: 'Receipt & Invoice', href: 'finance.html', badgeId: 'sb-count-finance', icon: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/>' },
        { key: 'contracts', label: 'Lease Contracts', href: 'contracts.html', badgeId: 'sb-count-contracts', icon: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><path d="M9 15l2 2 4-4"/>' },
        { key: 'availability', label: 'Availability List', href: 'availability.html', badgeId: 'sb-count-availability', icon: '<rect x="3" y="4" width="18" height="16" rx="2"/><line x1="3" y1="10" x2="21" y2="10"/><line x1="9" y1="4" x2="9" y2="20"/>' },
        { key: 'documents', label: 'Document Backups', href: 'documents.html', badgeId: 'sb-count-documents', icon: '<path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/>' }
      ]
    }
  ];

  const QUICK_DESTINATIONS = [
    { label: 'Overview Desk', sub: 'Executive Home', href: 'index.html' },
    { label: 'Manage Blog (All Sites)', sub: 'REEL Holding', href: 'holding.html#blog' },
    { label: 'Post Scheduler', sub: 'REEL Holding', href: 'holding.html#scheduler' },
    { label: 'Push Alerts & Broadcast', sub: 'REEL Holding', href: 'holding.html#notifications' },
    { label: 'Image & Poster Settings (3000px)', sub: 'REEL Holding', href: 'holding.html#image-settings' },
    { label: 'REEL Tech Hub Catalog', sub: 'Division Page', href: 'tech-hub.html' },
    { label: 'REEL Properties Manager', sub: 'Division Page', href: 'properties.html' },
    { label: 'REEL Auto Centre Fleet', sub: 'Division Page', href: 'auto-centre.html' },
    { label: 'REEL Global Palace Services', sub: 'Division Page', href: 'global-palace.html' },
    { label: 'Messages', sub: 'Inbox', href: 'inbox.html#messages' },
    { label: 'Customer Reviews', sub: 'Inbox', href: 'inbox.html#reviews' },
    { label: 'REEL AI Consultations', sub: 'Inbox', href: 'inbox.html#chats' },
    { label: 'Receipt & Invoice Generator', sub: 'Finance', href: 'finance.html' },
    { label: 'Commercial Lease Contracts', sub: 'REEL Properties Legal', href: 'contracts.html' },
    { label: 'Apartment Availability List', sub: 'REEL Properties Vacancy', href: 'availability.html' },
    { label: 'Document Backups & History', sub: 'All Issued PDFs & PNGs', href: 'documents.html' },
    { label: 'Main Website', sub: 'Public Site (New Tab)', href: '../index.html', newTab: true }
  ];

  // ── Real-Time Audio Chime & Interactive Toasts ──
  window.playAdminChime = function () {
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      const ctx = new Ctx();
      const now = ctx.currentTime;
      [659.25, 880].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + idx * 0.11);
        gain.gain.setValueAtTime(0.001, now + idx * 0.11);
        gain.gain.exponentialRampToValueAtTime(0.12, now + idx * 0.11 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.11 + 0.32);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.11);
        osc.stop(now + idx * 0.11 + 0.34);
      });
    } catch (_) {}
  };

  window.showToast = function (title, msg, icon = 'check', actionLabel, onAction) {
    const svgs = {
      check: '<circle cx="12" cy="12" r="10"/><polyline points="9 12 12 15 16 9"/>',
      info: '<circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/>',
      delete: '<circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/>'
    };
    const t = document.createElement('div');
    t.className = 'toast';
    t.innerHTML = `
      <div class="toast-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16">${svgs[icon] || svgs.check}</svg></div>
      <div class="toast-text" style="min-width:0;flex:1;"><strong>${escapeHtml(title)}</strong><span>${escapeHtml(msg)}</span></div>
      ${actionLabel ? `<button type="button" class="toast-action-btn">${escapeHtml(actionLabel)}</button>` : ''}
    `;
    if (actionLabel && typeof onAction === 'function') {
      const actBtn = t.querySelector('.toast-action-btn');
      if (actBtn) actBtn.addEventListener('click', () => { onAction(); t.remove(); });
    }
    document.body.appendChild(t);
    setTimeout(() => {
      t.classList.add('out');
      setTimeout(() => t.remove(), 350);
    }, actionLabel ? 6500 : 3200);
  };

  function escapeHtml(str) {
    return String(str ?? '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  }
  window.escapeHtml = escapeHtml;

  // ── Image Path & Fallback Helpers ──
  window.formatAdminImg = (src) => {
    if (!src) return '';
    const s = String(src).trim();
    const ibbMatch = s.match(/^https?:\/\/i\.ibb\.co\/(.+)$/i);
    if (ibbMatch) {
      return `https://wsrv.nl/?url=${encodeURIComponent('i.ibb.co/' + ibbMatch[1])}&w=800&output=webp`;
    }
    if (s.startsWith('http://') || s.startsWith('https://') || s.startsWith('data:') || s.startsWith('blob:')) return s;
    if (s.startsWith('/Images/')) return '..' + s;
    if (s.startsWith('Images/')) return '../' + s;
    return s;
  };

  window.handleThumbErr = (el, type) => {
    if (!el) return;
    el.onerror = null;
    const s = el.src || '';
    const fallbackBox = () => {
      el.style.display = 'none';
      if (el.parentElement) {
        const labels = { blog: 'Blog', property: 'Prop', tech_product: 'Tech', palace_service: 'Palace', auto_car: 'Auto', product: 'Shop' };
        el.parentElement.innerHTML = `<span style="font-size:0.66rem;font-weight:700;color:var(--amber);text-transform:uppercase;">${labels[type] || 'REEL'}</span>`;
      }
    };
    if (s.endsWith('.png')) {
      el.src = s.slice(0, -4) + '.webp';
      el.onerror = () => { el.onerror = fallbackBox; el.src = '../Images/BG/logo%20bg.png'; };
      return;
    }
    if (s.endsWith('.webp')) {
      el.src = s.slice(0, -5) + '.png';
      el.onerror = () => { el.onerror = fallbackBox; el.src = '../Images/BG/logo%20bg.png'; };
      return;
    }
    el.src = '../Images/BG/logo%20bg.png';
    el.onerror = fallbackBox;
  };

  // ── 3000 x 3000 px Poster & Upload Pipeline ──
  window.getReelImageSettings = () => {
    try {
      const saved = JSON.parse(localStorage.getItem(IMG_SETTINGS_KEY) || '{}');
      return {
        dimension: saved.dimension !== undefined ? Number(saved.dimension) : 3000,
        defaultFit: saved.defaultFit || '1-1',
        normalizeSquare: saved.normalizeSquare !== undefined ? Boolean(saved.normalizeSquare) : true
      };
    } catch {
      return { dimension: 3000, defaultFit: '1-1', normalizeSquare: true };
    }
  };

  window.preparePosterFile = async function (file) {
    const cfg = window.getReelImageSettings();
    const target = cfg.dimension;
    if (!target || (!cfg.normalizeSquare && target === 0)) return file;
    return new Promise((resolve) => {
      const img = new Image();
      const objUrl = URL.createObjectURL(file);
      img.onload = () => {
        URL.revokeObjectURL(objUrl);
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        if (cfg.normalizeSquare) {
          canvas.width = target;
          canvas.height = target;
          ctx.fillStyle = '#080808';
          ctx.fillRect(0, 0, target, target);
          const scale = cfg.defaultFit === '1-1-crop'
            ? Math.max(target / img.width, target / img.height)
            : Math.min(target / img.width, target / img.height);
          const dw = Math.round(img.width * scale);
          const dh = Math.round(img.height * scale);
          const dx = Math.round((target - dw) / 2);
          const dy = Math.round((target - dh) / 2);
          ctx.drawImage(img, dx, dy, dw, dh);
        } else {
          let w = img.width, h = img.height;
          if (w > target || h > target) {
            if (w > h) { h = Math.round((h * target) / w); w = target; }
            else { w = Math.round((w * target) / h); h = target; }
          }
          canvas.width = w;
          canvas.height = h;
          ctx.drawImage(img, 0, 0, w, h);
        }
        canvas.toBlob((blob) => {
          resolve(blob ? new File([blob], file.name.replace(/\.[^.]+$/, '.jpg'), { type: 'image/jpeg' }) : file);
        }, 'image/jpeg', 0.9);
      };
      img.onerror = () => { URL.revokeObjectURL(objUrl); resolve(file); };
      img.src = objUrl;
    });
  };

  window.uploadOrCompressImage = async function (file) {
    if (!file) return '';
    const cfg = window.getReelImageSettings();
    const preparedFile = await window.preparePosterFile(file);
    try {
      const base64Image = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(preparedFile);
        reader.onload = () => resolve(reader.result.split(',')[1]);
        reader.onerror = reject;
      });
      const formData = new FormData();
      formData.append('image', base64Image);
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 12000);
      const res = await fetch(`https://api.imgbb.com/1/upload?key=${IMGBB_API_KEY}`, {
        method: 'POST',
        body: formData,
        signal: controller.signal
      });
      clearTimeout(timeout);
      const data = await res.json();
      if (data && data.success && data.data && data.data.url) return data.data.url;
    } catch (e) {
      console.warn('ImgBB upload bypassed/failed, using local canvas compression:', e);
    }

    return new Promise((resolve) => {
      const img = new Image();
      const objUrl = URL.createObjectURL(preparedFile);
      img.onload = () => {
        URL.revokeObjectURL(objUrl);
        const canvas = document.createElement('canvas');
        let w = img.width, h = img.height;
        const maxDim = cfg.dimension || 3000;
        if (w > maxDim || h > maxDim) {
          if (w > h) { h = Math.round((h * maxDim) / w); w = maxDim; }
          else { w = Math.round((w * maxDim) / h); h = maxDim; }
        }
        canvas.width = w;
        canvas.height = h;
        canvas.getContext('2d').drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/jpeg', 0.86));
      };
      img.onerror = () => {
        URL.revokeObjectURL(objUrl);
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.readAsDataURL(preparedFile);
      };
      img.src = objUrl;
    });
  };

  // ── Shared Live Image-Fit Preview Helper ──
  window.bindImageFitPreview = function ({ fileInputId, fitSelectId, previewBoxId, previewFrameId, previewImgId, modeTagId }) {
    const fitSelect = document.getElementById(fitSelectId);
    const previewImg = document.getElementById(previewImgId);
    const previewFrame = document.getElementById(previewFrameId);
    const previewBox = document.getElementById(previewBoxId);
    const modeTag = document.getElementById(modeTagId);
    const fileInput = document.getElementById(fileInputId);

    const update = () => {
      if (!fitSelect || !previewImg || !previewFrame) return;
      const val = fitSelect.value || '1-1';
      const label = fitSelect.options[fitSelect.selectedIndex]?.text || val;
      if (modeTag) {
        modeTag.textContent = label.split('—')[0].replace(/[\u2705\u2713\u25A0\u25A3\u25A5\u25A9\u25A4\u25AA\u25AB\u25A7]/g, '').trim() || val;
      }
      previewFrame.style.aspectRatio = '';
      previewFrame.style.height = '';
      previewImg.style.objectFit = 'contain';
      previewImg.style.height = 'auto';
      previewImg.style.maxHeight = '';

      if (val === 'contain') { previewFrame.style.height = '260px'; previewImg.style.objectFit = 'contain'; previewImg.style.maxHeight = '260px'; }
      else if (val === 'cover') { previewFrame.style.height = '220px'; previewImg.style.objectFit = 'cover'; previewImg.style.height = '100%'; }
      else if (val === '16-9') { previewFrame.style.aspectRatio = '16/9'; previewImg.style.objectFit = 'contain'; }
      else if (val === '16-9-crop') { previewFrame.style.aspectRatio = '16/9'; previewImg.style.objectFit = 'cover'; previewImg.style.height = '100%'; }
      else if (val === '4-3') { previewFrame.style.aspectRatio = '4/3'; previewImg.style.objectFit = 'contain'; }
      else if (val === '4-3-crop') { previewFrame.style.aspectRatio = '4/3'; previewImg.style.objectFit = 'cover'; previewImg.style.height = '100%'; }
      else if (val === '1-1') { previewFrame.style.aspectRatio = '1/1'; previewImg.style.objectFit = 'contain'; }
      else if (val === '1-1-crop') { previewFrame.style.aspectRatio = '1/1'; previewImg.style.objectFit = 'cover'; previewImg.style.height = '100%'; }
      else if (val === 'poster') { previewFrame.style.aspectRatio = '3/4'; previewImg.style.objectFit = 'contain'; }
    };

    if (fileInput) {
      const renderThumbsAndPreview = (fileList) => {
        const files = Array.from(fileList || []);
        if (!files.length) return;
        const first = files[0];
        const reader = new FileReader();
        reader.onload = (evt) => {
          if (previewImg && previewBox) {
            previewImg.src = evt.target.result;
            previewBox.style.display = 'block';
            update();
          }
        };
        reader.readAsDataURL(first);

        let strip = document.getElementById(`${fileInputId}-gallery-strip`);
        if (files.length > 1) {
          if (!strip) {
            strip = document.createElement('div');
            strip.id = `${fileInputId}-gallery-strip`;
            strip.className = 'drop-gallery-strip';
            fileInput.insertAdjacentElement('afterend', strip);
          }
          strip.innerHTML = '';
          files.slice(0, 5).forEach((f) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'drop-gallery-thumb';
            btn.title = f.name;
            const fr = new FileReader();
            fr.onload = (e2) => {
              btn.innerHTML = `<img src="${e2.target.result}" alt="" />`;
              btn.addEventListener('click', () => {
                if (previewImg && previewBox) {
                  previewImg.src = e2.target.result;
                  previewBox.style.display = 'block';
                  update();
                }
              });
            };
            fr.readAsDataURL(f);
            strip.appendChild(btn);
          });
        } else if (strip) {
          strip.remove();
        }
      };

      fileInput.addEventListener('change', (e) => renderThumbsAndPreview(e.target.files));
      fileInput.addEventListener('dragover', (e) => {
        e.preventDefault();
        fileInput.classList.add('drag-over');
      });
      fileInput.addEventListener('dragleave', () => fileInput.classList.remove('drag-over'));
      fileInput.addEventListener('drop', (e) => {
        e.preventDefault();
        fileInput.classList.remove('drag-over');
        if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files.length) {
          try {
            const dt = new DataTransfer();
            Array.from(e.dataTransfer.files).slice(0, 5).forEach(f => dt.items.add(f));
            fileInput.files = dt.files;
          } catch (_) {}
          renderThumbsAndPreview(e.dataTransfer.files);
        }
      });
    }
    if (fitSelect) fitSelect.addEventListener('change', update);
    return update;
  };

  // ── Shared Entity List Renderer (with Search, Filter, Quick Status, Duplicate, Edit, Featured, Delete) ──
  window.renderEntityList = function ({ arr, containerId, type, col, searchQuery = '', statusFilter = 'ALL', statusOptions, onEdit, onDuplicate, onAfterDelete, onAfterToggle }) {
    const c = document.getElementById(containerId);
    if (!c) return;

    const q = (searchQuery || '').trim().toLowerCase();
    const sf = (statusFilter || 'ALL').toUpperCase();

    const filtered = arr.filter((item) => {
      const title = (item.title || item.name || '').toLowerCase();
      const cat = (item.category || '').toLowerCase();
      const loc = (item.location || '').toLowerCase();
      const st = (item.status || '').toUpperCase();
      if (sf !== 'ALL' && st !== sf) return false;
      if (q && !title.includes(q) && !cat.includes(q) && !loc.includes(q)) return false;
      return true;
    });

    if (filtered.length === 0) {
      c.innerHTML = `<div class="empty-state">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="16"/><line x1="8" y1="12" x2="16" y2="12"/></svg>
        <p>${arr.length === 0 ? 'No items yet. Add your first entry using the form.' : 'No items match your current search or filter.'}</p>
      </div>`;
      return;
    }

    const statusBadgeMap = {
      'AVAILABLE': 'badge-available',
      'IN STOCK': 'badge-available',
      'PUBLISHED': 'badge-available',
      'UNDER OFFER': 'badge-underoffer',
      'UNDEROFFER': 'badge-underoffer',
      'PRE-ORDER': 'badge-underoffer',
      'SCHEDULED': 'badge-underoffer',
      'BOOKED': 'badge-underoffer',
      'SOLD': 'badge-sold',
      'OUT OF STOCK': 'badge-sold',
      'ARCHIVED': 'badge-sold',
      'COMING SOON': 'badge-comingsoon'
    };

    c.innerHTML = '';
    filtered.forEach((item) => {
      const idx = arr.findIndex((x) => x.id === item.id);
      const div = document.createElement('div');
      div.className = 'admin-list-item';
      const imgSrc = item.image || '';
      const title = escapeHtml(item.title || item.name || '(Untitled)');
      const sub = escapeHtml(item.date || item.category || (item.price ? `$${item.price}` : ''));
      const statusVal = (item.status || '').toUpperCase();
      const badgeClass = statusBadgeMap[statusVal] || '';
      const statusBadge = item.status ? `<span class="badge-status ${badgeClass || 'badge-underoffer'}">${escapeHtml(item.status)}</span>` : '';
      const isFeatured = item.featured === true || item.featured === 'true';

      const featuredBtnHtml = type === 'property' ? `
        <button type="button" class="btn-outline btn-toggle-featured" data-id="${item.id}" data-featured="${isFeatured}" style="padding:6px 10px;font-size:0.74rem;${isFeatured ? 'border-color:var(--amber);background:var(--amber-soft);color:var(--gold-bright);' : ''}">
          ${isFeatured ? 'Featured' : 'Mark Featured'}
        </button>` : '';

      const editBtnHtml = typeof onEdit === 'function' ? `
        <button type="button" class="btn-primary btn-edit-item" data-id="${item.id}" style="padding:6px 12px;font-size:0.75rem;box-shadow:none;">
          Edit
        </button>` : '';

      const duplicateBtnHtml = typeof onDuplicate === 'function' ? `
        <button type="button" class="btn-outline btn-duplicate-item" data-id="${item.id}" style="padding:6px 10px;font-size:0.74rem;" title="Clone into form">
          Clone
        </button>` : '';

      const quickStatusHtml = Array.isArray(statusOptions) && statusOptions.length ? `
        <select class="item-status-select" data-id="${item.id}" title="Quick switch status">
          ${statusOptions.map(opt => `<option value="${escapeHtml(opt)}" ${(item.status || '').toUpperCase() === opt.toUpperCase() ? 'selected' : ''}>${escapeHtml(opt)}</option>`).join('')}
        </select>` : '';

      const finalImgSrc = window.formatAdminImg(imgSrc);
      div.innerHTML = `
        <div class="item-thumb">${finalImgSrc ? `<img src="${finalImgSrc}" alt="" decoding="async" loading="lazy" style="object-fit:${item.imageFit === 'cover' ? 'cover' : 'contain'};" onerror="window.handleThumbErr(this, '${type}')">` : `<span style="font-size:0.66rem;font-weight:700;color:var(--amber);">REEL</span>`}</div>
        <div class="item-info">
          <strong>${title}</strong>
          <span>${item.category ? `<span style="background:var(--amber-soft);color:var(--gold-bright);border:1px solid var(--border);font-size:0.68rem;padding:1px 7px;border-radius:4px;margin-right:6px;font-weight:600;">${escapeHtml(item.category)}${item.location ? ' · ' + escapeHtml(item.location) : ''}</span>` : ''}${escapeHtml(item.price ? item.price : sub)} ${statusBadge}</span>
        </div>
        <div class="item-actions">
          ${featuredBtnHtml}
          ${quickStatusHtml}
          ${duplicateBtnHtml}
          ${editBtnHtml}
          <button type="button" class="btn-delete" data-id="${item.id}" data-idx="${idx}">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/></svg>
            Delete
          </button>
        </div>
      `;
      c.appendChild(div);
    });

    if (typeof onEdit === 'function') {
      c.querySelectorAll('.btn-edit-item').forEach((btn) => {
        btn.addEventListener('click', () => {
          const itemData = arr.find((b) => b.id === btn.dataset.id);
          if (itemData) onEdit(itemData, btn.dataset.id);
        });
      });
    }

    if (typeof onDuplicate === 'function') {
      c.querySelectorAll('.btn-duplicate-item').forEach((btn) => {
        btn.addEventListener('click', () => {
          const itemData = arr.find((b) => b.id === btn.dataset.id);
          if (itemData) onDuplicate(itemData, btn.dataset.id);
        });
      });
    }

    c.querySelectorAll('.item-status-select').forEach((sel) => {
      sel.addEventListener('change', async () => {
        const id = sel.dataset.id;
        const newStatus = sel.value;
        sel.disabled = true;
        try {
          await window.db.collection(col).doc(id).update({ status: newStatus });
          const item = arr.find((x) => x.id === id);
          if (item) item.status = newStatus;
          window.showToast('Status Updated', `Marked as ${newStatus}`);
          if (typeof onAfterToggle === 'function') onAfterToggle();
        } catch (err) {
          console.error(err);
          window.showToast('Error', 'Could not change status', 'delete');
          sel.disabled = false;
        }
      });
    });

    c.querySelectorAll('.btn-toggle-featured').forEach((btn) => {
      btn.addEventListener('click', async (e) => {
        e.stopPropagation();
        const id = btn.dataset.id;
        const next = !(btn.dataset.featured === 'true');
        btn.disabled = true;
        try {
          await window.db.collection(col).doc(id).update({ featured: next });
          const item = arr.find((x) => x.id === id);
          if (item) item.featured = next;
          window.showToast('Featured Updated', `Property is now ${next ? 'Featured' : 'Standard'}`);
          if (typeof onAfterToggle === 'function') onAfterToggle();
        } catch (err) {
          console.error(err);
          window.showToast('Error', 'Failed to toggle featured status', 'delete');
          btn.disabled = false;
        }
      });
    });

    c.querySelectorAll('.btn-delete').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const id = btn.dataset.id;
        if (!confirm('Delete this item permanently?')) return;
        btn.disabled = true;
        btn.textContent = '...';
        try {
          await window.db.collection(col).doc(id).delete();
          const removeIdx = arr.findIndex((x) => x.id === id);
          if (removeIdx !== -1) arr.splice(removeIdx, 1);
          window.showToast('Deleted', 'Item removed successfully.', 'delete');
          if (typeof onAfterDelete === 'function') onAfterDelete();
          window.refreshSidebarBadges();
        } catch (err) {
          console.error(err);
          window.showToast('Error', 'Failed to delete item.', 'delete');
          if (typeof onAfterDelete === 'function') onAfterDelete();
        }
      });
    });
  };

  // ── Render Sidebar & Topbar Shell ──
  function renderShell() {
    const activePage = document.body.dataset.page || 'overview';
    const sbTarget = document.getElementById('office-sidebar');
    const tbTarget = document.getElementById('office-topbar');

    if (sbTarget) {
      sbTarget.innerHTML = `
        <div>
          <a href="index.html" class="sb-brand">
            <div class="sb-logo-box">
              <img src="../Images/BG/reel_logo.png" alt="REEL" onerror="this.style.display='none'" />
            </div>
            <div>
              <div class="sb-brand-name">REEL Holding</div>
              <div class="sb-brand-sub">Admin Portal</div>
            </div>
          </a>

          ${NAV_GROUPS.map((grp) => `
            <div class="sb-group">
              <div class="sb-group-label">${grp.label}</div>
              ${grp.items.map((it) => `
                <a href="${it.href}" class="sb-link ${activePage === it.key ? 'active' : ''}">
                  <span class="sb-link-left">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">${it.icon}</svg>
                    <span>${it.label}</span>
                  </span>
                  ${it.badgeId ? `<span class="sb-count-pill" id="${it.badgeId}">0</span>` : ''}
                </a>
              `).join('')}
            </div>
          `).join('')}
        </div>

        <div class="sb-footer-box">
          <div class="sb-mini-stats">
            <div><span class="sb-mini-val" id="sb-count-blog">0</span><span class="sb-mini-lbl">Blogs</span></div>
            <div><span class="sb-mini-val" id="sb-count-prop-mini">0</span><span class="sb-mini-lbl">Estates</span></div>
            <div><span class="sb-mini-val" id="sb-count-inbox-mini">0</span><span class="sb-mini-lbl">Inbox</span></div>
          </div>
          <a href="../index.html" target="_blank" rel="noopener noreferrer" class="sb-return-site-btn" title="Open REEL Main Website in New Tab">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>
            Main Website
          </a>
          <a href="#" id="logout-btn" class="logout-btn">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
            Secure Logout
          </a>
        </div>
      `;
    }

    if (tbTarget) {
      tbTarget.innerHTML = `
        <div class="topbar-left">
          <button type="button" class="mobile-menu-btn" id="mobile-menu-btn" aria-label="Toggle Menu">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/></svg>
          </button>
          <div class="topbar-search-wrap">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
            <input type="text" id="office-quick-search" class="topbar-search-input" placeholder="Jump to any division, inbox, receipt..." autocomplete="off" />
            <div class="topbar-quick-results" id="office-quick-results"></div>
          </div>
        </div>
        <div class="topbar-right">
          <span class="sync-pill"><span class="sync-dot"></span>Live System</span>
          <div class="topbar-alert-wrap" id="topbar-alert-wrap">
            <button type="button" class="topbar-alert-btn" id="topbar-alert-btn" title="Live Client Messages &amp; Alerts">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>
              <span>Alerts</span>
              <span class="topbar-alert-badge" id="topbar-alert-count">0</span>
            </button>
            <div class="topbar-alert-dropdown" id="topbar-alert-dropdown">
              <div class="topbar-alert-head">
                <span>Incoming Client Alerts</span>
                <button type="button" class="topbar-alert-push-btn" id="topbar-enable-push-btn">Enable Desktop Alerts</button>
              </div>
              <div class="topbar-alert-list" id="topbar-alert-list">
                <div style="padding:18px 12px;text-align:center;font-size:0.76rem;color:var(--text-faint);">Listening for new client messages...</div>
              </div>
            </div>
          </div>
          <div class="tz-chip">
            <span id="tz-flag">NG</span>
            <strong id="topbar-time">--:--</strong>
            <small id="topbar-date-str">--</small>
            <select id="tz-select" title="Select Timezone">
              <option value="Africa/Lagos">Nigeria (WAT)</option>
              <option value="Asia/Dubai">Dubai (GST)</option>
              <option value="Europe/London">London (GMT/BST)</option>
              <option value="America/New_York">New York (ET)</option>
              <option value="Africa/Johannesburg">Johannesburg</option>
              <option value="Africa/Accra">Accra (GMT)</option>
              <option value="Africa/Nairobi">Nairobi (EAT)</option>
            </select>
          </div>
          <button type="button" id="btnDownloadBlogBackup" class="btn-backup" title="Download full Firebase backup (.JSON)">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="14" height="14"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
            Backup (.JSON)
          </button>
          <a href="../index.html" target="_blank" rel="noopener noreferrer" class="btn-main-site" title="Open REEL Main Website in New Tab">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="14" height="14"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>
            Main Website
          </a>
          <div class="ceo-pill">
            <div class="ceo-avatar">RE</div>
            <div>
              <div class="ceo-pill-name">Welcome back, CEO</div>
              <div class="ceo-pill-role">Royalty Executive</div>
            </div>
          </div>
        </div>
      `;
    }
  }

  function wireShellControls() {
    // Quick Search Jump Box
    const qsInput = document.getElementById('office-quick-search');
    const qsResults = document.getElementById('office-quick-results');
    if (qsInput && qsResults) {
      const renderJump = (val) => {
        const q = (val || '').trim().toLowerCase();
        const matches = QUICK_DESTINATIONS.filter(d => !q || d.label.toLowerCase().includes(q) || d.sub.toLowerCase().includes(q)).slice(0, 7);
        qsResults.innerHTML = matches.map(m => `<a href="${m.href}"${m.newTab ? ' target="_blank" rel="noopener noreferrer"' : ''} class="quick-jump-item"><span>${m.label}</span><small>${m.sub}</small></a>`).join('');
        qsResults.classList.toggle('open', matches.length > 0);
      };
      qsInput.addEventListener('focus', () => renderJump(qsInput.value));
      qsInput.addEventListener('input', () => renderJump(qsInput.value));
      document.addEventListener('click', (e) => {
        if (!qsInput.contains(e.target) && !qsResults.contains(e.target)) qsResults.classList.remove('open');
      });
    }

    // Topbar Live Alert Bell Dropdown & Desktop Push Permission
    const alertBtn = document.getElementById('topbar-alert-btn');
    const alertDrop = document.getElementById('topbar-alert-dropdown');
    const pushBtn = document.getElementById('topbar-enable-push-btn');
    if (alertBtn && alertDrop) {
      alertBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        alertDrop.classList.toggle('open');
      });
      document.addEventListener('click', (e) => {
        if (!alertDrop.contains(e.target) && !alertBtn.contains(e.target)) alertDrop.classList.remove('open');
      });
    }
    if (pushBtn) {
      const syncPushLabel = () => {
        if (!('Notification' in window)) { pushBtn.style.display = 'none'; return; }
        if (Notification.permission === 'granted') {
          pushBtn.textContent = 'Desktop Alerts On';
          pushBtn.style.opacity = '0.75';
        } else if (Notification.permission === 'denied') {
          pushBtn.textContent = 'Alerts Blocked';
        } else {
          pushBtn.textContent = 'Enable Desktop Alerts';
        }
      };
      syncPushLabel();
      pushBtn.addEventListener('click', async () => {
        if (!('Notification' in window)) return;
        await Notification.requestPermission().catch(() => {});
        syncPushLabel();
        if (Notification.permission === 'granted') {
          window.showToast('Alerts Enabled', 'You will get instant desktop notifications when clients message.');
        }
      });
    }

    // Mobile Sidebar Drawer
    const mobileBtn = document.getElementById('mobile-menu-btn');
    const sidebar = document.getElementById('office-sidebar');
    const overlay = document.getElementById('sidebar-overlay');
    if (mobileBtn && sidebar && overlay) {
      const toggle = () => { sidebar.classList.toggle('show'); overlay.classList.toggle('show'); };
      mobileBtn.addEventListener('click', toggle);
      overlay.addEventListener('click', toggle);
    }

    // Timezone Clock
    const tzSelect = document.getElementById('tz-select');
    const tzLabels = { 'Africa/Lagos': 'NG', 'Asia/Dubai': 'UAE', 'Europe/London': 'UK', 'America/New_York': 'US', 'Africa/Johannesburg': 'ZA', 'Africa/Accra': 'GH', 'Africa/Nairobi': 'KE' };
    if (tzSelect) {
      tzSelect.value = localStorage.getItem('ree_admin_tz') || 'Africa/Lagos';
      const updateClock = () => {
        const tz = tzSelect.value;
        const now = new Date();
        const tEl = document.getElementById('topbar-time');
        const dEl = document.getElementById('topbar-date-str');
        const fEl = document.getElementById('tz-flag');
        if (tEl) tEl.textContent = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit', timeZone: tz });
        if (dEl) dEl.textContent = now.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', timeZone: tz });
        if (fEl) fEl.textContent = tzLabels[tz] || 'UTC';
      };
      tzSelect.addEventListener('change', () => {
        localStorage.setItem('ree_admin_tz', tzSelect.value);
        updateClock();
        window.showToast('Timezone Updated', `Switched to ${tzSelect.options[tzSelect.selectedIndex].text}`);
      });
      updateClock();
      setInterval(updateClock, 1000);
    }

    // Full Multi-Collection Firebase Backup (.JSON)
    const btnDl = document.getElementById('btnDownloadBlogBackup');
    if (btnDl) {
      btnDl.addEventListener('click', async (e) => {
        e.preventDefault();
        if (!window.db) { window.showToast('Offline', 'Database not ready yet.', 'delete'); return; }
        const orig = btnDl.innerHTML;
        btnDl.disabled = true;
        btnDl.textContent = 'Exporting...';
        try {
          const cols = ['blogs', 'properties', 'tech_products', 'auto_cars', 'palace_services', 'messages', 'reviews', 'chats', 'contracts', 'finance_docs', 'availability_lists'];
          const snaps = await Promise.all(cols.map(c => window.db.collection(c).get().catch(() => ({ docs: [] }))));
          const backup = { exportedAt: new Date().toISOString(), collections: {} };
          cols.forEach((c, idx) => { backup.collections[c] = snaps[idx].docs.map(d => ({ id: d.id, ...d.data() })); });
          const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `REEL_Full_Admin_Backup_${new Date().toISOString().slice(0, 10)}.json`;
          document.body.appendChild(a);
          a.click();
          a.remove();
          URL.revokeObjectURL(url);
          window.showToast('Backup Complete', 'Exported blogs & all 4 divisions data safely.');
        } catch (err) {
          console.error(err);
          window.showToast('Backup Error', 'Could not complete export.', 'delete');
        } finally {
          btnDl.disabled = false;
          btnDl.innerHTML = orig;
        }
      });
    }

    // Secure Logout
    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
      logoutBtn.addEventListener('click', async (e) => {
        e.preventDefault();
        sessionStorage.removeItem('ree_admin_auth');
        try { await firebase.auth().signOut(); } catch (_) {}
        window.location.href = 'login.html';
      });
    }
  }

  // ── Live Sidebar Badge Counters ──
  window.refreshSidebarBadges = async function () {
    if (!window.db) return;
    try {
      const [blogs, props, tech, auto, palace, msgs, revs, chats, contracts, financeDocs, availLists] = await Promise.all([
        window.db.collection('blogs').get().catch(() => ({ size: 0 })),
        window.db.collection('properties').get().catch(() => ({ size: 0 })),
        window.db.collection('tech_products').get().catch(() => ({ size: 0 })),
        window.db.collection('auto_cars').get().catch(() => ({ size: 0 })),
        window.db.collection('palace_services').get().catch(() => ({ size: 0 })),
        window.db.collection('messages').get().catch(() => ({ size: 0 })),
        window.db.collection('reviews').get().catch(() => ({ size: 0 })),
        window.db.collection('chats').get().catch(() => ({ size: 0 })),
        window.db.collection('contracts').get().catch(() => ({ size: 0 })),
        window.db.collection('finance_docs').get().catch(() => ({ size: 0 })),
        window.db.collection('availability_lists').get().catch(() => ({ size: 0 }))
      ]);
      const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
      const inboxTotal = msgs.size + revs.size + chats.size;
      const docsTotal = contracts.size + financeDocs.size + availLists.size;
      set('sb-count-blog', blogs.size);
      set('sb-count-prop', props.size);
      set('sb-count-prop-mini', props.size);
      set('sb-count-inbox-mini', inboxTotal);
      set('sb-count-tech', tech.size);
      set('sb-count-auto', auto.size);
      set('sb-count-palace', palace.size);
      set('sb-count-inbox', inboxTotal);
      set('sb-count-finance', financeDocs.size);
      set('sb-count-contracts', contracts.size);
      set('sb-count-availability', availLists.size);
      set('sb-count-documents', docsTotal);
    } catch (e) {
      console.warn('Sidebar badge sync error:', e);
    }
  };

  // ── Global Real-Time Client Message, AI Escalation & Review Monitor ──
  const BASE_DOC_TITLE = document.title;
  window.liveMessagesCache = [];
  window.liveChatsCache = [];
  window.liveReviewsCache = [];
  let liveMessagesInitialized = false;
  let liveChatsInitialized = false;
  let liveReviewsInitialized = false;
  const knownMessageMeta = new Map();
  const knownEscalatedChatIds = new Set();
  const knownPendingReviewIds = new Set();

  function getMsgSortTime(m) {
    if (m.updatedAt) return Number(m.updatedAt) || 0;
    if (m.createdAtMs) return Number(m.createdAtMs) || 0;
    if (m.timestamp && typeof m.timestamp.seconds === 'number') return m.timestamp.seconds * 1000;
    return 0;
  }

  function renderTopbarAlerts() {
    const badgeEl = document.getElementById('topbar-alert-count');
    const listEl = document.getElementById('topbar-alert-list');
    const unreadMsgs = (window.liveMessagesCache || []).filter(m => !m.status || m.status === 'unread');
    const escalatedChats = (window.liveChatsCache || []).filter(c => c.escalated || c.status === 'escalated');
    const pendingReviews = (window.liveReviewsCache || []).filter(r => r.status === 'pending');

    const totalAttention = unreadMsgs.length + escalatedChats.length + pendingReviews.length;
    document.title = totalAttention > 0 ? `(${totalAttention}) ${BASE_DOC_TITLE}` : BASE_DOC_TITLE;

    if (badgeEl) {
      badgeEl.textContent = totalAttention;
      badgeEl.classList.toggle('has-new', totalAttention > 0);
    }

    if (listEl) {
      const itemsHtml = [];

      unreadMsgs.slice(0, 5).forEach(m => {
        const lastItem = Array.isArray(m.thread) && m.thread.length ? m.thread[m.thread.length - 1] : null;
        const preview = lastItem ? lastItem.text : (m.message || 'New inquiry');
        const divTag = m.division ? ` · ${m.division}` : '';
        itemsHtml.push(`
          <a href="inbox.html#messages&id=${encodeURIComponent(m.id)}" class="topbar-alert-item" onclick="if (window.openMessageFromNotification) { event.preventDefault(); window.openMessageFromNotification('${m.id}'); }">
            <span class="topbar-alert-dot"></span>
            <div style="min-width:0;flex:1;">
              <div style="display:flex;justify-content:space-between;gap:6px;align-items:center;">
                <strong style="font-size:0.78rem;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(m.name || 'Client')}</strong>
                <span style="font-size:0.64rem;color:var(--gold);flex-shrink:0;">MSG${escapeHtml(divTag)}</span>
              </div>
              <div style="font-size:0.72rem;color:var(--text-muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(preview)}</div>
            </div>
          </a>`);
      });

      escalatedChats.slice(0, 3).forEach(c => {
        itemsHtml.push(`
          <a href="inbox.html#chats" class="topbar-alert-item">
            <span class="topbar-alert-dot" style="background:#f87171;box-shadow:0 0 8px rgba(248,113,113,0.65);"></span>
            <div style="min-width:0;flex:1;">
              <div style="display:flex;justify-content:space-between;gap:6px;align-items:center;">
                <strong style="font-size:0.78rem;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(c.clientName || 'AI Visitor')}</strong>
                <span style="font-size:0.64rem;color:#FCA5A5;flex-shrink:0;">REEL AI</span>
              </div>
              <div style="font-size:0.72rem;color:var(--text-muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(c.escalationReason || c.lastMessage || 'Escalated consultation')}</div>
            </div>
          </a>`);
      });

      pendingReviews.slice(0, 3).forEach(r => {
        itemsHtml.push(`
          <a href="inbox.html#reviews" class="topbar-alert-item">
            <span class="topbar-alert-dot" style="background:#34D399;box-shadow:0 0 8px rgba(52,211,153,0.65);"></span>
            <div style="min-width:0;flex:1;">
              <div style="display:flex;justify-content:space-between;gap:6px;align-items:center;">
                <strong style="font-size:0.78rem;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(r.name || 'Client Review')}</strong>
                <span style="font-size:0.64rem;color:var(--emerald-light);flex-shrink:0;">REVIEW</span>
              </div>
              <div style="font-size:0.72rem;color:var(--text-muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">Pending approval (${r.rating || 5}&#9733;): ${escapeHtml(r.review || '')}</div>
            </div>
          </a>`);
      });

      if (itemsHtml.length === 0 && (window.liveMessagesCache || []).length > 0) {
        (window.liveMessagesCache || []).slice(0, 4).forEach(m => {
          const lastItem = Array.isArray(m.thread) && m.thread.length ? m.thread[m.thread.length - 1] : null;
          itemsHtml.push(`
            <a href="inbox.html#messages&id=${encodeURIComponent(m.id)}" class="topbar-alert-item" onclick="if (window.openMessageFromNotification) { event.preventDefault(); window.openMessageFromNotification('${m.id}'); }">
              <span class="topbar-alert-dot" style="opacity:0.2;"></span>
              <div style="min-width:0;flex:1;">
                <div style="display:flex;justify-content:space-between;gap:6px;align-items:center;">
                  <strong style="font-size:0.78rem;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(m.name || 'Client')}</strong>
                  <span style="font-size:0.64rem;color:var(--text-faint);flex-shrink:0;">${escapeHtml((m.status || 'replied').toUpperCase())}</span>
                </div>
                <div style="font-size:0.72rem;color:var(--text-muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(lastItem ? lastItem.text : (m.message || ''))}</div>
              </div>
            </a>`);
        });
      }

      listEl.innerHTML = itemsHtml.length
        ? itemsHtml.join('')
        : '<div style="padding:18px 12px;text-align:center;font-size:0.76rem;color:var(--text-faint);">All caught up — listening live for new activity.</div>';
    }
  }

  function fireAdminAlert({ title, body, actionLabel, href, onClick }) {
    window.playAdminChime();
    window.showToast(title, body.length > 78 ? body.slice(0, 75) + '...' : body, 'info', actionLabel, onClick || (() => { window.location.href = href; }));
    if ('Notification' in window && Notification.permission === 'granted') {
      try {
        const n = new Notification(title, { body, icon: '/Images/icons/icon-192x192.png' });
        n.onclick = () => { window.focus(); if (onClick) onClick(); else window.location.href = href; };
      } catch (_) {}
    }
  }

  function startLiveMessageMonitor() {
    if (!window.db) return;

    // 1. Real-time Website Messages (Main + Divisions)
    window.db.collection('messages').onSnapshot((snap) => {
      const list = snap.docs.map(d => ({ id: d.id, ...d.data() }))
        .sort((a, b) => getMsgSortTime(b) - getMsgSortTime(a));

      if (!liveMessagesInitialized) {
        list.forEach(m => {
          knownMessageMeta.set(m.id, {
            threadLen: Array.isArray(m.thread) ? m.thread.length : 1,
            updatedAt: getMsgSortTime(m)
          });
        });
        liveMessagesInitialized = true;
      } else {
        snap.docChanges().forEach((chg) => {
          const data = { id: chg.doc.id, ...chg.doc.data() };
          const curLen = Array.isArray(data.thread) ? data.thread.length : 1;
          const prev = knownMessageMeta.get(data.id);
          const lastEntry = Array.isArray(data.thread) && data.thread.length ? data.thread[data.thread.length - 1] : null;
          const isNewInbound = chg.type === 'added' && !prev;
          const isClientFollowup = chg.type === 'modified' && prev && curLen > prev.threadLen && (!lastEntry || lastEntry.sender !== 'admin');

          if (isNewInbound || isClientFollowup) {
            const sender = data.name || 'Website Visitor';
            const divPrefix = data.division ? `[${data.division}] ` : '';
            const snippet = (lastEntry ? lastEntry.text : data.message) || 'New website inquiry';
            fireAdminAlert({
              title: isClientFollowup ? `${divPrefix}New Reply: ${sender}` : `${divPrefix}New Message: ${sender}`,
              body: snippet,
              actionLabel: 'Reply Now →',
              href: `inbox.html#messages&id=${encodeURIComponent(data.id)}`,
              onClick: () => {
                if (typeof window.openMessageFromNotification === 'function') window.openMessageFromNotification(data.id);
                else window.location.href = `inbox.html#messages&id=${encodeURIComponent(data.id)}`;
              }
            });
          }
          knownMessageMeta.set(data.id, { threadLen: curLen, updatedAt: getMsgSortTime(data) });
        });
      }

      window.liveMessagesCache = list;
      renderTopbarAlerts();
      window.refreshSidebarBadges();
      window.dispatchEvent(new CustomEvent('reel:messages-updated', { detail: list }));
    }, (err) => { console.warn('Live message listener warning:', err); });

    // 2. Real-time REEL AI Messages & Escalations
    const knownChatMsgCounts = new Map();
    window.db.collection('chats').onSnapshot((snap) => {
      const list = snap.docs.map(d => ({ id: d.id, ...d.data() }))
        .sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
      if (!liveChatsInitialized) {
        list.forEach(c => {
          if (c.escalated || c.status === 'escalated') knownEscalatedChatIds.add(c.id);
          knownChatMsgCounts.set(c.id, Array.isArray(c.messages) ? c.messages.length : 0);
        });
        liveChatsInitialized = true;
      } else {
        list.forEach(c => {
          const curCount = Array.isArray(c.messages) ? c.messages.length : 0;
          const prevCount = knownChatMsgCounts.has(c.id) ? knownChatMsgCounts.get(c.id) : 0;
          const lastEntry = curCount ? c.messages[curCount - 1] : null;
          const openChatHandler = () => {
            if (typeof window.openChatFromNotification === 'function') window.openChatFromNotification(c.id);
            else window.location.href = `inbox.html#chats&id=${encodeURIComponent(c.id)}`;
          };

          if ((c.escalated || c.status === 'escalated') && !knownEscalatedChatIds.has(c.id)) {
            knownEscalatedChatIds.add(c.id);
            fireAdminAlert({
              title: `REEL AI Escalation: ${c.clientName || 'Visitor'}`,
              body: c.escalationReason || c.lastMessage || 'Client requested human assistance.',
              actionLabel: 'Open AI Desk →',
              href: `inbox.html#chats&id=${encodeURIComponent(c.id)}`,
              onClick: openChatHandler
            });
          } else if (curCount > prevCount && lastEntry && lastEntry.sender === 'user') {
            fireAdminAlert({
              title: `REEL AI Reply: ${c.clientName || 'Visitor'}`,
              body: lastEntry.text || c.lastMessage || 'New REEL AI message',
              actionLabel: 'Reply Now →',
              href: `inbox.html#chats&id=${encodeURIComponent(c.id)}`,
              onClick: openChatHandler
            });
          }
          knownChatMsgCounts.set(c.id, curCount);
        });
      }
      window.liveChatsCache = list;
      renderTopbarAlerts();
      window.dispatchEvent(new CustomEvent('reel:chats-updated', { detail: list }));
    }, () => {});

    // 3. Real-time Pending Customer Reviews
    window.db.collection('reviews').onSnapshot((snap) => {
      const list = snap.docs.map(d => ({ id: d.id, ...d.data() }))
        .sort((a, b) => ((b.timestamp?.seconds || 0) - (a.timestamp?.seconds || 0)));
      if (!liveReviewsInitialized) {
        list.forEach(r => { if (r.status === 'pending') knownPendingReviewIds.add(r.id); });
        liveReviewsInitialized = true;
      } else {
        list.forEach(r => {
          if (r.status === 'pending' && !knownPendingReviewIds.has(r.id)) {
            knownPendingReviewIds.add(r.id);
            fireAdminAlert({
              title: `New Pending Review: ${r.name || 'Client'}`,
              body: `${r.rating || 5}★ — ${r.review || 'Awaiting approval'}`,
              actionLabel: 'Moderate →',
              href: 'inbox.html#reviews'
            });
          }
        });
      }
      window.liveReviewsCache = list;
      renderTopbarAlerts();
      window.dispatchEvent(new CustomEvent('reel:reviews-updated', { detail: list }));
    }, () => {});
  }

  // ── Auto-Publish Scheduled Posts Engine (fixed collection names) ──
  async function runAutoPublish() {
    if (!window.db) return;
    const now = Date.now();
    const cols = ['blogs', 'properties', 'tech_products', 'auto_cars', 'palace_services'];
    for (const col of cols) {
      try {
        const snap = await window.db.collection(col).where('status', '==', 'scheduled').get();
        snap.forEach(async (doc) => {
          const data = doc.data();
          if (data.scheduleTime && new Date(data.scheduleTime).getTime() <= now) {
            await window.db.collection(col).doc(doc.id).update({ status: 'published', scheduleTime: null });
          }
        });
      } catch (_) {}
    }
  }

  // ── Shared Schedule Modal Helpers ──
  window.pendingScheduleTime = null;
  window.activeScheduleSelect = null;

  window.closeScheduleModal = function () {
    const ov = document.getElementById('schedule-modal-overlay');
    if (ov) ov.style.display = 'none';
    if (window.activeScheduleSelect) window.activeScheduleSelect.value = 'published';
    window.activeScheduleSelect = null;
  };

  window.confirmScheduleTime = function () {
    const input = document.getElementById('global-schedule-time');
    const val = input ? input.value : '';
    if (!val) { window.showToast('No Time', 'Please pick a date and time.', 'delete'); return; }
    window.pendingScheduleTime = val;
    const ov = document.getElementById('schedule-modal-overlay');
    if (ov) ov.style.display = 'none';
    window.activeScheduleSelect = null;
    window.showToast('Time Set!', 'Time saved. Click Publish/Save to submit the post.');
  };

  // ── Auth Boot Sequence ──
  let booted = false;
  function waitForDb(cb, retries = 25) {
    if (window.db) cb();
    else if (retries > 0) setTimeout(() => waitForDb(cb, retries - 1), 250);
    else window.showToast('Connection Error', 'Could not connect to database. Please refresh.', 'delete');
  }

  document.addEventListener('DOMContentLoaded', () => {
    renderShell();
    wireShellControls();
  });

  window.initOfficePage = function (onReady) {
    const start = () => {
      if (booted) return;
      booted = true;
      document.body.classList.remove('auth-pending');
      waitForDb(() => {
        window.refreshSidebarBadges();
        startLiveMessageMonitor();
        runAutoPublish();
        setInterval(runAutoPublish, 60000);
        if (typeof onReady === 'function') onReady();
      });
    };

    firebase.auth().onAuthStateChanged((user) => {
      if (!user || !isAllowedAdmin(user.email)) {
        sessionStorage.removeItem('ree_admin_auth');
        window.location.href = 'login.html';
        return;
      }
      sessionStorage.setItem('ree_admin_auth', 'true');
      start();
    });

    if (firebase.auth().currentUser && isAllowedAdmin(firebase.auth().currentUser.email)) {
      start();
    }
  };
})();
