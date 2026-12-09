/* kestrellock-ux-pack.js - Universal Offline User-Friendly UX Pack */
(function () {
  'use strict';
  if (window.__klUxPackLoaded) return;
  window.__klUxPackLoaded = true;

  function initUxPack() {
    if (!document.head || !document.body) return;

    var $ = function (s, c) { return (c || document).querySelector(s); };
    var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
    var isVisible = function (el) { return !!(el && (el.offsetWidth || el.offsetHeight || el.getClientRects().length)); };

    var styleContent = [
      '#kl-ux-dock{position:fixed;left:10px;bottom:10px;z-index:2147483000;background:rgba(12,18,32,0.96);color:#f8fafc;border:1px solid rgba(251,191,36,0.48);border-radius:999px;padding:5px 8px;display:flex;flex-direction:row;align-items:center;gap:5px;max-width:calc(100vw - 20px);overflow-x:auto;scrollbar-width:none;-webkit-overflow-scrolling:touch;box-shadow:0 10px 28px rgba(0,0,0,0.65);font-family:system-ui,-apple-system,Segoe UI,sans-serif;font-size:12px;backdrop-filter:blur(8px);}',
      '#kl-ux-dock::-webkit-scrollbar{display:none;}',
      '#kl-ux-dock.collapsed{padding:5px 10px;cursor:pointer;}',
      '#kl-ux-dock.collapsed > *:not(.kl-ux-expand-pill){display:none!important;}',
      '#kl-ux-dock:not(.collapsed) > .kl-ux-expand-pill{display:none!important;}',
      '#kl-ux-dock button{background:#162038;color:#fbbf24;border:1px solid rgba(251,191,36,0.28);border-radius:999px;padding:4px 9px;cursor:pointer;font-size:11.5px;font-weight:700;line-height:1.2;white-space:nowrap;transition:background .15s,border-color .15s;}',
      '#kl-ux-dock button:hover{background:#233254;border-color:#fbbf24;}',
      '#kl-ux-dock .kl-ux-min-btn{background:transparent;border-color:rgba(148,163,184,0.3);color:#94a3b8;padding:3px 7px;}',
      '#kl-ux-dock .kl-ux-sample-dock-btn{background:rgba(16,185,129,0.18);color:#6ee7b7;border-color:rgba(16,185,129,0.45);}',
      '#kl-ux-dock .kl-ux-sample-dock-btn:hover{background:rgba(16,185,129,0.3);}',
      '.kl-ux-sample-inline{display:inline-flex;align-items:center;gap:5px;margin:6px 0 6px 8px;background:rgba(16,185,129,0.18);color:#6ee7b7;border:1px solid rgba(16,185,129,0.48);border-radius:8px;padding:6px 11px;font-size:12px;font-weight:700;cursor:pointer;font-family:system-ui,-apple-system,Segoe UI,sans-serif;}',
      '.kl-ux-sample-inline:hover{background:rgba(16,185,129,0.3);}',
      '#kl-ux-find-backdrop{position:fixed;inset:0;background:rgba(3,7,18,0.78);backdrop-filter:blur(5px);display:flex;align-items:center;justify-content:center;z-index:2147483001;padding:16px;}',
      '#kl-ux-find-modal{background:#0c1220;color:#f8fafc;border:1px solid rgba(251,191,36,0.55);padding:18px;border-radius:14px;width:100%;max-width:440px;max-height:80vh;overflow:auto;box-shadow:0 24px 64px rgba(0,0,0,0.82);font-family:system-ui,-apple-system,Segoe UI,sans-serif;}',
      '#kl-ux-find-modal h3{margin:0 0 8px;font-size:15px;color:#fbbf24;display:flex;justify-content:space-between;align-items:center;}',
      '#kl-ux-find-modal input{width:100%;box-sizing:border-box;padding:10px 12px;margin-bottom:10px;border:1px solid #334155;border-radius:8px;background:#080d19;color:#f8fafc;font-size:13.5px;outline:none;}',
      '#kl-ux-find-modal input:focus{border-color:#fbbf24;}',
      '#kl-ux-find-results{display:flex;flex-direction:column;gap:6px;}',
      '#kl-ux-find-results button{width:100%;text-align:left;background:#11192b;color:#f8fafc;border:1px solid #1e293b;border-radius:8px;padding:9px 11px;cursor:pointer;font-size:12.5px;font-weight:600;}',
      '#kl-ux-find-results button:hover{border-color:#fbbf24;background:#1a2540;}',
      '#kl-ux-tour-overlay{position:fixed;inset:0;background:rgba(3,7,18,0.55);z-index:2147483002;display:none;align-items:flex-end;justify-content:center;padding:24px;}',
      '#kl-ux-tour-box{background:#0c1220;color:#f8fafc;border:1px solid rgba(251,191,36,0.6);padding:16px 18px;border-radius:14px;max-width:420px;width:100%;box-shadow:0 20px 55px rgba(0,0,0,0.85);font-family:system-ui,-apple-system,Segoe UI,sans-serif;z-index:2147483005;}',
      '#kl-ux-tour-box .kl-tour-step{font-size:10.5px;font-weight:800;text-transform:uppercase;letter-spacing:.08em;color:#fbbf24;margin-bottom:5px;}',
      '#kl-ux-tour-box p{margin:0 0 12px;font-size:13.5px;line-height:1.5;color:#e2e8f0;}',
      '#kl-ux-tour-box .kl-tour-btns{display:flex;justify-content:flex-end;gap:8px;}',
      '#kl-ux-tour-box button{background:#1e293b;color:#f8fafc;border:1px solid #334155;border-radius:7px;padding:6px 12px;font-size:12px;font-weight:700;cursor:pointer;}',
      '#kl-ux-tour-box button.primary{background:#fbbf24;color:#060912;border:none;}',
      '#kl-ux-toast{position:fixed;left:50%;bottom:64px;transform:translateX(-50%);background:#0c1220;color:#fbbf24;border:1px solid rgba(251,191,36,0.55);padding:8px 14px;border-radius:999px;font-family:system-ui,-apple-system,Segoe UI,sans-serif;font-size:12.5px;font-weight:700;opacity:0;pointer-events:none;transition:opacity .22s;z-index:2147483006;box-shadow:0 12px 32px rgba(0,0,0,0.65);}',
      '#kl-ux-toast.show{opacity:1;}',
      '#kl-ux-share-backdrop{position:fixed;inset:0;background:rgba(3,7,18,0.8);backdrop-filter:blur(5px);display:flex;align-items:center;justify-content:center;z-index:2147483007;padding:16px;}',
      '#kl-ux-share-modal{background:#0c1220;color:#f8fafc;border:1px solid rgba(251,191,36,0.55);border-radius:14px;width:100%;max-width:430px;padding:18px 20px;box-shadow:0 24px 64px rgba(0,0,0,0.85);font-family:system-ui,-apple-system,Segoe UI,sans-serif;}',
      '#kl-ux-share-modal h3{margin:0 0 6px;font-size:16px;color:#fbbf24;display:flex;justify-content:space-between;align-items:center;}',
      '#kl-ux-share-modal .kl-sh-url{background:#080d19;border:1px solid #1e293b;border-radius:8px;padding:8px 10px;font-size:12px;color:#93c5fd;word-break:break-all;margin:8px 0 12px;}',
      '#kl-ux-share-modal .kl-sh-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px;}',
      '#kl-ux-share-modal .kl-sh-btn{background:#162038;color:#f8fafc;border:1px solid #334155;border-radius:8px;padding:9px 10px;font-size:12.5px;font-weight:700;cursor:pointer;text-decoration:none;text-align:center;display:flex;align-items:center;justify-content:center;gap:6px;}',
      '#kl-ux-share-modal .kl-sh-btn:hover{border-color:#fbbf24;background:#233254;color:#fbbf24;}',
      '#kl-ux-share-modal .kl-sh-btn.copy{grid-column:1/-1;background:linear-gradient(135deg,#f59e0b,#fbbf24);color:#060912;border:none;font-weight:800;}',
      '.kl-card-share-btn{background:rgba(251,191,36,0.12)!important;color:#fbbf24!important;border:1px solid rgba(251,191,36,0.38)!important;border-radius:8px!important;padding:5px 10px!important;font-size:11.5px!important;font-weight:700!important;cursor:pointer!important;font-family:system-ui,-apple-system,Segoe UI,sans-serif!important;white-space:nowrap!important;}',
      '.kl-card-share-btn:hover{background:rgba(251,191,36,0.25)!important;border-color:#fbbf24!important;}',
      '.kl-ux-pulse{outline:3px solid #fbbf24!important;outline-offset:3px!important;animation:klUxPulse 2.4s ease-out;}',
      '@keyframes klUxPulse{0%{box-shadow:0 0 0 0 rgba(251,191,36,0.85);}70%{box-shadow:0 0 0 16px rgba(251,191,36,0);}100%{box-shadow:0 0 0 0 rgba(251,191,36,0);}}',
      'html.kl-ux-light{--bg:#f1f5f9;--card-bg:#ffffff;--card-border:#cbd5e1;--sidebar-bg:#e2e8f0;--text-main:#0f172a;--text-muted:#475569;--surface:#ffffff;--ink:#0f172a;}',
      'html.kl-ux-light body{background:#f1f5f9!important;color:#0f172a!important;}',
      'html.kl-ux-light .top-header,html.kl-ux-light header{background:rgba(255,255,255,0.96)!important;border-color:#cbd5e1!important;color:#0f172a!important;}',
      'html.kl-ux-light .brand-titles h1,html.kl-ux-light .card-title,html.kl-ux-light h1,html.kl-ux-light h2,html.kl-ux-light h3,html.kl-ux-light h4{color:#0f172a!important;}',
      'html.kl-ux-light .card,html.kl-ux-light .metric-card,html.kl-ux-light .nav-item,html.kl-ux-light .sidebar-spec-box,html.kl-ux-light .kl-qs-bar{background:#ffffff!important;border-color:#cbd5e1!important;color:#0f172a!important;}',
      'html.kl-ux-light .nav-item.active{background:#e0f2fe!important;border-color:#0284c7!important;color:#0369a1!important;}',
      'html.kl-ux-light .kl-qs-step{background:#f8fafc!important;color:#1e293b!important;}',
      'html.kl-ux-light .kl-qs-step strong{color:#0f172a!important;}',
      'html.kl-ux-light p,html.kl-ux-light td,html.kl-ux-light li{color:#1e293b;}'
    ].join('\n');

    var styleEl = document.createElement('style');
    styleEl.id = 'kl-ux-pack-style';
    styleEl.textContent = styleContent;
    document.head.appendChild(styleEl);

    var toastEl = document.createElement('div');
    toastEl.id = 'kl-ux-toast';
    document.body.appendChild(toastEl);
    var toastTimer = null;
    function toast(msg, ms) {
      toastEl.textContent = msg;
      toastEl.classList.add('show');
      if (toastTimer) clearTimeout(toastTimer);
      toastTimer = setTimeout(function () { toastEl.classList.remove('show'); }, ms || 2600);
    }

    var dock = document.createElement('div');
    dock.id = 'kl-ux-dock';
    document.body.appendChild(dock);

    var expandPill = document.createElement('button');
    expandPill.type = 'button';
    expandPill.className = 'kl-ux-expand-pill';
    expandPill.textContent = '? Comfort & Find';
    expandPill.title = 'Expand KestrelLock Comfort & Help Bar';
    expandPill.onclick = function () {
      dock.classList.remove('collapsed');
      try { localStorage.setItem('kl_ux_dock_min', ''); } catch (e) {}
    };
    dock.appendChild(expandPill);

    // 1. Readable Text Size (A-/A+)
    var FONT_KEY = 'kl_ux_font_pct';
    var fontSizes = [100, 112, 124];
    function setFontPct(pct) {
      var valid = fontSizes.indexOf(pct) >= 0 ? pct : 100;
      document.documentElement.style.fontSize = valid + '%';
      try { localStorage.setItem(FONT_KEY, String(valid)); } catch (e) {}
    }
    var fontBtn = document.createElement('button');
    fontBtn.type = 'button';
    fontBtn.textContent = 'A-/A+';
    fontBtn.setAttribute('data-whats-this', 'Cycles readable text size between 100%, 112%, and 124% for comfortable viewing on any laptop or monitor.');
    fontBtn.onclick = function () {
      var cur = 100;
      try { cur = parseInt(localStorage.getItem(FONT_KEY) || '100', 10); } catch (e) {}
      var next = fontSizes[(fontSizes.indexOf(cur) + 1) % fontSizes.length];
      setFontPct(next);
      toast('Text size: ' + next + '%');
    };
    dock.appendChild(fontBtn);
    try {
      var savedFont = parseInt(localStorage.getItem(FONT_KEY) || '100', 10);
      if (savedFont !== 100) setFontPct(savedFont);
    } catch (e) {}

    // 2. Light / Dark High-Contrast Theme
    var LIGHT_KEY = 'kl_ux_light';
    function toggleLightMode() {
      var isLight = document.documentElement.classList.toggle('kl-ux-light');
      try { localStorage.setItem(LIGHT_KEY, isLight ? '1' : ''); } catch (e) {}
      toast(isLight ? 'Light High-Contrast Mode ON' : 'Dark Mode ON');
    }
    var lightBtn = document.createElement('button');
    lightBtn.type = 'button';
    lightBtn.textContent = '\u2600/\u263E';
    lightBtn.setAttribute('data-whats-this', 'Switches between KestrelLock Dark Mode and Light High-Contrast daylight mode.');
    lightBtn.onclick = toggleLightMode;
    dock.appendChild(lightBtn);
    try {
      if (localStorage.getItem(LIGHT_KEY) === '1') document.documentElement.classList.add('kl-ux-light');
    } catch (e) {}

    // 3. Plain-English Find Action (Ctrl+K)
    var synonymMap = {
      'slow pc': ['boost', 'race-car', 'ram', 'guardian', 'startup', 'optimize', 'clean'],
      'clean': ['clean', 'sweep', 'purge', 'temp', 'cache', 'wipe'],
      'free space': ['disk', 'storage', 'clean', 'update', 'large', 'duplicate', 'shrink'],
      'stop ads': ['privacy', 'advertising', 'telemetry', 'shield'],
      'virus': ['watchdog', 'threat', 'security', 'defender', 'scam'],
      'merge': ['combine', 'join', 'merge', 'pdf'],
      'pdf': ['pdf', 'document', 'sign', 'compress', 'form', 'bates'],
      'photo': ['image', 'picture', 'photo', 'exif', 'heic', 'watermark', 'resize'],
      'export': ['save', 'download', 'csv', 'report', 'audit', 'log'],
      'scan': ['scan', 'audit', 'preview', 'dry-run', 'detect'],
      'password': ['password', 'vault', 'encrypt', 'lock', 'aes'],
      'recycle': ['recycle', 'trash', 'empty'],
      'backup': ['restore', 'backup', 'save', 'estate'],
      'internet': ['dns', 'flush', 'network', 'socket']
    };

    function openFind() {
      var existing = document.getElementById('kl-ux-find-backdrop');
      if (existing) existing.remove();

      var backdrop = document.createElement('div');
      backdrop.id = 'kl-ux-find-backdrop';
      var modal = document.createElement('div');
      modal.id = 'kl-ux-find-modal';

      var hdr = document.createElement('h3');
      hdr.innerHTML = '<span>What do you want to do?</span><span style="font-size:11px;color:#94a3b8;font-weight:600;">Esc to close</span>';
      var input = document.createElement('input');
      input.type = 'text';
      input.placeholder = 'Type plain English (e.g. "slow pc", "stop ads", "free space", "pdf")...';
      var results = document.createElement('div');
      results.id = 'kl-ux-find-results';

      modal.appendChild(hdr);
      modal.appendChild(input);
      modal.appendChild(results);
      backdrop.appendChild(modal);
      document.body.appendChild(backdrop);
      input.focus();

      function closeFind() {
        if (backdrop.parentNode) backdrop.parentNode.removeChild(backdrop);
        document.removeEventListener('keydown', onEsc);
      }
      function onEsc(e) { if (e.key === 'Escape') closeFind(); }
      document.addEventListener('keydown', onEsc);
      backdrop.addEventListener('click', function (e) { if (e.target === backdrop) closeFind(); });

      function renderMatches() {
        var q = input.value.trim().toLowerCase();
        results.textContent = '';
        var candidates = $$('button, .nav-item, a.btn, input[type="submit"], select').filter(function (el) {
          return isVisible(el) && !el.closest('#kl-ux-dock') && !el.closest('#kl-ux-find-backdrop');
        });
        var scored = [];
        for (var i = 0; i < candidates.length; i++) {
          var el = candidates[i];
          var label = (el.textContent || el.value || el.getAttribute('aria-label') || '').replace(/\s+/g, ' ').trim();
          if (!label || label.length < 2) continue;
          var extra = (el.getAttribute('data-what') || el.getAttribute('data-whats-this') || el.getAttribute('title') || '').toLowerCase();
          var low = (label + ' ' + extra).toLowerCase();
          var score = 0;
          if (!q) {
            score = el.classList.contains('nav-item') ? 3 : 2;
          } else {
            if (low.indexOf(q) >= 0) score += 12;
            var words = q.split(/\s+/);
            for (var w = 0; w < words.length; w++) {
              if (words[w].length >= 2 && low.indexOf(words[w]) >= 0) score += 5;
            }
            for (var key in synonymMap) {
              if (key.indexOf(q) >= 0 || q.indexOf(key) >= 0) {
                var syns = synonymMap[key];
                for (var s = 0; s < syns.length; s++) {
                  if (low.indexOf(syns[s]) >= 0) score += 7;
                }
              }
            }
          }
          if (score > 0) scored.push({ el: el, label: label, score: score });
        }
        scored.sort(function (a, b) { return b.score - a.score; });
        var top = scored.slice(0, 8);
        if (!top.length) {
          var empty = document.createElement('div');
          empty.style.cssText = 'color:#94a3b8;font-size:12.5px;padding:8px 2px;';
          empty.textContent = 'No matching buttons on this screen. Try another word like "clean", "boost", "privacy", or "export".';
          results.appendChild(empty);
          return;
        }
        for (var j = 0; j < top.length; j++) {
          (function (item) {
            var b = document.createElement('button');
            b.type = 'button';
            b.textContent = (item.el.classList.contains('nav-item') ? '[Tab] ' : '[Action] ') +
              (item.label.length > 72 ? item.label.slice(0, 69) + '...' : item.label);
            b.onclick = function () {
              closeFind();
              if (item.el.classList.contains('nav-item')) item.el.click();
              item.el.scrollIntoView({ behavior: 'smooth', block: 'center' });
              item.el.classList.add('kl-ux-pulse');
              setTimeout(function () { item.el.classList.remove('kl-ux-pulse'); }, 2500);
              toast('Highlighted: ' + item.label.slice(0, 42));
            };
            results.appendChild(b);
          })(top[j]);
        }
      }
      input.addEventListener('input', renderMatches);
      renderMatches();
    }

    var findBtn = document.createElement('button');
    findBtn.type = 'button';
    findBtn.textContent = 'Find (Ctrl+K)';
    findBtn.setAttribute('data-whats-this', 'Type what you want to do in plain English (like "slow pc" or "stop ads") and jump straight to the matching control.');
    findBtn.onclick = openFind;
    dock.appendChild(findBtn);

    document.addEventListener('keydown', function (e) {
      if ((e.ctrlKey || e.metaKey) && e.key && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        openFind();
      }
    });

    // 4. 30-Second Guided Spotlight Tour
    var tourOverlay = document.createElement('div');
    tourOverlay.id = 'kl-ux-tour-overlay';
    var tourBox = document.createElement('div');
    tourBox.id = 'kl-ux-tour-box';
    tourOverlay.appendChild(tourBox);
    document.body.appendChild(tourOverlay);

    var activeSpot = null;
    function clearSpot() {
      if (activeSpot && activeSpot.parentNode) activeSpot.parentNode.removeChild(activeSpot);
      activeSpot = null;
    }
    function closeTour() {
      clearSpot();
      tourOverlay.style.display = 'none';
      document.removeEventListener('keydown', onTourEsc);
    }
    function onTourEsc(e) { if (e.key === 'Escape') closeTour(); }

    function findTourEl(selector) {
      var list = $$(selector);
      for (var i = 0; i < list.length; i++) {
        if (isVisible(list[i]) && !list[i].closest('#kl-ux-dock') && !list[i].closest('#kl-ux-tour-overlay')) {
          return list[i];
        }
      }
      return null;
    }

    function startTour() {
      var tourSteps = [
        {
          el: findTourEl('#btnSafeOneClickRace, .btn-clean-giant, button.btn-primary, button[type="submit"], button'),
          text: 'Step 1 - Start Here: This is the main action button on this screen. Everything runs 100% locally on your device with zero cloud uploads.'
        },
        {
          el: findTourEl('input[type="file"], .metrics-row, .card, textarea, input[type="text"]'),
          text: 'Step 2 - Live Workspace & Files: Drop your files, review live status numbers, or use the "Try Sample" button on file tools to test safely first.'
        },
        {
          el: findTourEl('.nav-item, button'),
          text: 'Step 3 - Instant Help Anytime: Hover your mouse over ANY button or box to see "What is this?", right-click it for a full guide, or press Ctrl+K to search in plain English.'
        }
      ];
      var idx = 0;
      tourOverlay.style.display = 'flex';
      document.addEventListener('keydown', onTourEsc);

      function showTourStep() {
        clearSpot();
        var s = tourSteps[idx];
        if (s.el) {
          s.el.scrollIntoView({ behavior: 'smooth', block: 'center' });
          var r = s.el.getBoundingClientRect();
          activeSpot = document.createElement('div');
          activeSpot.style.cssText = 'position:fixed;top:' + Math.max(4, r.top - 6) + 'px;left:' + Math.max(4, r.left - 6) +
            'px;width:' + (r.width + 12) + 'px;height:' + (r.height + 12) +
            'px;border:2px solid #fbbf24;border-radius:10px;box-shadow:0 0 0 9999px rgba(3,7,18,0.58);pointer-events:none;z-index:2147483004;';
          document.body.appendChild(activeSpot);
        }
        tourBox.innerHTML = '';
        var k = document.createElement('div');
        k.className = 'kl-tour-step';
        k.textContent = '30-Second Guided Tour (' + (idx + 1) + ' of ' + tourSteps.length + ')';
        var p = document.createElement('p');
        p.textContent = s.text;
        var row = document.createElement('div');
        row.className = 'kl-tour-btns';

        var bSkip = document.createElement('button');
        bSkip.type = 'button';
        bSkip.textContent = 'Close';
        bSkip.onclick = closeTour;
        row.appendChild(bSkip);

        if (idx > 0) {
          var bPrev = document.createElement('button');
          bPrev.type = 'button';
          bPrev.textContent = '\u2190 Back';
          bPrev.onclick = function () { idx--; showTourStep(); };
          row.appendChild(bPrev);
        }
        var bNext = document.createElement('button');
        bNext.type = 'button';
        bNext.className = 'primary';
        bNext.textContent = idx === tourSteps.length - 1 ? 'Got It!' : 'Next \u2192';
        bNext.onclick = function () {
          if (idx === tourSteps.length - 1) closeTour();
          else { idx++; showTourStep(); }
        };
        row.appendChild(bNext);

        tourBox.appendChild(k);
        tourBox.appendChild(p);
        tourBox.appendChild(row);
      }
      showTourStep();
    }

    var tourBtn = document.createElement('button');
    tourBtn.type = 'button';
    tourBtn.textContent = '? Tour';
    tourBtn.setAttribute('data-whats-this', 'Starts a quick 3-step visual spotlight tour explaining the main controls on this screen.');
    tourBtn.onclick = startTour;
    dock.appendChild(tourBtn);

    // 4B. Zero-Tracking Share Menu (Dock + Per-Product Cards)
    function resolvePublicShareUrl(customUrl) {
      if (customUrl && /^https?:\/\//i.test(customUrl)) return customUrl;
      if (/^https?:\/\/(www\.)?kestrellock\.com/i.test(window.location.href)) {
        return window.location.href.split('#')[0];
      }
      return 'https://kestrellock.com/';
    }

    function openShareModal(customTitle, customUrl) {
      var existing = document.getElementById('kl-ux-share-backdrop');
      if (existing) existing.remove();

      var shareUrl = resolvePublicShareUrl(customUrl);
      var shareTitle = (customTitle || document.title || 'KestrelLock Offline Utilities').replace(/\s+/g, ' ').trim();
      var shareText = shareTitle + ' - 100% offline zero-telemetry software, one-time license (24h free trial): ';
      var encUrl = encodeURIComponent(shareUrl);
      var encText = encodeURIComponent(shareText);
      var encFull = encodeURIComponent(shareText + shareUrl);
      var encTitle = encodeURIComponent(shareTitle);

      var backdrop = document.createElement('div');
      backdrop.id = 'kl-ux-share-backdrop';
      var modal = document.createElement('div');
      modal.id = 'kl-ux-share-modal';
      modal.setAttribute('role', 'dialog');
      modal.setAttribute('aria-modal', 'true');

      function closeShare() {
        if (backdrop.parentNode) backdrop.parentNode.removeChild(backdrop);
        document.removeEventListener('keydown', onShEsc);
      }
      function onShEsc(e) { if (e.key === 'Escape') closeShare(); }
      document.addEventListener('keydown', onShEsc);
      backdrop.addEventListener('click', function (e) { if (e.target === backdrop) closeShare(); });

      var h3 = document.createElement('h3');
      var hSpan = document.createElement('span');
      hSpan.textContent = 'Share ' + (shareTitle.length > 36 ? shareTitle.slice(0, 33) + '...' : shareTitle);
      var xBtn = document.createElement('button');
      xBtn.type = 'button';
      xBtn.textContent = '\u2715';
      xBtn.style.cssText = 'background:transparent;border:1px solid #334155;color:#94a3b8;border-radius:6px;padding:2px 8px;cursor:pointer;font-weight:700;';
      xBtn.onclick = closeShare;
      h3.appendChild(hSpan);
      h3.appendChild(xBtn);

      var urlBox = document.createElement('div');
      urlBox.className = 'kl-sh-url';
      urlBox.textContent = shareUrl;

      var grid = document.createElement('div');
      grid.className = 'kl-sh-grid';

      var copyBtn = document.createElement('button');
      copyBtn.type = 'button';
      copyBtn.className = 'kl-sh-btn copy';
      copyBtn.textContent = 'Copy Direct Link';
      copyBtn.onclick = function () {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(shareUrl).then(function () { toast('Link copied to clipboard!'); }).catch(function () { prompt('Copy link:', shareUrl); });
        } else {
          prompt('Copy link:', shareUrl);
        }
      };
      grid.appendChild(copyBtn);

      var links = [
        ['Share on X', 'https://twitter.com/intent/tweet?text=' + encText + '&url=' + encUrl],
        ['Share on Bluesky', 'https://bsky.app/intent/compose?text=' + encFull],
        ['Share on LinkedIn', 'https://www.linkedin.com/sharing/share-offsite/?url=' + encUrl],
        ['Share on Reddit', 'https://www.reddit.com/submit?url=' + encUrl + '&title=' + encTitle],
        ['Share via Email', 'mailto:?subject=' + encTitle + '&body=' + encFull]
      ];
      for (var i = 0; i < links.length; i++) {
        var a = document.createElement('a');
        a.className = 'kl-sh-btn';
        a.textContent = links[i][0];
        a.href = links[i][1];
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        grid.appendChild(a);
      }

      var mastoCopyBtn = document.createElement('button');
      mastoCopyBtn.type = 'button';
      mastoCopyBtn.className = 'kl-sh-btn';
      mastoCopyBtn.textContent = 'Copy for Mastodon';
      mastoCopyBtn.onclick = function () {
        var mText = shareText + shareUrl + ' #Privacy #OfflineFirst';
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(mText).then(function () { toast('Mastodon post copied!'); }).catch(function () { prompt('Copy post:', mText); });
        } else {
          prompt('Copy post:', mText);
        }
      };
      grid.appendChild(mastoCopyBtn);

      if (navigator.share) {
        var natBtn = document.createElement('button');
        natBtn.type = 'button';
        natBtn.className = 'kl-sh-btn';
        natBtn.style.gridColumn = '1/-1';
        natBtn.textContent = 'Device Share Menu...';
        natBtn.onclick = function () {
          navigator.share({ title: shareTitle, text: shareText, url: shareUrl }).catch(function () {});
        };
        grid.appendChild(natBtn);
      }

      var note = document.createElement('div');
      note.style.cssText = 'margin-top:11px;font-size:11px;color:#6ee7b7;text-align:center;';
      note.textContent = 'Zero-tracking share links - no third-party social scripts or pixels.';

      modal.appendChild(h3);
      modal.appendChild(urlBox);
      modal.appendChild(grid);
      modal.appendChild(note);
      backdrop.appendChild(modal);
      document.body.appendChild(backdrop);
    }

    var shareDockBtn = document.createElement('button');
    shareDockBtn.type = 'button';
    shareDockBtn.textContent = 'Share';
    shareDockBtn.setAttribute('data-whats-this', 'Share this KestrelLock tool or page on X, Bluesky, LinkedIn, Reddit, Mastodon, Email, or copy the link - with zero tracking scripts.');
    shareDockBtn.onclick = function () { openShareModal(); };
    dock.appendChild(shareDockBtn);

    // Attach compact per-product Share buttons to catalog product cards on kestrellock.com
    var productCards = $$('.product-card, .tool-card');
    for (var pc = 0; pc < productCards.length; pc++) {
      (function (card) {
        if (card.querySelector('.kl-card-share-btn')) return;
        var titleEl = card.querySelector('h2, h3, .card-title');
        var cardTitle = titleEl ? (titleEl.textContent || '').replace(/\s+/g, ' ').trim() : 'KestrelLock Tool';
        var tryLink = card.querySelector('a.btn-card-try, a[href*="/tools/"], a[href*="payhip.com/b/"]');
        var cardUrl = tryLink ? tryLink.href : resolvePublicShareUrl();
        var actionBar = card.querySelector('.card-actions, .card-btns, .product-actions, .btn-row') || card;
        var sb = document.createElement('button');
        sb.type = 'button';
        sb.className = 'kl-card-share-btn';
        sb.textContent = 'Share';
        sb.setAttribute('data-whats-this', 'Share ' + cardTitle + ' on X, Bluesky, LinkedIn, Reddit, Email, or copy its direct link.');
        sb.onclick = function (ev) {
          ev.preventDefault();
          ev.stopPropagation();
          openShareModal(cardTitle, cardUrl);
        };
        actionBar.appendChild(sb);
      })(productCards[pc]);
    }

    // 5. Auto "Try Sample File" Generator (only on pages with <input type="file">)
    function generateSampleFile(accept) {
      var a = (accept || '').toLowerCase();
      var titleLow = (document.title || '').toLowerCase();
      if (a.indexOf('csv') >= 0 || titleLow.indexOf('csv') >= 0 || titleLow.indexOf('bank') >= 0 || titleLow.indexOf('expense') >= 0 || titleLow.indexOf('rent') >= 0 || titleLow.indexOf('email') >= 0) {
        var csv = 'Date,Description,Category,Amount\n2026-11-01,Office Paper & Ink,Supplies,42.50\n2026-11-04,Client Lunch,Meals,28.75\n2026-11-09,Domain Renewal,Hosting,18.00\n2026-11-15,Shipping Labels,Postage,19.40\n2026-11-22,Cloud Storage (Cancel Me),Subscription,14.99\n';
        return new File([csv], 'kestrellock_sample.csv', { type: 'text/csv' });
      }
      if (a.indexOf('pdf') >= 0 || titleLow.indexOf('pdf') >= 0 || titleLow.indexOf('bates') >= 0) {
        var pdf = '%PDF-1.4\n1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>\nendobj\n4 0 obj\n<< /Length 62 >>\nstream\nBT /F1 20 Tf 72 700 Td (KestrelLock Safe Sample PDF Document) Tj ET\nendstream\nendobj\n5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\nxref\n0 6\n0000000000 65535 f \n0000000009 00000 n \n0000000058 00000 n \n0000000115 00000 n \n0000000241 00000 n \n0000000353 00000 n \ntrailer\n<< /Root 1 0 R /Size 6 >>\nstartxref\n423\n%%EOF\n';
        return new File([pdf], 'kestrellock_sample.pdf', { type: 'application/pdf' });
      }
      if (a.indexOf('image') >= 0 || a.indexOf('jpg') >= 0 || a.indexOf('jpeg') >= 0 || a.indexOf('png') >= 0 || a.indexOf('webp') >= 0 || titleLow.indexOf('photo') >= 0 || titleLow.indexOf('image') >= 0 || titleLow.indexOf('passport') >= 0 || titleLow.indexOf('watermark') >= 0 || titleLow.indexOf('receipt') >= 0) {
        var canvas = document.createElement('canvas');
        canvas.width = 640;
        canvas.height = 420;
        var ctx = canvas.getContext('2d');
        ctx.fillStyle = '#0c1220';
        ctx.fillRect(0, 0, 640, 420);
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 6;
        ctx.strokeRect(18, 18, 604, 384);
        ctx.fillStyle = '#fbbf24';
        ctx.font = 'bold 28px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('KestrelLock Safe Sample Photo', 320, 195);
        ctx.fillStyle = '#cbd5e1';
        ctx.font = '16px sans-serif';
        ctx.fillText('100% Local In-Memory Test Image (No Real Data)', 320, 235);
        var isJpg = (a.indexOf('jpeg') >= 0 || a.indexOf('jpg') >= 0) && a.indexOf('png') < 0;
        var mime = isJpg ? 'image/jpeg' : 'image/png';
        var ext = isJpg ? 'jpg' : 'png';
        var dataUrl = canvas.toDataURL(mime, 0.92);
        var bin = atob(dataUrl.split(',')[1]);
        var bytes = new Uint8Array(bin.length);
        for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        return new File([bytes], 'kestrellock_sample.' + ext, { type: mime });
      }
      var txt = 'KestrelLock Safe Sample Text\nGenerated locally in memory so you can test this tool without risking real documents.\nLine 1: Action Item - Review Q4 invoice totals.\nLine 2: Contact - support@kestrellock.com\n';
      return new File([txt], 'kestrellock_sample.txt', { type: 'text/plain' });
    }

    var fileInputs = $$('input[type="file"]');
    if (fileInputs.length > 0 && typeof DataTransfer !== 'undefined') {
      var dockSampleAdded = false;
      for (var fi = 0; fi < fileInputs.length; fi++) {
        (function (inputEl) {
          var triggerSample = function () {
            try {
              var f = generateSampleFile(inputEl.getAttribute('accept'));
              var dt = new DataTransfer();
              dt.items.add(f);
              inputEl.files = dt.files;
              inputEl.dispatchEvent(new Event('change', { bubbles: true }));
              toast('Loaded safe sample: ' + f.name);
            } catch (err) {
              toast('Sample preview ready - click the file picker to choose a file.');
            }
          };
          if (isVisible(inputEl) && inputEl.parentElement) {
            var inlineBtn = document.createElement('button');
            inlineBtn.type = 'button';
            inlineBtn.className = 'kl-ux-sample-inline';
            inlineBtn.textContent = 'Try Sample File';
            inlineBtn.setAttribute('data-whats-this', 'Generates a safe in-memory sample file so you can test this tool in 1 click without risking your own documents.');
            inlineBtn.onclick = triggerSample;
            inputEl.parentElement.insertBefore(inlineBtn, inputEl.nextSibling);
          } else if (!dockSampleAdded) {
            dockSampleAdded = true;
            var dockSampleBtn = document.createElement('button');
            dockSampleBtn.type = 'button';
            dockSampleBtn.className = 'kl-ux-sample-dock-btn';
            dockSampleBtn.textContent = 'Try Sample';
            dockSampleBtn.setAttribute('data-whats-this', 'Generates a safe in-memory test file and feeds it into this tool so you can preview how it works safely.');
            dockSampleBtn.onclick = triggerSample;
            dock.appendChild(dockSampleBtn);
          }
        })(fileInputs[fi]);
      }
    }

    // Collapse button
    var minBtn = document.createElement('button');
    minBtn.type = 'button';
    minBtn.className = 'kl-ux-min-btn';
    minBtn.textContent = '\u2212';
    minBtn.title = 'Minimize Comfort & Help Bar';
    minBtn.onclick = function () {
      dock.classList.add('collapsed');
      try { localStorage.setItem('kl_ux_dock_min', '1'); } catch (e) {}
    };
    dock.appendChild(minBtn);
    try {
      var savedMin = localStorage.getItem('kl_ux_dock_min');
      if (savedMin === '1' || (savedMin === null && window.innerWidth <= 540)) {
        dock.classList.add('collapsed');
      }
    } catch (e) {}

    // 6. Plain-English Error Translator
    function translateError(raw) {
      var msg = String(raw || '');
      var rules = [
        ['Access Denied', 'Windows protected that file or process while it is in use - safely skipped.'],
        ['HRESULT', 'Windows reported a system folder busy state - try again in a moment.'],
        ['Failed to fetch', 'Local app bridge disconnected - close this window and reopen the app.'],
        ['NetworkError', 'Local app bridge was interrupted - reopen the app to reconnect.'],
        ['QuotaExceeded', 'Local browser storage is full - clear cached data and try again.'],
        ['SyntaxError', 'That file format could not be parsed cleanly - verify the file type and retry.']
      ];
      for (var i = 0; i < rules.length; i++) {
        if (msg.toLowerCase().indexOf(rules[i][0].toLowerCase()) >= 0) return rules[i][1];
      }
      return msg || 'An unexpected issue occurred. Please retry.';
    }

    window.KestrelLockUX = {
      openFind: openFind,
      openShare: openShareModal,
      startTour: startTour,
      setFontPct: setFontPct,
      toggleLightMode: toggleLightMode,
      toast: toast,
      translateError: translateError
    };
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initUxPack);
  } else {
    initUxPack();
  }
})();
