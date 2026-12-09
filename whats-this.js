(function () {
  'use strict';
  if (window.__klWhatsThisLoaded) return;
  window.__klWhatsThisLoaded = true;

  var css = [
    '#kl-wt-tip{position:fixed;z-index:2147483640;background:#0c1220;color:#f8fafc;border:1px solid rgba(251,191,36,0.55);border-radius:10px;padding:9px 12px;box-shadow:0 12px 32px rgba(0,0,0,0.72);font-family:system-ui,-apple-system,Segoe UI,sans-serif;font-size:12.5px;line-height:1.42;max-width:290px;pointer-events:none;opacity:0;transform:translateY(3px);transition:opacity .14s ease,transform .14s ease;}',
    '#kl-wt-tip.show{opacity:1;transform:translateY(0);}',
    '#kl-wt-tip .wt-kicker{font-size:10px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:#fbbf24;margin-bottom:2px;}',
    '#kl-wt-tip .wt-title{font-weight:700;color:#ffffff;margin-bottom:3px;}',
    '#kl-wt-tip .wt-sum{color:#cbd5e1;}',
    '#kl-wt-tip .wt-hint{margin-top:5px;font-size:11px;font-weight:600;color:#6ee7b7;}',
    '#kl-wt-backdrop{position:fixed;inset:0;z-index:2147483645;background:rgba(3,6,14,0.82);backdrop-filter:blur(4px);display:flex;align-items:center;justify-content:center;padding:16px;}',
    '#kl-wt-modal{background:#0c1220;color:#f8fafc;border:1px solid rgba(251,191,36,0.55);border-radius:14px;max-width:460px;width:100%;padding:20px 22px;box-shadow:0 24px 64px rgba(0,0,0,0.82);font-family:system-ui,-apple-system,Segoe UI,sans-serif;line-height:1.55;}',
    '#kl-wt-modal .wt-badges{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:10px;}',
    '#kl-wt-modal .wt-tag{font-size:10.5px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;background:rgba(251,191,36,0.16);color:#fbbf24;border:1px solid rgba(251,191,36,0.45);padding:3px 9px;border-radius:999px;}',
    '#kl-wt-modal .wt-safe{font-size:11px;font-weight:700;background:rgba(16,185,129,0.14);color:#6ee7b7;border:1px solid rgba(16,185,129,0.38);padding:3px 9px;border-radius:999px;}',
    '#kl-wt-modal h2{margin:0 0 8px;font-size:18px;font-weight:700;color:#ffffff;line-height:1.3;}',
    '#kl-wt-modal .wt-body{margin:0 0 12px;font-size:13.5px;color:#cbd5e1;}',
    '#kl-wt-modal .wt-offline{padding:10px 12px;background:#11192b;border:1px solid rgba(16,185,129,0.28);border-left:3px solid #10b981;border-radius:8px;font-size:12px;color:#a7f3d0;margin-bottom:14px;}',
    '#kl-wt-modal .wt-foot{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;border-top:1px solid rgba(148,163,184,0.18);padding-top:12px;}',
    '#kl-wt-modal .wt-tipnote{font-size:11.5px;color:#94a3b8;}',
    '#kl-wt-modal .wt-close{background:#fbbf24;color:#060912;border:none;border-radius:8px;padding:7px 14px;font-size:12.5px;font-weight:800;cursor:pointer;}',
    '#kl-wt-modal .wt-close:hover,#kl-wt-modal .wt-close:focus-visible{background:#f59e0b;outline:2px solid #fbbf24;outline-offset:2px;}'
  ].join('\n');

  var TARGET_SELECTOR = [
    'button',
    'a.btn', 'a.btn-gold', 'a.btn-ghost', 'a.btn-card-buy', 'a.btn-card-cart', 'a.btn-card-try', 'a.nav-cta', 'a.promo-trial-link', 'a.card-trial-link', 'a.kestrel-card',
    'input:not([type="hidden"])',
    'select',
    'textarea',
    '[role="button"]',
    '[data-whats-this]',
    '[data-help]'
  ].join(',');

  var tooltip = null;
  var hoverTimer = null;
  var activeEl = null;
  var modalBackdrop = null;

  function init() {
    if (!document.head || !document.body) return;
    var style = document.createElement('style');
    style.textContent = css;
    document.head.appendChild(style);

    tooltip = document.createElement('div');
    tooltip.id = 'kl-wt-tip';
    tooltip.setAttribute('role', 'tooltip');
    document.body.appendChild(tooltip);

    document.addEventListener('mouseover', onMouseOver, true);
    document.addEventListener('mouseout', onMouseOut, true);
    document.addEventListener('scroll', hideTooltip, true);
    document.addEventListener('mousedown', hideTooltip, true);
    document.addEventListener('contextmenu', onContextMenu, true);
  }

  function findTarget(node) {
    if (!node || !(node instanceof Element)) return null;
    if (node.closest('#kl-wt-backdrop') || node.closest('#kl-trial-modal')) return null;
    return node.closest(TARGET_SELECTOR);
  }

  function getContextCardTitle(el) {
    var card = el.closest('.product-card, .card, .module-card');
    if (!card) return '';
    var h = card.querySelector('h2, h3');
    return h ? (h.textContent || '').trim() : '';
  }

  function getLabel(el) {
    var txt = (el.textContent || '').replace(/\s+/g, ' ').trim();
    if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
      if (el.id) {
        var lbl = document.querySelector('label[for="' + el.id.replace(/"/g, '\\"') + '"]');
        if (lbl && lbl.textContent.trim()) return lbl.textContent.trim();
      }
      if (el.placeholder) return el.placeholder.trim();
      if (el.getAttribute('aria-label')) return el.getAttribute('aria-label').trim();
      if (el.type === 'submit' || el.type === 'button') return (el.value || '').trim();
      return el.name || el.id || (el.type ? el.type + ' input' : 'Input field');
    }
    if (el.tagName === 'SELECT') {
      if (el.getAttribute('aria-label')) return el.getAttribute('aria-label').trim();
      var opt = el.options && el.options[0] ? el.options[0].textContent.trim() : '';
      return el.id === 'catalogSort' ? 'Sort Catalog' : (opt || 'Dropdown selector');
    }
    if (txt) return txt.length > 68 ? txt.slice(0, 65) + '...' : txt;
    return el.getAttribute('aria-label') || el.getAttribute('title') || el.id || 'Control';
  }

  function describeElement(el) {
    var explicit = el.getAttribute('data-whats-this') || el.getAttribute('data-help');
    var label = getLabel(el);
    var low = (label + ' ' + (el.id || '') + ' ' + (el.className || '') + ' ' + (el.getAttribute('href') || '')).toLowerCase();
    var cardTitle = getContextCardTitle(el);
    var itemSuffix = cardTitle ? (' for ' + cardTitle) : '';
    var defaultOffline = '100% Local & Offline - KestrelLock never uploads your files, tracks your keystrokes, or locks you into subscriptions.';

    if (explicit) {
      return {
        title: label || 'What is this?',
        summary: explicit.length > 110 ? explicit.slice(0, 107) + '...' : explicit,
        details: explicit,
        safety: 'Safe - Local Action',
        offlineNote: defaultOffline
      };
    }

    if (/payhip-add-to-cart-button|\+\s*cart/.test(low)) {
      return {
        title: 'Add to Cart' + itemSuffix,
        summary: 'Adds this utility to your combined Payhip shopping cart.',
        details: 'Adds ' + (cardTitle || 'this tool') + ' to your Payhip multi-item cart so you can purchase multiple one-time licenses in one checkout. Store-wide coupons SURVEY20 (20% off with quick survey) and SKIP5 (5% off instantly) apply at checkout.',
        safety: 'External Checkout (Payhip)',
        offlineNote: 'Payhip handles payment delivery only. The downloaded software runs 100% offline with a 14-day money-back guarantee.'
      };
    }

    if (/payhip-buy-button|payhip\.com\/b\/|buy\s+now|buy\s+suite|get\s+care\s+pro/.test(low)) {
      return {
        title: 'Buy Perpetual License' + itemSuffix,
        summary: 'One-time purchase via Payhip with instant download & 14-day guarantee.',
        details: 'Opens secure Payhip checkout for ' + (cardTitle || 'this KestrelLock tool') + '. One-time payment buys a perpetual license with zero recurring fees, instant download, public SHA-256 verification, and a 14-day money-back guarantee. Use SURVEY20 (20% off after quick survey) or SKIP5 (5% off instantly).',
        safety: 'External Checkout (Payhip)',
        offlineNote: 'Payhip processes checkout only. Once downloaded, the software requires zero internet connection or cloud account.'
      };
    }

    if (/24h\s*trial|24-hour|free\s+trial|trial/.test(low)) {
      return {
        title: '24-Hour Free Trial' + itemSuffix,
        summary: 'Test locally for 24 hours with zero cloud upload or account required.',
        details: 'Starts or downloads a 24-hour free local trial' + itemSuffix + '. Test the tool directly on your own files before buying. When ready to own it permanently, claim 20% off with coupon SURVEY20 (5-question survey) or 5% off instantly with SKIP5.',
        safety: 'Safe - Local Trial',
        offlineNote: defaultOffline
      };
    }

    if (/sha256|sha-256|checksum|verify/.test(low)) {
      return {
        title: 'Public SHA-256 Checksum Verification',
        summary: 'Compare your downloaded file hash against our published release checksum.',
        details: 'Opens KestrelLock\'s public SHA-256 hash table so you can verify file integrity locally using PowerShell Get-FileHash, macOS shasum -a 256, or Linux sha256sum before running any unsigned package.',
        safety: 'Read-Only - Integrity Check',
        offlineNote: defaultOffline
      };
    }

    if (el.id === 'catalogSearch' || (el.tagName === 'INPUT' && el.type === 'search')) {
      return {
        title: 'Instant Catalog Search',
        summary: 'Filter all 50 offline tools instantly in your browser.',
        details: 'Searches titles, descriptions, and badges across KestrelLock\'s 50-tool catalog right inside your browser memory. Nothing you type is logged or sent to a remote search server.',
        safety: 'Read-Only - In-Browser',
        offlineNote: defaultOffline
      };
    }

    if (el.id === 'catalogSort' || (el.tagName === 'SELECT' && /sort/.test(low))) {
      return {
        title: 'Sort Catalog',
        summary: 'Reorder the 50 offline tools by featured, price, or name.',
        details: 'Sorts visible KestrelLock tools locally in your browser by Featured First, Lowest Price ($1.99+), Highest Price, or A-Z.',
        safety: 'Read-Only - In-Browser',
        offlineNote: defaultOffline
      };
    }

    if (el.hasAttribute('data-cat')) {
      return {
        title: 'Category Filter: ' + label,
        summary: 'Show only KestrelLock tools in the "' + label + '" category.',
        details: 'Filters the 50-tool catalog to display utilities matching "' + label + '" so you can find the exact offline tool you need without scrolling.',
        safety: 'Read-Only - In-Browser',
        offlineNote: defaultOffline
      };
    }

    if (el.tagName === 'INPUT' && el.type === 'file') {
      return {
        title: 'Local File Picker',
        summary: 'Select files from your device for strictly local in-memory processing.',
        details: 'Opens your computer\'s file picker so this KestrelLock tool can inspect or process your chosen file locally inside browser memory. Your original file is never uploaded to any cloud server.',
        safety: 'Safe - Local Memory Only',
        offlineNote: defaultOffline
      };
    }

    var KL_TOOL_PATTERNS = [{"regex":"socket|port|tcp|connection|threat|watchdog","title":"Threat Watchdog","summary":"Monitor active TCP sockets, open ports, and suspicious listening processes.","details":"Audits active network connections and identifies unexpected listening ports on your local machine. Operates completely offline with zero telemetry sent.","safety":"Read-Only - Local Audit"},{"regex":"startup|run key|persistence|hosts|proxy","title":"Startup and Persistence Baseline","summary":"Inspect system startup entries, Run keys, and hosts file modifications.","details":"Scans common persistence locations to detect unauthorized background tasks and rogue proxy settings. Helps maintain a clean boot state.","safety":"Read-Only - Local Audit"},{"regex":"aes|encrypt|decrypt|vault|password|file lock|folder lock|svlock","title":"AES-256 File Vault","summary":"Secure local files and folders using military-grade encryption.","details":"Encrypts and decrypts sensitive documents locally using strong passwords. Your plaintext data never leaves your device storage.","safety":"Safe - Local Cryptographic Operation"},{"regex":"ocr|extract text|scan document","title":"Offline OCR \u0026 Text Extraction","summary":"Extract selectable text from images and scanned documents locally.","details":"Performs optical character recognition on local graphic files without relying on cloud APIs. Instantly copies extracted strings to your clipboard.","safety":"Safe - Local Processing"},{"regex":"pdf|merge|split|compress|bates|flatten","title":"PDF Power Utility","summary":"Merge, split, compress, sign, and apply Bates stamps to PDF files.","details":"Provides a comprehensive toolkit for manipulating PDF documents entirely in offline memory. Protects confidential paperwork from external exposure.","safety":"Safe - Local Modification"},{"regex":"redact|blackout|pii|hipaa|anonymize","title":"PII \u0026 Redaction Studio","summary":"Permanently blackout sensitive text, PII, and HIPAA data in documents.","details":"Removes confidential strings and rasterizes layers to prevent recovery of redacted text. Ensures compliance before sharing public filings.","safety":"Safe - Local Data Scrubbing"},{"regex":"exif|gps|watermark|passport|heic|webp|resize","title":"Media \u0026 EXIF Sanitizer","summary":"Strip GPS metadata, watermark photos, and convert image formats.","details":"Removes hidden EXIF location tags and personal camera identifiers from images. Quickly resize or convert HEIC and WebP files offline.","safety":"Safe - Local Sanitization"},{"regex":"forensic|metadata|author|comment|tracked change","title":"Document Metadata Scrubber","summary":"Clean hidden authors, revision histories, and comments from office files.","details":"Inspects Word, Excel, PowerPoint, and PDF files for hidden forensic traces before publication. Eliminates embarrassing internal commentary.","safety":"Safe - Local Scrubbing"},{"regex":"comp|rsu|iso|nso|vesting|equity|matrix","title":"Executive Equity Calculator","summary":"Model RSU, ISO, and NSO vesting schedules and exit valuation scenarios.","details":"Calculates potential equity payouts and tax implications based on custom strike prices and exit targets. All modeling occurs locally.","safety":"Safe - Local Calculation"},{"regex":"evidence|chronology|exhibit|custody|hash","title":"Counsel Evidence Vault","summary":"Build legal chronologies, exhibit lists, and cryptographic hash manifests.","details":"Maintains strict chain of custody records with SHA-256 file verification hashes for litigation preparation. Generates clean index reports.","safety":"Safe - Local Case Management"},{"regex":"broker|opt-out|ccpa|gdpr|privacy letter","title":"Data Broker Removal Generator","summary":"Generate formal privacy removal letters compliant with CCPA and GDPR.","details":"Drafts customized opt-out and data deletion requests for commercial data brokers. Automatically formats demands for mail or email delivery.","safety":"Safe - Local Document Draft"},{"regex":"travel|briefcase|border|hygiene|emergency","title":"Travel Briefcase \u0026 Border Hygiene","summary":"Prepare burner device checklists and emergency security profiles.","details":"Guides users through secure travel preparation and border crossing digital hygiene steps. Stores emergency contacts and encrypted notes.","safety":"Safe - Local Reference"},{"regex":"finance|rent roll|statement|schedule c|mileage|invoice","title":"Local Finance \u0026 Ledger","summary":"Process CSV bank statements, rent rolls, invoices, and mileage logs.","details":"Organizes financial records, calculates Schedule C totals, and generates professional client invoices. Keeps all financial ledgers strictly offline.","safety":"Safe - Local Spreadsheet Tool"},{"regex":"transcript|duplicate|renamer|qr label|clipboard|decloud|scam","title":"Utility Swiss Knife","summary":"Clean transcripts, bulk rename files, guard clipboard, and verify QR codes.","details":"A collection of fast offline utilities including duplicate media finders, QR label makers, and scam link URL inspectors.","safety":"Safe - Local Utility Suite"}];
    var ctrlText = (label + ' ' + (el.id || '')).toLowerCase();
    for (var pi = 0; pi < KL_TOOL_PATTERNS.length; pi++) {
      try {
        var re = new RegExp(KL_TOOL_PATTERNS[pi].regex, 'i');
        if (re.test(ctrlText)) {
          var hit = KL_TOOL_PATTERNS[pi];
          return {
            title: label || hit.title,
            summary: hit.summary,
            details: hit.details,
            safety: hit.safety,
            offlineNote: defaultOffline
          };
        }
      } catch (e) {}
    }
    if (/clean|sweep|optimize|ram|cache|scrub|redact|strip|anonymiz|encrypt|lock|hash|scan|audit|extract|convert|merge|split|compress|shrink|export|download/.test(low)) {
      return {
        title: label,
        summary: 'Runs this KestrelLock utility action locally on your device.',
        details: 'Executes "' + label + '" directly inside your local browser/workstation without uploading files to external servers. When exporting cleaned or modified files, a separate output copy is generated so your original remains safe.',
        safety: 'Safe - Local Processing',
        offlineNote: defaultOffline
      };
    }

    if (el.tagName === 'INPUT' && (el.type === 'checkbox' || el.type === 'radio')) {
      return {
        title: label,
        summary: 'Toggles this local option on or off.',
        details: 'Enables or disables the "' + label + '" setting for your current local session. You can toggle it back at any time.',
        safety: 'Safe - Local Setting',
        offlineNote: defaultOffline
      };
    }

    if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.tagName === 'SELECT') {
      return {
        title: label,
        summary: 'Enter or select a local parameter for this tool.',
        details: 'Provides input for "' + label + '". Values stay strictly inside your local session and are never sent to external tracking servers.',
        safety: 'Safe - Local Input',
        offlineNote: defaultOffline
      };
    }

    return {
      title: label,
      summary: 'Triggers "' + label + '"' + itemSuffix + '.',
      details: 'Activates the "' + label + '" control' + itemSuffix + '. All KestrelLock utilities are designed for transparent, zero-telemetry local operation with a 24-hour free trial and 14-day money-back guarantee.',
      safety: 'Safe - Local Control',
      offlineNote: defaultOffline
    };
  }

  function positionTooltip(clientX, clientY) {
    if (!tooltip) return;
    tooltip.style.left = '0px';
    tooltip.style.top = '0px';
    var rect = tooltip.getBoundingClientRect();
    var x = clientX + 14;
    var y = clientY + 14;
    if (x + rect.width > window.innerWidth - 10) x = Math.max(10, clientX - rect.width - 14);
    if (y + rect.height > window.innerHeight - 10) y = Math.max(10, clientY - rect.height - 14);
    tooltip.style.left = x + 'px';
    tooltip.style.top = y + 'px';
  }

  function showTooltip(el, clientX, clientY) {
    if (!tooltip || modalBackdrop) return;
    var info = describeElement(el);
    if (!info) return;
    tooltip.textContent = '';

    var kicker = document.createElement('div');
    kicker.className = 'wt-kicker';
    kicker.textContent = 'What is this?';

    var title = document.createElement('div');
    title.className = 'wt-title';
    title.textContent = info.title;

    var sum = document.createElement('div');
    sum.className = 'wt-sum';
    sum.textContent = info.summary;

    var hint = document.createElement('div');
    hint.className = 'wt-hint';
    hint.textContent = 'Right-click for full explanation';

    tooltip.appendChild(kicker);
    tooltip.appendChild(title);
    tooltip.appendChild(sum);
    tooltip.appendChild(hint);

    positionTooltip(clientX, clientY);
    tooltip.classList.add('show');
  }

  function hideTooltip() {
    if (hoverTimer) {
      clearTimeout(hoverTimer);
      hoverTimer = null;
    }
    activeEl = null;
    if (tooltip) tooltip.classList.remove('show');
  }

  function onMouseOver(e) {
    var target = findTarget(e.target);
    if (!target || target === activeEl) return;
    hideTooltip();
    activeEl = target;
    var cx = e.clientX;
    var cy = e.clientY;
    hoverTimer = setTimeout(function () {
      if (activeEl === target) showTooltip(target, cx, cy);
    }, 240);
  }

  function onMouseOut(e) {
    if (!activeEl) return;
    var rel = e.relatedTarget;
    if (rel && activeEl.contains(rel)) return;
    hideTooltip();
  }

  function onContextMenu(e) {
    if (e.shiftKey) return;
    var sel = window.getSelection ? window.getSelection().toString().trim() : '';
    if (sel.length > 0) return;
    var target = findTarget(e.target);
    if (!target) return;
    if ((target.tagName === 'INPUT' && (target.type === 'text' || target.type === 'search' || target.type === 'email' || target.type === 'number') || target.tagName === 'TEXTAREA') && target.value && target.value.length > 0) {
      return;
    }
    e.preventDefault();
    hideTooltip();
    openModal(target);
  }

  function closeModal() {
    if (modalBackdrop && modalBackdrop.parentNode) {
      modalBackdrop.parentNode.removeChild(modalBackdrop);
    }
    modalBackdrop = null;
    document.removeEventListener('keydown', onKeyDown, true);
  }

  function onKeyDown(e) {
    if (e.key === 'Escape') {
      e.preventDefault();
      closeModal();
    }
  }

  function openModal(el) {
    closeModal();
    var info = describeElement(el);
    if (!info) return;

    modalBackdrop = document.createElement('div');
    modalBackdrop.id = 'kl-wt-backdrop';
    modalBackdrop.addEventListener('click', function (ev) {
      if (ev.target === modalBackdrop) closeModal();
    });

    var modal = document.createElement('div');
    modal.id = 'kl-wt-modal';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');

    var badges = document.createElement('div');
    badges.className = 'wt-badges';
    var tag = document.createElement('span');
    tag.className = 'wt-tag';
    tag.textContent = 'What is this?';
    var safe = document.createElement('span');
    safe.className = 'wt-safe';
    safe.textContent = info.safety;
    badges.appendChild(tag);
    badges.appendChild(safe);

    var h2 = document.createElement('h2');
    h2.textContent = info.title;

    var body = document.createElement('p');
    body.className = 'wt-body';
    body.textContent = info.details;

    var off = document.createElement('div');
    off.className = 'wt-offline';
    off.textContent = info.offlineNote;

    var foot = document.createElement('div');
    foot.className = 'wt-foot';
    var tipNote = document.createElement('span');
    tipNote.className = 'wt-tipnote';
    tipNote.textContent = 'Hold Shift + Right-Click for standard browser menu.';
    var closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'wt-close';
    closeBtn.textContent = 'Close (Esc)';
    closeBtn.addEventListener('click', closeModal);
    foot.appendChild(tipNote);
    foot.appendChild(closeBtn);

    modal.appendChild(badges);
    modal.appendChild(h2);
    modal.appendChild(body);
    modal.appendChild(off);
    modal.appendChild(foot);
    modalBackdrop.appendChild(modal);
    document.body.appendChild(modalBackdrop);
    document.addEventListener('keydown', onKeyDown, true);
    closeBtn.focus();
  }

  window.KestrelLockWhatsThis = {
    inspect: openModal,
    close: closeModal
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
