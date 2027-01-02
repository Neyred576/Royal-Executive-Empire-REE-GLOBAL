/**
 * REEL Admin Office — Unified Document Backups & Previous Issues Archive
 * Displays, previews, and re-downloads all backed-up Lease Contracts,
 * Receipts & Invoices, and Apartment Availability Lists from Admin Cloud.
 */
(function () {
  'use strict';

  const $ = (id) => document.getElementById(id);
  const esc = (s) => window.escapeHtml ? window.escapeHtml(s) : String(s ?? '').replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';');

  let contracts = [];
  let financeDocs = [];
  let availLists = [];
  let activeCategory = 'ALL';

  function getMs(item) {
    if (item.updatedAtMs) return Number(item.updatedAtMs) || 0;
    const t = item.updatedAt || item.savedAt || item.createdAt;
    return t ? (Date.parse(t) || 0) : 0;
  }

  function formatDateDisplay(item) {
    const ms = getMs(item);
    if (ms) {
      return new Date(ms).toLocaleString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    }
    return item.contractDate || item.dt || item.listDate || '—';
  }

  function downloadBlob(filename, blob) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 9000);
  }

  function buildUnifiedRecords() {
    const out = [];

    contracts.forEach((c) => {
      out.push({
        id: c.id,
        kind: 'CONTRACT',
        collection: 'contracts',
        refNo: c.contractNo || '(No Contract No.)',
        primaryParty: c.tenantName || 'No Tenant Specified',
        secondaryInfo: [c.propertyName || 'No Property', c.contractDate || ''].filter(Boolean).join(' · '),
        amountOrMetric: c.annualRent ? '₦' + c.annualRent : '—',
        status: c.status || 'Draft',
        sortMs: getMs(c),
        dateLabel: formatDateDisplay(c),
        editHref: 'contracts.html?id=' + encodeURIComponent(c.id),
        raw: c
      });
    });

    financeDocs.forEach((f) => {
      const isInv = f.docType === 'INVOICE';
      out.push({
        id: String(f.id),
        kind: isInv ? 'INVOICE' : 'RECEIPT',
        collection: 'finance_docs',
        refNo: f.no || '(No Number)',
        primaryParty: f.cn || 'No Client Specified',
        secondaryInfo: [f.division || 'REEL Holding', f.pm || '', f.dt || ''].filter(Boolean).join(' · '),
        amountOrMetric: f.total || '—',
        status: isInv ? 'Invoice' : 'Receipt',
        sortMs: getMs(f),
        dateLabel: formatDateDisplay(f),
        editHref: 'finance.html?id=' + encodeURIComponent(String(f.id)),
        raw: f
      });
    });

    availLists.forEach((a) => {
      out.push({
        id: a.id,
        kind: 'AVAILABILITY',
        collection: 'availability_lists',
        refNo: a.listCode || a.title || 'Availability List',
        primaryParty: a.location || a.title || 'No Location Specified',
        secondaryInfo: [a.zonesSummary || `${a.zonesCount || 0} zones`, a.listDate || ''].filter(Boolean).join(' · '),
        amountOrMetric: `${a.availableUnits ?? 0}/${a.totalUnits ?? 0} avail`,
        status: a.status || 'Published',
        sortMs: getMs(a),
        dateLabel: formatDateDisplay(a),
        editHref: 'availability.html?id=' + encodeURIComponent(a.id),
        raw: a
      });
    });

    out.sort((a, b) => b.sortMs - a.sortMs);
    return out;
  }

  function updateKPIs() {
    const total = contracts.length + financeDocs.length + availLists.length;
    if ($('doc-kpi-total')) $('doc-kpi-total').textContent = total;
    if ($('doc-kpi-contracts')) $('doc-kpi-contracts').textContent = contracts.length;
    if ($('doc-kpi-finance')) $('doc-kpi-finance').textContent = financeDocs.length;
    if ($('doc-kpi-avail')) $('doc-kpi-avail').textContent = availLists.length;
    if ($('sb-count-documents')) $('sb-count-documents').textContent = total;
  }

  function renderTable() {
    updateKPIs();
    const tbody = $('doc-table-body');
    if (!tbody) return;

    const q = ($('doc-search')?.value || '').trim().toLowerCase();
    const all = buildUnifiedRecords();

    const filtered = all.filter((r) => {
      if (activeCategory === 'CONTRACT' && r.kind !== 'CONTRACT') return false;
      if (activeCategory === 'FINANCE' && r.kind !== 'RECEIPT' && r.kind !== 'INVOICE') return false;
      if (activeCategory === 'AVAILABILITY' && r.kind !== 'AVAILABILITY') return false;
      if (!q) return true;
      return (
        r.refNo.toLowerCase().includes(q) ||
        r.primaryParty.toLowerCase().includes(q) ||
        r.secondaryInfo.toLowerCase().includes(q) ||
        r.amountOrMetric.toLowerCase().includes(q) ||
        r.status.toLowerCase().includes(q) ||
        r.kind.toLowerCase().includes(q)
      );
    });

    if (!filtered.length) {
      tbody.innerHTML = `<tr><td colspan="5" style="text-align:center;padding:38px 16px;color:var(--text-faint);">No backed-up documents match this filter yet. Issue or save a Contract, Receipt/Invoice, or Availability List to see it here.</td></tr>`;
      return;
    }

    const badgeStyle = (kind) => {
      if (kind === 'CONTRACT') return 'background:rgba(212,175,55,0.14);color:var(--gold-bright);border:1px solid rgba(212,175,55,0.35);';
      if (kind === 'RECEIPT') return 'background:var(--emerald-soft);color:var(--emerald-light);border:1px solid var(--emerald-border);';
      if (kind === 'INVOICE') return 'background:rgba(245,158,11,0.14);color:#fbbf24;border:1px solid rgba(245,158,11,0.35);';
      return 'background:rgba(56,189,248,0.14);color:#7dd3fc;border:1px solid rgba(56,189,248,0.35);';
    };

    tbody.innerHTML = filtered.map((r) => `
      <tr>
        <td><span style="display:inline-block;padding:3px 9px;border-radius:999px;font-size:0.68rem;font-weight:700;letter-spacing:0.04em;${badgeStyle(r.kind)}">${esc(r.kind)}</span></td>
        <td>
          <div style="font-weight:700;color:#fff;font-size:0.86rem;">${esc(r.refNo)}</div>
          <div style="font-size:0.72rem;color:var(--text-faint);">${esc(r.dateLabel)}</div>
        </td>
        <td>
          <div style="font-weight:600;color:var(--text-main);font-size:0.84rem;">${esc(r.primaryParty)}</div>
          <div style="font-size:0.74rem;color:var(--text-muted);">${esc(r.secondaryInfo)}</div>
        </td>
        <td>
          <div style="font-weight:700;color:var(--gold-bright);font-size:0.86rem;">${esc(r.amountOrMetric)}</div>
          <div style="font-size:0.72rem;color:var(--text-faint);">${esc(r.status)}</div>
        </td>
        <td style="text-align:right;white-space:nowrap;">
          <div style="display:inline-flex;gap:6px;flex-wrap:wrap;justify-content:flex-end;">
            <button type="button" class="hist-btn" data-act="preview" data-kind="${esc(r.kind)}" data-id="${esc(r.id)}">Preview</button>
            <button type="button" class="hist-btn" data-act="pdf" data-kind="${esc(r.kind)}" data-id="${esc(r.id)}" style="border-color:var(--gold);color:var(--gold-bright);">Download PDF</button>
            ${r.kind === 'AVAILABILITY' ? `<button type="button" class="hist-btn" data-act="png" data-kind="AVAILABILITY" data-id="${esc(r.id)}" style="border-color:rgba(56,189,248,0.45);color:#7dd3fc;">PNG</button>` : ''}
            <a href="${r.editHref}" class="hist-btn" style="text-decoration:none;display:inline-flex;align-items:center;">Open / Edit</a>
            <button type="button" class="hist-btn" data-act="json" data-kind="${esc(r.kind)}" data-id="${esc(r.id)}">.JSON</button>
            <button type="button" class="hist-btn" data-act="del" data-kind="${esc(r.kind)}" data-id="${esc(r.id)}" style="color:var(--danger);">Del</button>
          </div>
        </td>
      </tr>
    `).join('');
  }

  // Offscreen Receipt / Invoice PDF renderer matching finance.html exactly
  async function downloadReceiptInvoicePdf(doc) {
    if (!window.html2pdf) {
      window.location.href = 'finance.html?id=' + encodeURIComponent(String(doc.id)) + '&dl=pdf';
      return;
    }
    const isInv = doc.docType === 'INVOICE';
    const cur = doc.currency || '₦';
    const logoSrc = window.REEL_AVAIL_LOGO || window.REEL_LEASE_LOGO || '/Images/BG/reel_logo.png';
    const items = Array.isArray(doc.items) && doc.items.length ? doc.items : [{ d: '', q: '1', p: '', a: '' }];
    const itemsHtml = items.map((it) => `
      <tr>
        <td style="padding:4px 6px;border-bottom:1px solid #d9d3c3;font-size:11px;color:#111;">${esc(it.d || '')}</td>
        <td style="padding:4px 6px;border-bottom:1px solid #d9d3c3;font-size:11px;color:#111;text-align:right;">${esc(it.q || '1')}</td>
        <td style="padding:4px 6px;border-bottom:1px solid #d9d3c3;font-size:11px;color:#111;text-align:right;">${esc(it.p || '0.00')}</td>
        <td style="padding:4px 6px;border-bottom:1px solid #d9d3c3;font-size:11px;color:#111;text-align:right;">${esc(cur)}${esc(it.a || '0.00')}</td>
      </tr>
    `).join('');

    const host = document.createElement('div');
    host.className = 'reel-sheet';
    host.style.cssText = 'position:fixed;top:0;left:0;width:794px;min-height:1118px;height:1118px;margin:0;box-shadow:none;z-index:-9999;background:#fff;overflow:hidden;';
    host.innerHTML = `
      <div class="rs-head">
        <img alt="REEL Crest Logo" class="rs-head-logo" src="${logoSrc}" />
        <div class="rs-head-title-wrap">
          <h1>${isInv ? 'INVOICE' : 'RECEIPT'}</h1>
          <div>${isInv ? 'Payment request &amp; billing' : 'Payment confirmation'}</div>
        </div>
      </div>
      <div class="rs-body">
        <div>
          <div class="rs-co">
            <div class="rs-co-brand">
              <div class="rs-co-name">${esc(doc.coName || 'Royalty Executive Empire Limited')}</div>
              <small class="rs-co-tagline">EXECUTIVE EMPIRE LIMITED</small>
            </div>
            <div class="rs-co-details">
              <div>${esc(doc.coPhone || '')}</div>
              <div>${esc(doc.coEmail || '')}</div>
              <div>${esc(doc.coWeb || '')}</div>
            </div>
          </div>
          <div class="rs-grid">
            <div class="rs-f"><label>${isInv ? 'Invoice Number' : 'Receipt Number'}</label><div class="rs-in" style="border-bottom:1px solid #d9d3c3;padding:3px 0;font-size:11px;">${esc(doc.no || '')}</div></div>
            <div class="rs-f"><label>Date</label><div class="rs-in" style="border-bottom:1px solid #d9d3c3;padding:3px 0;font-size:11px;">${esc(doc.dt || '')}</div></div>
            <div class="rs-f"><label>Currency</label><div class="rs-in" style="border-bottom:1px solid #d9d3c3;padding:3px 0;font-size:11px;">${esc(cur)}</div></div>
            <div class="rs-f"><label>Division / Company</label><div class="rs-in" style="border-bottom:1px solid #d9d3c3;padding:3px 0;font-size:11px;">${esc(doc.division || '')}</div></div>
            <div class="rs-f"><label>Payment Method</label><div class="rs-in" style="border-bottom:1px solid #d9d3c3;padding:3px 0;font-size:11px;">${esc(doc.pm || '')}</div></div>
            <div class="rs-f"><label>Reference</label><div class="rs-in" style="border-bottom:1px solid #d9d3c3;padding:3px 0;font-size:11px;">${esc(doc.ref || '—')}</div></div>
            <div class="rs-f"><label>${isInv ? 'Billed To' : 'Received From'}</label><div class="rs-in" style="border-bottom:1px solid #d9d3c3;padding:3px 0;font-size:11px;">${esc(doc.cn || '')}</div></div>
            <div class="rs-f" style="grid-column:span 2"><label>Client Phone / Email</label><div class="rs-in" style="border-bottom:1px solid #d9d3c3;padding:3px 0;font-size:11px;">${esc(doc.cc || '')}</div></div>
          </div>
          <div class="rs-tablewrap">
            <table class="rs-table">
              <thead>
                <tr>
                  <th style="width:45%">Description</th>
                  <th class="r" style="width:12%">Qty</th>
                  <th class="r" style="width:21%">Unit Price</th>
                  <th class="r" style="width:22%">Amount</th>
                </tr>
              </thead>
              <tbody>${itemsHtml}</tbody>
            </table>
          </div>
        </div>
        <div>
          <div class="rs-tot">
            <div class="rs-tot-row"><span>Subtotal</span><span style="font-weight:600;">${esc(doc.subtotal || '0.00')}</span></div>
            <div class="rs-tot-row"><span>Discount</span><span>${esc(doc.disc || '0')}</span></div>
            <div class="rs-tot-row"><span>VAT (%)</span><span>${esc(doc.vat || '0')}%</span></div>
            <div class="rs-tot-row rs-grand"><span>Total</span><span>${esc(doc.total || '0.00')}</span></div>
            <div class="rs-tot-row"><span>Amount Paid</span><span>${esc(doc.paid || '0')}</span></div>
            <div class="rs-tot-row"><span><b>Balance Due</b></span><b>${esc(doc.bal || '0.00')}</b></div>
          </div>
          ${doc.bankVisible !== false ? `
          <div class="rs-bank-box">
            <div class="rs-bank-title"><span>Settlement Account Details</span></div>
            <div class="rs-bank-grid">
              <div class="rs-bank-item"><span class="rs-bank-item-label">Bank Name</span><div style="font-size:10px;border-bottom:1px dashed #d9d3c3;">${esc(doc.bankName || '')}</div></div>
              <div class="rs-bank-item"><span class="rs-bank-item-label">Account Name</span><div style="font-size:10px;border-bottom:1px dashed #d9d3c3;">${esc(doc.bankAccName || '')}</div></div>
              <div class="rs-bank-item"><span class="rs-bank-item-label">Account Number</span><div style="font-size:10px;border-bottom:1px dashed #d9d3c3;">${esc(doc.bankAccNum || '')}</div></div>
              <div class="rs-bank-item"><span class="rs-bank-item-label">IBAN / SWIFT / Routing</span><div style="font-size:10px;border-bottom:1px dashed #d9d3c3;">${esc(doc.bankSwift || '')}</div></div>
            </div>
          </div>` : ''}
          <div class="rs-sig">
            <div>Received by (name, signature and stamp)</div>
            <div>Customer acknowledgement</div>
          </div>
          <p class="rs-terms">${esc(doc.termsText || '')}</p>
        </div>
      </div>
      <footer class="rs-foot">
        <b>Building Empires, Shaping Futures, Leading Innovation.</b>
        <span>Thank you for choosing Royalty Executive Empire Limited.</span>
      </footer>
    `;
    document.body.appendChild(host);
    if (host.scrollHeight > 1118) {
      const scale = 1110 / host.scrollHeight;
      host.style.transform = 'scale(' + scale + ')';
      host.style.transformOrigin = 'top left';
      host.style.width = (794 / scale) + 'px';
      host.style.height = (1118 / scale) + 'px';
    }
    const fileBase = String(doc.no || 'REEL-Document').replace(/[^a-zA-Z0-9_-]/g, '_');
    const opt = {
      margin: 0,
      filename: fileBase + '.pdf',
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { scale: 2, useCORS: true, width: 794, height: 1118, windowWidth: 794 },
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
    };
    try {
      await window.html2pdf().set(opt).from(host).save();
      window.showToast('PDF Ready', `Downloaded ${fileBase}.pdf`);
    } finally {
      host.remove();
    }
  }

  function findRecord(kind, id) {
    if (kind === 'CONTRACT') return contracts.find((c) => String(c.id) === String(id));
    if (kind === 'AVAILABILITY') return availLists.find((a) => String(a.id) === String(id));
    return financeDocs.find((f) => String(f.id) === String(id));
  }

  function openPreview(kind, id) {
    const rec = findRecord(kind, id);
    if (!rec) return;
    const modal = $('doc-preview-modal');
    const title = $('doc-preview-title');
    const body = $('doc-preview-body');
    const btnPdf = $('doc-preview-pdf');
    const btnPng = $('doc-preview-png');
    const btnEdit = $('doc-preview-edit');
    if (!modal || !body) return;

    btnPng.style.display = kind === 'AVAILABILITY' ? 'inline-flex' : 'none';

    if (kind === 'CONTRACT') {
      const v = rec.data?.v || {};
      title.textContent = `Lease Contract — ${rec.contractNo || ''}`;
      body.innerHTML = `
        <div class="doc-prev-grid">
          <div><span>Status</span><strong>${esc(rec.status || 'Draft')}</strong></div>
          <div><span>Contract Date</span><strong>${esc(rec.contractDate || v.date || '—')}</strong></div>
          <div><span>Tenant Company</span><strong>${esc(rec.tenantName || v.t_name || '—')}</strong></div>
          <div><span>Property</span><strong>${esc(rec.propertyName || v.p_name || '—')}</strong></div>
          <div><span>Annual Rent</span><strong>${rec.annualRent ? '₦' + esc(rec.annualRent) : '—'}</strong></div>
          <div><span>Term / Start</span><strong>${esc(v.months ? v.months + ' months' : '—')} (${esc(v.start || '—')})</strong></div>
          <div><span>Signatory</span><strong>${esc(v.s_name || '—')} ${v.s_tel ? '· ' + esc(v.s_tel) : ''}</strong></div>
          <div><span>Landlord / Capacity</span><strong>${esc(v.l_cap || '—')}</strong></div>
        </div>
      `;
      btnEdit.href = 'contracts.html?id=' + encodeURIComponent(rec.id);
    } else if (kind === 'AVAILABILITY') {
      const d = rec.data || {};
      const zHtml = (d.zones || []).map((z) => {
        const us = (z.floors || []).flatMap((f) => f.units || []);
        const avail = us.filter((u) => u.st === 'Available').length;
        return `<li style="margin-bottom:4px;"><strong>${esc(z.name || 'Zone')}</strong> ${z.place ? '(' + esc(z.place) + ')' : ''}: ${avail} of ${us.length} units available</li>`;
      }).join('');
      title.textContent = `Availability List — ${rec.listCode || rec.location || ''}`;
      body.innerHTML = `
        <div class="doc-prev-grid">
          <div><span>Status</span><strong>${esc(rec.status || 'Published')}</strong></div>
          <div><span>Updated Date</span><strong>${esc(rec.listDate || d.date || '—')}</strong></div>
          <div><span>Location</span><strong>${esc(rec.location || d.loc || '—')}</strong></div>
          <div><span>Units</span><strong>${rec.availableUnits ?? 0} available / ${rec.totalUnits ?? 0} total</strong></div>
        </div>
        <div style="margin-top:12px;">
          <div style="font-size:0.75rem;text-transform:uppercase;color:var(--text-faint);margin-bottom:6px;">Zones Summary</div>
          <ul style="padding-left:18px;font-size:0.84rem;color:var(--text-main);">${zHtml || '<li>No zones</li>'}</ul>
        </div>
      `;
      btnEdit.href = 'availability.html?id=' + encodeURIComponent(rec.id);
    } else {
      title.textContent = `${rec.docType || 'RECEIPT'} — ${rec.no || ''}`;
      const itemsHtml = (rec.items || []).map((it) => `
        <tr>
          <td>${esc(it.d || '')}</td>
          <td style="text-align:right;">${esc(it.q || '1')}</td>
          <td style="text-align:right;">${esc(docCurrency(rec))}${esc(it.a || '0.00')}</td>
        </tr>
      `).join('');
      body.innerHTML = `
        <div class="doc-prev-grid">
          <div><span>Document Type</span><strong>${esc(rec.docType || 'RECEIPT')}</strong></div>
          <div><span>Date</span><strong>${esc(rec.dt || '—')}</strong></div>
          <div><span>Client</span><strong>${esc(rec.cn || '—')}</strong></div>
          <div><span>Division</span><strong>${esc(rec.division || '—')}</strong></div>
          <div><span>Total</span><strong>${esc(rec.total || '—')}</strong></div>
          <div><span>Balance Due</span><strong>${esc(rec.bal || '—')}</strong></div>
        </div>
        <table style="width:100%;border-collapse:collapse;margin-top:12px;font-size:0.82rem;">
          <thead><tr style="border-bottom:1px solid var(--border);color:var(--text-faint);text-align:left;"><th style="padding:6px 0;">Description</th><th style="text-align:right;">Qty</th><th style="text-align:right;">Amount</th></tr></thead>
          <tbody>${itemsHtml}</tbody>
        </table>
      `;
      btnEdit.href = 'finance.html?id=' + encodeURIComponent(String(rec.id));
    }

    btnPdf.onclick = () => triggerDownload(kind, id, 'pdf');
    btnPng.onclick = () => triggerDownload(kind, id, 'png');
    modal.classList.add('open');
  }

  function docCurrency(rec) { return rec.currency || '₦'; }

  async function triggerDownload(kind, id, format) {
    const rec = findRecord(kind, id);
    if (!rec) return;
    try {
      if (kind === 'CONTRACT') {
        if (!rec.data || !window.REELLeaseEngine) throw new Error('Contract PDF engine unavailable.');
        const blob = window.REELLeaseEngine.makePDFBlob(rec.data);
        const name = window.REELLeaseEngine.contractFileName(rec.data, '.pdf');
        downloadBlob(name, blob);
        window.showToast('PDF Ready', `Downloaded ${name}`);
      } else if (kind === 'AVAILABILITY') {
        if (!rec.data || !window.REELAvailabilityEngine) throw new Error('Availability engine unavailable.');
        const cleaned = window.REELAvailabilityEngine.clean(rec.data);
        const blob = format === 'png'
          ? await window.REELAvailabilityEngine.renderPngBlob(cleaned)
          : await window.REELAvailabilityEngine.renderPdfBlob(cleaned);
        const name = window.REELAvailabilityEngine.makeFileName(cleaned, format);
        downloadBlob(name, blob);
        window.showToast(format === 'png' ? 'Image Ready' : 'PDF Ready', `Downloaded ${name}`);
      } else {
        await downloadReceiptInvoicePdf(rec);
      }
    } catch (err) {
      console.error('Download error:', err);
      window.showToast('Download Error', err.message || 'Could not generate file.', 'delete');
    }
  }

  async function loadAllDocuments() {
    if (!window.db) return;
    const [cSnap, fSnap, aSnap] = await Promise.all([
      window.db.collection('contracts').orderBy('updatedAtMs', 'desc').get().catch(() => null),
      window.db.collection('finance_docs').orderBy('updatedAtMs', 'desc').get().catch(() => null),
      window.db.collection('availability_lists').orderBy('updatedAtMs', 'desc').get().catch(() => null)
    ]);

    if (cSnap) {
      contracts = cSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
      try { localStorage.setItem('reel_contracts_backup_v1', JSON.stringify(contracts)); } catch (_) {}
    } else {
      try { contracts = JSON.parse(localStorage.getItem('reel_contracts_backup_v1') || '[]'); } catch { contracts = []; }
    }

    const localFinance = (() => { try { return JSON.parse(localStorage.getItem('reel_invoice_history') || '[]'); } catch { return []; } })();
    if (fSnap) {
      financeDocs = fSnap.docs.map((d) => ({ ...d.data(), id: d.id }));
      // Migrate any legacy localStorage receipts/invoices to Firestore
      const existingNos = new Set(financeDocs.map((d) => d.no).filter(Boolean));
      for (const l of localFinance) {
        if (l && l.no && !existingNos.has(l.no)) {
          const migId = 'fin_' + (l.id || Date.now()) + '_' + Math.random().toString(36).slice(2, 6);
          const payload = {
            ...l,
            id: migId,
            updatedAt: l.savedAt || new Date().toISOString(),
            updatedAtMs: l.savedAt ? (Date.parse(l.savedAt) || Date.now()) : Date.now()
          };
          await window.db.collection('finance_docs').doc(migId).set(payload, { merge: true }).catch(() => {});
          financeDocs.push(payload);
        }
      }
      try { localStorage.setItem('reel_invoice_history', JSON.stringify(financeDocs)); } catch (_) {}
    } else {
      financeDocs = localFinance;
    }

    if (aSnap) {
      availLists = aSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
      try { localStorage.setItem('reel_availability_backups_v1', JSON.stringify(availLists)); } catch (_) {}
    } else {
      try { availLists = JSON.parse(localStorage.getItem('reel_availability_backups_v1') || '[]'); } catch { availLists = []; }
    }

    renderTable();
  }

  // Wiring
  document.querySelectorAll('[data-doc-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeCategory = btn.dataset.docTab;
      document.querySelectorAll('[data-doc-tab]').forEach((b) => b.classList.toggle('active', b === btn));
      renderTable();
    });
  });

  $('doc-search')?.addEventListener('input', renderTable);
  $('doc-btn-refresh')?.addEventListener('click', async () => {
    await loadAllDocuments();
    window.showToast('Synced', 'Refreshed all backed-up documents from Admin Cloud.');
  });

  $('doc-btn-export-all')?.addEventListener('click', () => {
    const bundle = {
      exportedAt: new Date().toISOString(),
      contracts,
      finance_docs: financeDocs,
      availability_lists: availLists
    };
    downloadBlob('REEL-All-Document-Backups-' + new Date().toISOString().slice(0, 10) + '.json', new Blob([JSON.stringify(bundle, null, 2)], { type: 'application/json' }));
    window.showToast('Exported', 'Downloaded complete archive backup (.JSON).');
  });

  $('doc-table-body')?.addEventListener('click', async (e) => {
    const btn = e.target.closest('button[data-act]');
    if (!btn) return;
    const { act, kind, id } = btn.dataset;
    const rec = findRecord(kind, id);
    if (!rec) return;

    if (act === 'preview') openPreview(kind, id);
    else if (act === 'pdf' || act === 'png') await triggerDownload(kind, id, act);
    else if (act === 'json') {
      const label = rec.contractNo || rec.no || rec.listCode || id;
      downloadBlob(`${String(label).replace(/[^a-zA-Z0-9_-]/g, '_')}.json`, new Blob([JSON.stringify(rec, null, 2)], { type: 'application/json' }));
    } else if (act === 'del') {
      const label = rec.contractNo || rec.no || rec.listCode || id;
      if (!confirm(`Permanently delete ${label} from Admin Cloud backups?`)) return;
      const col = kind === 'CONTRACT' ? 'contracts' : kind === 'AVAILABILITY' ? 'availability_lists' : 'finance_docs';
      if (window.db) await window.db.collection(col).doc(String(id)).delete().catch(() => {});
      if (kind === 'CONTRACT') {
        contracts = contracts.filter((c) => String(c.id) !== String(id));
        try { localStorage.setItem('reel_contracts_backup_v1', JSON.stringify(contracts)); } catch (_) {}
      } else if (kind === 'AVAILABILITY') {
        availLists = availLists.filter((a) => String(a.id) !== String(id));
        try { localStorage.setItem('reel_availability_backups_v1', JSON.stringify(availLists)); } catch (_) {}
      } else {
        financeDocs = financeDocs.filter((f) => String(f.id) !== String(id));
        try { localStorage.setItem('reel_invoice_history', JSON.stringify(financeDocs)); } catch (_) {}
      }
      renderTable();
      if (window.refreshSidebarBadges) window.refreshSidebarBadges();
      window.showToast('Deleted', `Removed ${label} from Admin Cloud.`, 'delete');
    }
  });

  $('doc-preview-close')?.addEventListener('click', () => $('doc-preview-modal')?.classList.remove('open'));
  $('doc-preview-modal')?.addEventListener('click', (e) => {
    if (e.target === $('doc-preview-modal')) $('doc-preview-modal').classList.remove('open');
  });

  window.initOfficePage(async () => {
    await loadAllDocuments();
  });
})();
