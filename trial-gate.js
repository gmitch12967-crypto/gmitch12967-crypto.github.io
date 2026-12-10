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
  var QUESTION_BANK = [{"id":"q1","group":"A","apps":["all"],"type":"select","label":"What is the #1 reason you have not bought yet?","options":["Price feels too high","Need more time to test on my files","Windows SmartScreen / unknown publisher warning","Missing a specific feature I need","Unsure if it works on my device/OS","Nothing - ready to buy with 20% off"],"placeholder":""},{"id":"q2","group":"A","apps":["all"],"type":"select","label":"What would give you 100% confidence to buy today?","options":["Signed installer (zero SmartScreen warning)","Short 60-second demo video showing it work","Verified customer reviews \u0026 ratings","Public SHA-256 \u0026 malware scan proof","Nothing - I already trust it"],"placeholder":""},{"id":"q3","group":"A","apps":["all"],"type":"select","label":"During your test, what slowed you down most?","options":["Downloading or extracting the ZIP","Finding where to click first","Unsure what a button safely does","Speed or performance on my device","Nothing - it was fast and clear"],"placeholder":""},{"id":"q4","group":"A","apps":["all"],"type":"select","label":"When do you need to use this tool?","options":["Right now (urgent task today)","This week","Monthly or for tax/work season","Just browsing for later"],"placeholder":""},{"id":"q5","group":"A","apps":["all"],"type":"select","label":"Which promise matters most before you buy?","options":["14-day no-questions-asked refund guarantee","Pay once, own forever (zero subscriptions)","100% offline with zero cloud uploads","Free minor updates for this version"],"placeholder":""},{"id":"q6","group":"B","apps":["all"],"type":"select","label":"How would you prefer to buy?","options":["Just this single tool (one-time license)","Care Pro + Threat Watchdog Security bundle","Category Pack (All PDF, Photo, or Finance)","All-Tools Bundle (one-time discount)","Multi-PC / Family or Office license"],"placeholder":""},{"id":"q7","group":"B","apps":["all"],"type":"select","label":"What one-time price feels fair for this tool?","options":["Under $10","$10 - $20","$20 - $35","$35 - $50","$50+ if it replaces a monthly subscription"],"placeholder":""},{"id":"q8","group":"B","apps":["all"],"type":"select","label":"Which second KestrelLock tool would you bundle at a discount?","options":["Care Pro (PC Speed \u0026 Cleaner)","Threat Watchdog / Privacy \u0026 Security","Offline PDF tools (Combine, Sign, Redact, Shrink)","Photo \u0026 Media utilities","Tax, Invoice \u0026 Bank CSV tools"],"placeholder":""},{"id":"q9","group":"B","apps":["all"],"type":"select","label":"How many devices would you install this on?","options":["1 personal device","2 - 3 home devices","4 - 5 family or small-office PCs","6+ business / team PCs"],"placeholder":""},{"id":"q10","group":"B","apps":["all"],"type":"select","label":"How much per month do you spend on tools this replaces?","options":["$0 (free or ad-filled tools)","$5 - $15 / month","$15 - $30 / month","$30+ / month"],"placeholder":""},{"id":"q11","group":"C","apps":["cleaner"],"type":"select","label":"Which PC cleaner or optimizer are you replacing?","options":["CCleaner","Avast / AVG / Norton TuneUp","Glary Utilities / IObit / BleachBit","Windows built-in Disk Cleanup only","None - first PC cleaner"],"placeholder":""},{"id":"q12","group":"C","apps":["pdf"],"type":"select","label":"Which PDF app or site are you trying to stop using?","options":["Adobe Acrobat Pro","iLovePDF / Smallpdf / online PDF sites","DocuSign / Foxit / Nitro PDF","Microsoft Word / Mac Preview workarounds","None - first offline PDF tool"],"placeholder":""},{"id":"q13","group":"C","apps":["security"],"type":"select","label":"Which security or privacy subscription are you dropping?","options":["Norton / McAfee / Bitdefender","1Password / LastPass / Bitwarden","DeleteMe / Incogni (data brokers)","Cloud vault / BitLocker / VeraCrypt","None - adding offline protection"],"placeholder":""},{"id":"q14","group":"C","apps":["finance","photo","general"],"type":"select","label":"What are you currently using for this job?","options":["Paid subscription app (QuickBooks, Canva, Photoshop, SaaS)","Free ad-filled web converter with file limits","Manual work in Excel, Google Sheets, or Word","Paid per-use service (CVS/Walgreens, online sites)","None - starting fresh"],"placeholder":""},{"id":"q15","group":"C","apps":["all"],"type":"select","label":"What frustrates you most about your current tool or site?","options":["Monthly or yearly subscription fees","Uploading private files to cloud servers","Pop-up upsells, bloatware, or PC slowdown","File size limits, watermarks, or paywalls","Too complicated to use"],"placeholder":""},{"id":"q16","group":"D","apps":["cleaner"],"type":"select","label":"Which Care Pro upgrade would make it an instant 10/10?","options":["Scheduled automatic weekly cleanup","Hardware temp, SSD \u0026 battery health monitor","Deeper startup \u0026 browser speed boost","Driver \u0026 outdated app alerts","Already has everything I need"],"placeholder":""},{"id":"q17","group":"D","apps":["pdf","photo","finance","general"],"type":"select","label":"Which single upgrade would save you the most time?","options":["Batch process whole folders at once","Simpler 1-click presets (fewer steps)","Direct Excel, Word, or QuickBooks export","Live Before \u0026 After preview","Already fast enough"],"placeholder":""},{"id":"q18","group":"D","apps":["all"],"type":"select","label":"Which extra platform would make you buy faster?","options":["Windows is all I need","macOS desktop app","Android phone or tablet app","iPhone / iPad app","Linux desktop app"],"placeholder":""},{"id":"q19","group":"D","apps":["pdf","photo","finance","security"],"type":"select","label":"How would you rather use KestrelLock tools?","options":["Separate simple, single-purpose apps","Combined mini-suites (e.g., All-in-One PDF app)","One KestrelLock Hub launcher with all tools inside","No preference"],"placeholder":""},{"id":"q20","group":"D","apps":["all"],"type":"text","label":"Specific feature, file format, or fix that would make you buy now? (Optional)","options":[],"placeholder":"e.g., HEIC batch folder, QuickBooks export, Mac version..."}];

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
      '#kl-trial-modal select,#kl-trial-modal input[type="text"]{width:100%;padding:7px 9px;margin-top:4px;margin-bottom:6px;background:#060912;color:#fff;border:1px solid #334155;border-radius:6px;font-size:0.86rem;box-sizing:border-box;}',
      '#kl-trial-modal label{display:block;margin-top:8px;font-size:0.82rem;font-weight:600;color:#e2e8f0;}',
      '#kl-trial-modal .kl-survey-err{color:#fca5a5;font-size:0.82rem;margin-top:8px;display:none;font-weight:600;}',
      '#kl-trial-modal .kl-reassure{margin-top:12px;padding:10px 12px;border-radius:8px;background:rgba(16,185,129,0.12);border:1px solid rgba(16,185,129,0.45);color:#a7f3d0;font-size:0.84rem;line-height:1.45;}',
      '#kl-trial-modal .kl-sub-link{display:block;margin-top:10px;color:#fbbf24;font-size:0.84rem;font-weight:700;text-decoration:underline;}',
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

  function getCurrentSlug() {
    var path = window.location.pathname || '';
    if (path.indexOf('/tools/') === 0) {
      var parts = path.split('/');
      if (parts.length > 2 && parts[2]) return parts[2];
    } else if (path.indexOf('/cleaner') === 0) {
      return 'cleaner';
    }
    return '';
  }

  function detectCategory(slug, title) {
    var txt = (String(slug || '') + ' ' + String(title || '')).toLowerCase();
    var map = [
      ['cleaner',  ['care pro', 'pc care', 'tune-up', 'optimizer', 'cleaner']],
      ['security', ['watchdog', 'security', 'locker', 'aes', 'password', 'vault', 'broker', 'travel', 'briefcase', 'scam', 'clipboard', 'estate', 'counsel', 'evidence', 'hash', 'manifest', 'forensic', 'scrubber', 'metadata']],
      ['pdf',      ['pdf', 'bates', 'redact', 'hipaa', 'pii', 'ocr', 'sign & date', 'form-filler', 'form filler']],
      ['photo',    ['photo', 'image', 'passport', 'visa', 'heic', 'webp', 'jpg', 'exif', 'watermark', 'id-card', 'id card', 'receipt-cleaner', 'receipt scan', 'media', 'duplicate', 'audio', 'video']],
      ['finance',  ['csv', 'bank', 'rent-roll', 'rent roll', 'invoice', 'quote', 'estimate', 'tax', 'schedule', 'mileage', 'timesheet', 'billable', 'reseller', 'profit', 'comp', 'equity', 'subscription']]
    ];
    // Disambiguate non-PC cleaners (email-list-cleaner, csv-cleaner, receipt-cleaner, photo-privacy-cleaner, transcript-cleaner)
    if (txt.indexOf('photo-privacy-cleaner') !== -1 || txt.indexOf('receipt-cleaner') !== -1) return 'photo';
    if (txt.indexOf('csv-cleaner') !== -1) return 'finance';
    if (txt.indexOf('email-list-cleaner') !== -1 || txt.indexOf('transcript') !== -1) return 'general';

    for (var i = 0; i < map.length; i++) {
      var cat = map[i][0];
      var keys = map[i][1];
      for (var j = 0; j < keys.length; j++) {
        if (txt.indexOf(keys[j]) !== -1) return cat;
      }
    }
    return 'general';
  }

  function pickRotatedQuestions(category) {
    var rot = 0;
    try {
      var saved = parseInt(localStorage.getItem('kl_survey_rot_v2'), 10);
      rot = isNaN(saved) ? Math.floor(Math.random() * 20) : saved;
      localStorage.setItem('kl_survey_rot_v2', String((rot + 1) % 1000));
    } catch (e) {
      rot = Math.floor(Math.random() * 20);
    }

    var groups = ['A', 'B', 'C', 'D'];
    var picks = [];
    for (var gi = 0; gi < groups.length; gi++) {
      var grp = groups[gi];
      var pool = [];
      var specific = [];
      var universal = [];
      for (var i = 0; i < QUESTION_BANK.length; i++) {
        var q = QUESTION_BANK[i];
        if (q.group === grp && q.type === 'select') {
          pool.push(q);
          if (q.apps.indexOf(category) !== -1) specific.push(q);
          else if (q.apps.indexOf('all') !== -1) universal.push(q);
        }
      }
      var eligible = specific.concat(universal);
      if (!eligible.length) eligible = pool;
      picks.push(eligible[(rot + gi * 2) % eligible.length]);
    }

    var q20 = null;
    for (var k = 0; k < QUESTION_BANK.length; k++) {
      if (QUESTION_BANK[k].type === 'text') { q20 = QUESTION_BANK[k]; break; }
    }
    if (q20) picks.push(q20);
    return picks;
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
      openModal({ title: formatTitle(slug), slug: slug, price: '', buyUrl: buyUrl, trialUrl: '', locked: true });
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
      openModal({ title: formatTitle(slug), slug: slug, price: '', buyUrl: buyUrl, trialUrl: '', locked: false });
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
        openModal({ title: formatTitle(slug), slug: slug, price: '', buyUrl: buyUrl, trialUrl: '', locked: true });
      } else {
        countdown.textContent = '24-Hour Free Trial Active: ' + formatTime(remaining) + ' remaining';
      }
    }, 1000);
  }

  function buildSurveyCard(modal, opts, productTitle, cat) {
    var picked = pickRotatedQuestions(cat);
    var cardA = document.createElement('div');
    cardA.className = 'choice-card gold';
    var aTitle = document.createElement('h3');
    aTitle.textContent = 'Option 1: Save 20% - Quick 4-Click Product Survey';
    cardA.appendChild(aTitle);

    var form = document.createElement('form');
    var selects = [];
    for (var i = 0; i < 4 && i < picked.length; i++) {
      var q = picked[i];
      var lbl = document.createElement('label');
      lbl.textContent = (i + 1) + '. ' + q.label;
      var sel = document.createElement('select');
      sel.name = q.id;
      var defOpt = document.createElement('option');
      defOpt.value = '';
      defOpt.textContent = '-- Choose one --';
      sel.appendChild(defOpt);
      for (var oi = 0; oi < q.options.length; oi++) {
        var o = document.createElement('option');
        o.value = q.options[oi];
        o.textContent = q.options[oi];
        sel.appendChild(o);
      }
      lbl.appendChild(sel);
      form.appendChild(lbl);
      selects.push({ q: q, el: sel });
    }

    var q5 = picked[4] || { id: 'q20', label: 'Specific feature, file format, or fix that would make you buy now? (Optional)', placeholder: '' };
    var lbl5 = document.createElement('label');
    lbl5.textContent = '5. ' + q5.label;
    var input5 = document.createElement('input');
    input5.type = 'text';
    input5.name = 'q20';
    input5.maxLength = 140;
    input5.placeholder = q5.placeholder || '';
    lbl5.appendChild(input5);
    form.appendChild(lbl5);

    var errDiv = document.createElement('div');
    errDiv.className = 'kl-survey-err';
    errDiv.id = 'kl-survey-err';
    form.appendChild(errDiv);

    var submitBtn = document.createElement('button');
    submitBtn.type = 'button';
    submitBtn.textContent = 'Submit Survey & Unlock 20% OFF';
    submitBtn.onclick = function () {
      errDiv.style.display = 'none';
      var firstMissing = null;
      var answers = {};
      for (var si = 0; si < selects.length; si++) {
        var el = selects[si].el;
        el.style.borderColor = '#334155';
        if (!el.value) {
          el.style.borderColor = '#f87171';
          if (!firstMissing) firstMissing = el;
        } else {
          answers[selects[si].q.id] = el.value;
        }
      }
      if (firstMissing) {
        errDiv.textContent = 'Please answer questions 1-4 (takes 10 seconds), or use Option 2 below for 5% off.';
        errDiv.style.display = 'block';
        firstMissing.focus();
        return;
      }

      var noteRaw = (input5.value || '').replace(/\s+/g, ' ').trim().slice(0, 140);
      var gaPayload = {
        product: productTitle,
        category: cat,
        q_a_id: picked[0].id,
        a_ans: answers[picked[0].id] || '',
        q_b_id: picked[1].id,
        b_ans: answers[picked[1].id] || '',
        q_c_id: picked[2].id,
        c_ans: answers[picked[2].id] || '',
        q_d_id: picked[3].id,
        d_ans: answers[picked[3].id] || '',
        note_1: noteRaw.slice(0, 95),
        note_2: noteRaw.slice(95, 190),
        has_note: noteRaw ? 'yes' : 'no'
      };
      if (typeof window.gtag === 'function') {
        window.gtag('event', 'trial_survey_completed', gaPayload);
      }
      var localRecord = {
        product: productTitle,
        category: cat,
        a_id: gaPayload.q_a_id, a_ans: gaPayload.a_ans,
        b_id: gaPayload.q_b_id, b_ans: gaPayload.b_ans,
        c_id: gaPayload.q_c_id, c_ans: gaPayload.c_ans,
        d_id: gaPayload.q_d_id, d_ans: gaPayload.d_ans,
        note: noteRaw
      };
      try {
        localStorage.setItem('kl_survey_last', JSON.stringify(localRecord));
        localStorage.setItem('kl_survey_done', '1');
      } catch (e) {}
      revealCoupon(modal, COUPON_SURVEY, opts.buyUrl || DEFAULT_BUY_URL, localRecord, productTitle);
    };
    form.appendChild(submitBtn);
    cardA.appendChild(form);
    return cardA;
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

    var productTitle = opts.title || 'KestrelLock';
    var slug = opts.slug || getCurrentSlug();
    var cat = detectCategory(slug, productTitle);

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
    intro.textContent = 'No freeware or subscriptions: every KestrelLock tool includes a 24-hour free trial, a perpetual one-time license, and a 14-day money-back guarantee. Save 20% with 4 quick product questions, or 5% off instantly to bypass the survey.';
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

    modal.appendChild(buildSurveyCard(modal, opts, productTitle, cat));

    var cardB = document.createElement('div');
    cardB.className = 'choice-card secondary';
    var bTitle = document.createElement('h3');
    bTitle.textContent = 'Option 2: Bypass Survey - Get 5% OFF Instantly';
    cardB.appendChild(bTitle);
    var skipBtn = document.createElement('button');
    skipBtn.type = 'button';
    skipBtn.textContent = 'Skip Survey & Unlock 5% OFF';
    skipBtn.onclick = function () {
      if (typeof window.gtag === 'function') {
        window.gtag('event', 'trial_survey_skipped', { product: productTitle, category: cat });
      }
      revealCoupon(modal, COUPON_SKIP, opts.buyUrl || DEFAULT_BUY_URL, null, productTitle);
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

  function revealCoupon(modal, code, buyUrl, surveyData, productTitle) {
    var old = modal.querySelectorAll('.kl-coupon-wrap');
    for (var i = 0; i < old.length; i++) {
      if (old[i].parentNode) old[i].parentNode.removeChild(old[i]);
    }
    var wrap = document.createElement('div');
    wrap.className = 'kl-coupon-wrap';
    var pctLabel = (code === COUPON_SURVEY) ? '20% OFF' : '5% OFF';
    var finalBuyUrl = buyUrl || DEFAULT_BUY_URL;

    var box = document.createElement('div');
    box.className = 'coupon-box';
    var span = document.createElement('span');
    span.textContent = 'Coupon: ' + code + ' (' + pctLabel + ')';
    var copyBtn = document.createElement('button');
    copyBtn.type = 'button';
    copyBtn.textContent = 'Copy Code & Go to Checkout';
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
      copyBtn.textContent = 'Copied! Opening checkout...';
      setTimeout(function () {
        var w = null;
        try { w = window.open(finalBuyUrl, '_blank', 'noopener'); } catch (e2) {}
        if (!w) { window.location.href = finalBuyUrl; }
        copyBtn.textContent = 'Copy Code & Go to Checkout';
      }, 700);
    };
    box.appendChild(span);
    box.appendChild(copyBtn);
    wrap.appendChild(box);

    if (surveyData && surveyData.a_ans) {
      var ans = surveyData.a_ans.toLowerCase();
      var tipText = '';
      if (/smartscreen|signed|sha-256|publisher/.test(ans)) {
        tipText = 'Good to know: Windows shows SmartScreen on new indie offline apps. Every KestrelLock download includes public SHA-256 verification on kestrellock.com/verify.html and runs 100% offline.';
      } else if (/price/.test(ans)) {
        tipText = 'With SURVEY20 applied at checkout, you save 20% immediately - one-time perpetual license, $0 recurring subscriptions.';
      } else if (/more time|test|refund|guarantee/.test(ans)) {
        tipText = 'Zero risk: every license is backed by our 14-day no-questions-asked money-back guarantee.';
      } else if (/missing a specific feature/.test(ans)) {
        tipText = 'Thank you - buyer feature requests go straight to the top of our update roadmap, and minor updates for your version are included.';
      } else if (/device|os/.test(ans)) {
        tipText = 'Unsure about compatibility? Check the system specs on the product page or email support@kestrellock.com anytime.';
      }
      if (tipText) {
        var tip = document.createElement('div');
        tip.className = 'kl-reassure';
        tip.textContent = tipText;
        wrap.appendChild(tip);
      }
    }

    var checkoutLink = document.createElement('a');
    checkoutLink.href = finalBuyUrl;
    checkoutLink.target = '_blank';
    checkoutLink.rel = 'noopener';
    checkoutLink.className = 'cta-btn';
    checkoutLink.textContent = 'Go to Payhip Checkout (paste ' + code + ' in the discount box for ' + pctLabel + ')';
    wrap.appendChild(checkoutLink);

    if (surveyData && surveyData.b_ans && /bundle|pack|multi-pc|office/i.test(surveyData.b_ans) && finalBuyUrl !== DEFAULT_BUY_URL) {
      var bundleLink = document.createElement('a');
      bundleLink.href = DEFAULT_BUY_URL;
      bundleLink.target = '_blank';
      bundleLink.rel = 'noopener';
      bundleLink.className = 'kl-sub-link';
      bundleLink.textContent = 'Browse All KestrelLock Bundles & Multi-Tool Packs ->';
      wrap.appendChild(bundleLink);
    }

    if (surveyData && surveyData.note) {
      var mailLink = document.createElement('a');
      var subj = encodeURIComponent('KestrelLock Product Request: ' + (productTitle || 'Storefront'));
      var bodyLines = [
        'Product: ' + (productTitle || 'KestrelLock'),
        'Request / Note: ' + surveyData.note,
        'Q-A (' + surveyData.a_id + '): ' + surveyData.a_ans,
        'Q-B (' + surveyData.b_id + '): ' + surveyData.b_ans,
        'Q-C (' + surveyData.c_id + '): ' + surveyData.c_ans,
        'Q-D (' + surveyData.d_id + '): ' + surveyData.d_ans
      ].join('\n');
      mailLink.href = 'mailto:support@kestrellock.com?subject=' + subj + '&body=' + encodeURIComponent(bodyLines);
      mailLink.className = 'kl-sub-link';
      mailLink.textContent = 'Email your request directly to the Founder for a personal reply ->';
      wrap.appendChild(mailLink);
    }

    modal.appendChild(wrap);
    if (wrap.scrollIntoView) wrap.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  window.KestrelLockTrial = { openModal: openModal };

  function bootTrialGate() {
    injectStyle();
    var slug = getCurrentSlug();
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