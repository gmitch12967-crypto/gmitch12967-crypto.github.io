(function () {
  'use strict';
  var SLUG_BUY_MAP = {
    'cleaner': 'https://payhip.com/b/BAmFe',
    'csv-cleaner': 'https://payhip.com/b/XV7ZI',
    'rent-roll-normalizer': 'https://payhip.com/b/XV7ZI',
    'bates-stamper': 'https://payhip.com/b/gs3rw',
    'pdf-combiner': 'https://payhip.com/b/gs3rw',
    'bank-statement-extractor': 'https://payhip.com/b/lp8h7',
    'bank-csv-summary': 'https://payhip.com/b/lp8h7',
    'document-redactor': 'https://payhip.com/b/sHVTN',
    'hipaa-pii-redactor': 'https://payhip.com/b/sHVTN',
    'photo-redactor': 'https://payhip.com/b/sHVTN',
    'image-shrinker': 'https://payhip.com/b/7GxBD',
    'passport-photo': 'https://payhip.com/b/sphoS',
    'csv-global-fixer': 'https://payhip.com/b/WphlG',
    'qr-sign-maker': 'https://payhip.com/b/ZKEcf',
    'photo-privacy-cleaner': 'https://payhip.com/b/B1iYM',
    'pdf-signer': 'https://payhip.com/b/jD9d4',
    'heic-jpg-converter': 'https://payhip.com/b/cop3A',
    'id-card-sheet': 'https://payhip.com/b/6nwE7',
    'receipt-cleaner': 'https://payhip.com/b/9TRJ7',
    'invoice-maker': 'https://payhip.com/b/9fGU4',
    'text-diff': 'https://payhip.com/b/ZRTUc',
    'address-label-sheet': 'https://payhip.com/b/Upjbf',
    'pdf-shrinker': 'https://payhip.com/b/r9RWJ',
    'ats-resume-checker': 'https://payhip.com/b/l61Ry',
    'quote-maker': 'https://payhip.com/b/b8RJy',
    'email-list-cleaner': 'https://payhip.com/b/zmSR9',
    'batch-watermarker': 'https://payhip.com/b/YB83I'
  };
  var DEFAULT_BUY_URL = 'https://payhip.com/KestrelLock';
  var COUPON_SURVEY = 'SURVEY20';
  var COUPON_SKIP = 'SKIP5';
  var TRIAL_MS = 86400000;

  function injectStyle() {
    if (document.getElementById('kl-trial-style')) return;
    var css = [
      '#kl-trial-bar{position:fixed;top:0;left:0;width:100%;background:#0c1220;color:#f8fafc;z-index:9999;display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between;padding:8px 16px;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;font-size:13px;border-bottom:2px solid #fbbf24;box-sizing:border-box;}',
      '#kl-trial-bar button{background:#fbbf24;color:#0c1220;border:none;padding:6px 12px;border-radius:6px;cursor:pointer;font-weight:700;font-size:12.5px;}',
      '#kl-trial-modal-backdrop{position:fixed;inset:0;background:rgba(3,6,14,0.84);backdrop-filter:blur(4px);z-index:10000;display:flex;align-items:center;justify-content:center;padding:16px;box-sizing:border-box;}',
      '#kl-trial-modal{background:#0b1220;color:#f8fafc;max-width:560px;width:100%;border:1px solid rgba(251,191,36,0.45);border-radius:12px;padding:20px;box-sizing:border-box;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;position:relative;overflow-y:auto;max-height:92vh;}',
      '#kl-trial-modal h2{margin:0 28px 8px 0;font-size:1.25rem;color:#fbbf24;}',
      '#kl-trial-modal h3{margin:0 0 8px 0;font-size:1rem;color:#fff;}',
      '#kl-trial-modal p{margin:6px 0;font-size:0.88rem;color:#cbd5e1;line-height:1.45;}',
      '#kl-trial-modal .close-btn{position:absolute;top:12px;right:12px;background:#1e293b;color:#fff;border:1px solid #334155;border-radius:6px;width:28px;height:28px;font-size:14px;font-weight:700;cursor:pointer;}',
      '#kl-trial-modal .cta-btn{background:#10b981;color:#062117;border:none;padding:10px 16px;border-radius:8px;cursor:pointer;margin-top:10px;display:inline-block;font-weight:800;font-size:0.9rem;text-decoration:none;}',
      '#kl-trial-modal .choice-card{border:1px solid #334155;background:#0f172a;padding:14px;margin-top:12px;border-radius:10px;}',
      '#kl-trial-modal .choice-card.gold{border-color:#fbbf24;background:rgba(251,191,36,0.08);}',
      '#kl-trial-modal .choice-card button{background:#fbbf24;color:#0c1220;border:none;padding:8px 14px;border-radius:6px;cursor:pointer;margin-top:10px;font-weight:800;font-size:0.88rem;}',
      '#kl-trial-modal .choice-card.secondary button{background:#334155;color:#f8fafc;}',
      '#kl-trial-modal select{width:100%;padding:6px 8px;margin-top:4px;margin-bottom:6px;background:#060912;color:#fff;border:1px solid #334155;border-radius:6px;font-size:0.86rem;}',
      '#kl-trial-modal label{display:block;margin-top:6px;font-size:0.82rem;font-weight:600;color:#e2e8f0;}',
      '#kl-trial-modal .coupon-box{background:#060912;padding:12px 14px;margin-top:14px;border-radius:8px;border:2px solid #fbbf24;display:flex;align-items:center;justify-content:space-between;gap:10px;font-family:Consolas,monospace;font-size:1rem;font-weight:800;color:#6ee7b7;}',
      '#kl-trial-modal .coupon-box button{background:#fbbf24;color:#0c1220;border:none;padding:6px 12px;border-radius:6px;cursor:pointer;font-weight:800;}'
    ].join('');
    var style = document.createElement('style');
    style.id = 'kl-trial-style';
    style.type = 'text/css';
    style.appendChild(document.createTextNode(css));
    document.head.appendChild(style);
  }

  function formatTime(ms) {
    var total = Math.max(0, Math.floor(ms / 1000));
    var h = Math.floor(total / 3600);
    var m = Math.floor((total % 3600) / 60);
    var s = total % 60;
    return (h < 10 ? '0' : '') + h + 'h ' + (m < 10 ? '0' : '') + m + 'm ' + (s < 10 ? '0' : '') + s + 's';
  }

  function formatTitle(slug) {
    return String(slug || 'KestrelLock Tool').replace(/-/g, ' ').replace(/\b\w/g, function (l) { return l.toUpperCase(); });
  }

  function createTrialBar(slug, buyUrl) {
    var key = 'kl_trial_v1_' + slug;
    var expiry = 0;
    try {
      expiry = parseInt(localStorage.getItem(key), 10) || 0;
      if (!expiry) {
        expiry = Date.now() + TRIAL_MS;
        localStorage.setItem(key, String(expiry));
      }
    } catch (e) {
      expiry = Date.now() + TRIAL_MS;
    }

    if (expiry <= Date.now()) {
      openModal({ title: formatTitle(slug), price: '', buyUrl: buyUrl, trialUrl: '', locked: true });
      return;
    }

    var bar = document.createElement('div');
    bar.id = 'kl-trial-bar';
    var countdown = document.createElement('span');
    countdown.textContent = '24-Hour Free Trial Active: ' + formatTime(expiry - Date.now()) + ' remaining';
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = 'Own Forever (20% Off w/ Survey | 5% Off Skip)';
    btn.onclick = function () {
      openModal({ title: formatTitle(slug), price: '', buyUrl: buyUrl, trialUrl: '', locked: false });
    };
    bar.appendChild(countdown);
    bar.appendChild(btn);
    document.body.appendChild(bar);
    document.body.style.paddingTop = (bar.offsetHeight + 4) + 'px';

    var interval = setInterval(function () {
      var remaining = expiry - Date.now();
      if (remaining <= 0) {
        clearInterval(interval);
        if (bar.parentNode) bar.parentNode.removeChild(bar);
        document.body.style.paddingTop = '';
        openModal({ title: formatTitle(slug), price: '', buyUrl: buyUrl, trialUrl: '', locked: true });
      } else {
        countdown.textContent = '24-Hour Free Trial Active: ' + formatTime(remaining) + ' remaining';
      }
    }, 1000);
  }

  function openModal(opts) {
    opts = opts || {};
    injectStyle();
    var existing = document.getElementById('kl-trial-modal-backdrop');
    if (existing && existing.parentNode) existing.parentNode.removeChild(existing);

    var backdrop = document.createElement('div');
    backdrop.id = 'kl-trial-modal-backdrop';
    var modal = document.createElement('div');
    modal.id = 'kl-trial-modal';

    var header = document.createElement('h2');
    header.textContent = opts.locked
      ? ('Your 24-Hour Free Trial Has Ended' + (opts.title ? (' - ' + opts.title) : ''))
      : ((opts.title || 'KestrelLock 24-Hour Free Trial') + (opts.price ? (' (' + opts.price + ')') : ''));
    modal.appendChild(header);

    if (!opts.locked) {
      var closeBtn = document.createElement('button');
      closeBtn.type = 'button';
      closeBtn.className = 'close-btn';
      closeBtn.textContent = 'X';
      closeBtn.onclick = function () { if (backdrop.parentNode) backdrop.parentNode.removeChild(backdrop); };
      modal.appendChild(closeBtn);
    }

    var intro = document.createElement('p');
    intro.textContent = 'No freeware or subscriptions: every KestrelLock tool includes a 24-hour free trial, a perpetual one-time license, and a 14-day money-back guarantee. Save 20% with our quick 5-question survey, or 5% off instantly to bypass the survey.';
    modal.appendChild(intro);

    if (opts.trialUrl && !opts.locked) {
      var trialBtn = document.createElement('a');
      trialBtn.href = opts.trialUrl;
      trialBtn.className = 'cta-btn';
      trialBtn.textContent = opts.trialLabel || 'Start 24-Hour Free Trial';
      trialBtn.target = '_blank';
      trialBtn.rel = 'noopener';
      modal.appendChild(trialBtn);
    }

    // Choice Card A: 20% OFF Survey
    var cardA = document.createElement('div');
    cardA.className = 'choice-card gold';
    var aTitle = document.createElement('h3');
    aTitle.textContent = 'Option 1: Save 20% - Complete Quick 5-Question Survey';
    cardA.appendChild(aTitle);

    var form = document.createElement('form');
    var questions = [
      { label: '1. Primary OS', name: 'os', options: ['Windows 11', 'Windows 10', 'Windows 7/8', 'macOS', 'Linux'] },
      { label: '2. Main use case', name: 'use_case', options: ['Personal Privacy', 'Business / Freelance', 'Legal / Accounting / HR', 'PC Speed & Maintenance'] },
      { label: '3. How did you discover KestrelLock?', name: 'discover', options: ['Search Engine', 'Software Directory', 'Reddit / HN / Forum', 'Direct / Friend'] },
      { label: '4. Most important feature', name: 'feature', options: ['100% Offline / Zero Cloud', 'One-Time Payment (No Subscription)', 'Public SHA-256 Verification', 'Fast Portable Setup'] },
      { label: '5. Would you recommend KestrelLock?', name: 'recommend', options: ['Yes', 'Likely', 'Still Testing'] }
    ];
    questions.forEach(function (q) {
      var lbl = document.createElement('label');
      lbl.textContent = q.label;
      var sel = document.createElement('select');
      sel.name = q.name;
      q.options.forEach(function (opt) {
        var o = document.createElement('option');
        o.value = opt;
        o.textContent = opt;
        sel.appendChild(o);
      });
      lbl.appendChild(sel);
      form.appendChild(lbl);
    });

    var submitBtn = document.createElement('button');
    submitBtn.type = 'button';
    submitBtn.textContent = 'Submit Survey & Unlock 20% OFF';
    submitBtn.onclick = function () {
      var data = {};
      questions.forEach(function (q) {
        var sel = form.querySelector('select[name="' + q.name + '"]');
        data[q.name] = sel ? sel.value : '';
      });
      if (window.gtag) {
        window.gtag('event', 'trial_survey_completed', {
          product: opts.title || 'KestrelLock',
          os: data.os,
          use_case: data.use_case
        });
      }
      try { localStorage.setItem('kl_survey_done', '1'); } catch (e) {}
      revealCoupon(modal, COUPON_SURVEY, opts.buyUrl || DEFAULT_BUY_URL);
    };
    form.appendChild(submitBtn);
    cardA.appendChild(form);
    modal.appendChild(cardA);

    // Choice Card B: 5% OFF Bypass Survey
    var cardB = document.createElement('div');
    cardB.className = 'choice-card secondary';
    var bTitle = document.createElement('h3');
    bTitle.textContent = 'Option 2: Bypass Survey - Get 5% OFF Instantly';
    cardB.appendChild(bTitle);
    var skipBtn = document.createElement('button');
    skipBtn.type = 'button';
    skipBtn.textContent = 'Skip Survey & Unlock 5% OFF';
    skipBtn.onclick = function () {
      if (window.gtag) {
        window.gtag('event', 'trial_survey_skipped', { product: opts.title || 'KestrelLock' });
      }
      revealCoupon(modal, COUPON_SKIP, opts.buyUrl || DEFAULT_BUY_URL);
    };
    cardB.appendChild(skipBtn);
    modal.appendChild(cardB);

    backdrop.appendChild(modal);
    if (opts.locked) {
      backdrop.onclick = function (e) { e.stopPropagation(); };
    } else {
      backdrop.onclick = function (e) {
        if (e.target === backdrop && backdrop.parentNode) backdrop.parentNode.removeChild(backdrop);
      };
    }
    document.body.appendChild(backdrop);
  }

  function revealCoupon(modal, code, buyUrl) {
    var old = modal.querySelectorAll('.kl-coupon-wrap');
    for (var i = 0; i < old.length; i++) {
      if (old[i].parentNode) old[i].parentNode.removeChild(old[i]);
    }
    var wrap = document.createElement('div');
    wrap.className = 'kl-coupon-wrap';
    var pctLabel = (code === COUPON_SURVEY) ? '20% OFF' : '5% OFF';

    var box = document.createElement('div');
    box.className = 'coupon-box';
    var span = document.createElement('span');
    span.textContent = 'Coupon: ' + code + ' (' + pctLabel + ')';
    var copyBtn = document.createElement('button');
    copyBtn.type = 'button';
    copyBtn.textContent = 'Copy Code';
    copyBtn.onclick = function () {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(code).catch(function () {});
      } else {
        var temp = document.createElement('textarea');
        temp.value = code;
        document.body.appendChild(temp);
        temp.select();
        document.execCommand('copy');
        document.body.removeChild(temp);
      }
      copyBtn.textContent = 'Copied!';
      setTimeout(function () { copyBtn.textContent = 'Copy Code'; }, 1500);
    };
    box.appendChild(span);
    box.appendChild(copyBtn);
    wrap.appendChild(box);

    var checkoutLink = document.createElement('a');
    checkoutLink.href = buyUrl || DEFAULT_BUY_URL;
    checkoutLink.target = '_blank';
    checkoutLink.rel = 'noopener';
    checkoutLink.className = 'cta-btn';
    checkoutLink.textContent = 'Proceed to Payhip Checkout (Apply ' + code + ' for ' + pctLabel + ')';
    wrap.appendChild(checkoutLink);
    modal.appendChild(wrap);
    if (wrap.scrollIntoView) wrap.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  window.KestrelLockTrial = { openModal: openModal };

  function bootTrialGate() {
    injectStyle();
    var path = window.location.pathname || '';
    var slug = null;
    if (path.indexOf('/tools/') === 0) {
      var parts = path.split('/');
      if (parts.length > 2 && parts[2]) slug = parts[2];
    } else if (path.indexOf('/cleaner') === 0) {
      slug = 'cleaner';
    }
    if (slug) {
      var buyUrl = SLUG_BUY_MAP[slug] || DEFAULT_BUY_URL;
      createTrialBar(slug, buyUrl);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootTrialGate);
  } else {
    bootTrialGate();
  }
})();
