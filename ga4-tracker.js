/* Evergreen Micro-Tools — GA4 Click, Scroll & Active Stay-Time Tracker (Privacy-Safe) */
(function () {
  'use strict';
  var GA_ID = 'G-K65MWK50CP';
  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = window.gtag || gtag;

  if (!window.__evergreenGa4Init) {
    window.__evergreenGa4Init = true;
    gtag('js', new Date());
    gtag('config', GA_ID, {
      send_page_view: true,
      anonymize_ip: true
    });
  }

  var pagePath = window.location.pathname || '/';
  var activeMs = 0;
  var visibleSince = document.visibilityState === 'hidden' ? null : Date.now();
  var clickCount = 0;
  var maxScrollPct = 0;
  var firedDwell = {};
  var firedScroll = {};
  var summarySent = false;

  function getActiveSeconds() {
    var total = activeMs + (visibleSince ? (Date.now() - visibleSince) : 0);
    return Math.max(0, Math.round(total / 1000));
  }

  function cleanText(str) {
    return String(str || '').replace(/\s+/g, ' ').trim().slice(0, 80);
  }

  function extractPayhipId(href) {
    var m = String(href || '').match(/payhip\.com\/b\/([A-Za-z0-9]+)/i);
    return m ? m[1] : '';
  }

  function extractToolSlug(href) {
    var m = String(href || '').match(/\/tools\/([^\/?#]+)/i);
    if (m) return m[1];
    if (/\/cleaner(\/|$)/i.test(String(href || ''))) return 'cleaner';
    return '';
  }

  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'hidden') {
      if (visibleSince) {
        activeMs += (Date.now() - visibleSince);
        visibleSince = null;
      }
      sendStaySummary('visibility_hidden');
    } else {
      visibleSince = Date.now();
    }
  });

  window.addEventListener('pagehide', function () {
    if (visibleSince) {
      activeMs += (Date.now() - visibleSince);
      visibleSince = null;
    }
    sendStaySummary('pagehide');
  });

  function sendStaySummary(trigger) {
    if (summarySent && trigger === 'pagehide') return;
    var secs = getActiveSeconds();
    if (secs < 1 && clickCount === 0) return;
    if (trigger === 'pagehide') summarySent = true;
    gtag('event', 'page_stay_summary', {
      page_path: pagePath,
      active_seconds: secs,
      total_clicks: clickCount,
      max_scroll_percent: maxScrollPct,
      exit_trigger: trigger,
      transport_type: 'beacon'
    });
  }

  // Active stay-time milestones (15s, 30s, 60s, 120s, 300s)
  var milestones = [15, 30, 60, 120, 300];
  setInterval(function () {
    if (document.visibilityState === 'hidden') return;
    var secs = getActiveSeconds();
    for (var i = 0; i < milestones.length; i++) {
      var m = milestones[i];
      if (secs >= m && !firedDwell[m]) {
        firedDwell[m] = true;
        gtag('event', 'dwell_milestone', {
          page_path: pagePath,
          seconds_stayed: m,
          total_clicks: clickCount
        });
      }
    }
  }, 5000);

  // Scroll depth tracking (25%, 50%, 75%, 90%)
  var scrollTicking = false;
  window.addEventListener('scroll', function () {
    if (scrollTicking) return;
    scrollTicking = true;
    setTimeout(function () {
      scrollTicking = false;
      var docH = Math.max(document.documentElement.scrollHeight, document.body ? document.body.scrollHeight : 0) - window.innerHeight;
      if (docH <= 0) return;
      var pct = Math.min(100, Math.round((window.scrollY / docH) * 100));
      if (pct > maxScrollPct) maxScrollPct = pct;
      var marks = [25, 50, 75, 90];
      for (var i = 0; i < marks.length; i++) {
        var mk = marks[i];
        if (pct >= mk && !firedScroll[mk]) {
          firedScroll[mk] = true;
          gtag('event', 'scroll_depth_milestone', {
            page_path: pagePath,
            percent_scrolled: mk,
            active_seconds: getActiveSeconds()
          });
        }
      }
    }, 300);
  }, { passive: true });

  // Click tracking on links & buttons (zero user file/form input captured)
  document.addEventListener('click', function (ev) {
    var el = ev.target && ev.target.closest ? ev.target.closest('a, button, [role="button"]') : null;
    if (!el) return;
    clickCount++;
    var tag = (el.tagName || '').toLowerCase();
    var href = el.getAttribute('href') || '';
    var label = cleanText(el.getAttribute('aria-label') || el.innerText || el.title || el.id || tag);
    var payhipId = extractPayhipId(href);
    var toolSlug = extractToolSlug(href);
    var secs = getActiveSeconds();

    if (payhipId || /payhip\.com/i.test(href)) {
      gtag('event', 'payhip_buy_click', {
        page_path: pagePath,
        payhip_id: payhipId || 'store',
        button_text: label,
        link_url: href.slice(0, 160),
        active_seconds: secs,
        transport_type: 'beacon'
      });
    } else if (toolSlug) {
      gtag('event', 'free_tool_click', {
        page_path: pagePath,
        tool_slug: toolSlug,
        button_text: label,
        link_url: href.slice(0, 160),
        active_seconds: secs
      });
    } else {
      gtag('event', 'store_click', {
        page_path: pagePath,
        element_tag: tag,
        button_text: label,
        link_url: href.slice(0, 160),
        active_seconds: secs
      });
    }
  }, true);
})();