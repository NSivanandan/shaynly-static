/* Shaynly Editorial Atelier — Interactive Reading, TOC, Checklist & Utility Runtime */
(function () {
  'use strict';

  /* 1. Mobile Navigation Drawer (Matches Homepage) */
  var toggle = document.getElementById('menu-toggle');
  var nav = document.getElementById('primary-nav');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var expanded = nav.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', String(expanded));
    });
    nav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        nav.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* 2. Reading Progress Bar (Compositor-Only scaleX) */
  var progressBar = document.getElementById('reading-progress');
  if (progressBar) {
    var ticking = false;
    var updateProgress = function () {
      var scrollTop = window.scrollY || document.documentElement.scrollTop;
      var docHeight = document.documentElement.scrollHeight - window.innerHeight;
      var ratio = docHeight > 0 ? Math.min(1, Math.max(0, scrollTop / docHeight)) : 0;
      progressBar.style.transform = 'scaleX(' + ratio.toFixed(4) + ')';
      ticking = false;
    };
    window.addEventListener('scroll', function () {
      if (!ticking) {
        window.requestAnimationFrame(updateProgress);
        ticking = true;
      }
    }, { passive: true });
    updateProgress();
  }

  /* 3. Auto-Populate & Scroll-Spy Table of Contents */
  var tocList = document.getElementById('article-toc');
  var prose = document.querySelector('.prose-body');
  if (tocList && prose) {
    var headings = prose.querySelectorAll('h2[id]');
    if (headings.length > 0 && tocList.children.length === 0) {
      headings.forEach(function (h) {
        var li = document.createElement('li');
        var a = document.createElement('a');
        a.href = '#' + h.id;
        a.textContent = h.textContent.replace(/^\d{2}\s+/, '').trim();
        li.appendChild(a);
        tocList.appendChild(li);
      });
    }
    var tocLinks = Array.prototype.slice.call(tocList.querySelectorAll('a'));
    if (tocLinks.length > 0 && 'IntersectionObserver' in window) {
      var linkMap = {};
      tocLinks.forEach(function (a) {
        var id = (a.getAttribute('href') || '').replace(/^#/, '');
        if (id) linkMap[id] = a;
      });
      var observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            tocLinks.forEach(function (a) { a.classList.remove('is-active'); });
            var active = linkMap[entry.target.id];
            if (active) active.classList.add('is-active');
          }
        });
      }, { rootMargin: '-88px 0px -68% 0px', threshold: 0 });
      headings.forEach(function (h) { observer.observe(h); });
      if (tocLinks[0]) tocLinks[0].classList.add('is-active');
    }
  }

  /* 4. Interactive SEO Checklist Studio (localStorage + Filters + Reset) */
  document.querySelectorAll('[data-checklist-studio]').forEach(function (studio) {
    var storageKey = 'shaynly_checklist_' + (studio.getAttribute('data-checklist-studio') || 'default');
    var checkboxes = Array.prototype.slice.call(studio.querySelectorAll('.check-input'));
    var fillEl = studio.querySelector('.checklist-fill');
    var statEl = studio.querySelector('.checklist-dash-stat');
    var filterTabs = Array.prototype.slice.call(studio.querySelectorAll('.filter-tab'));
    var resetBtn = studio.querySelector('.reset-btn');
    var currentFilter = 'all';

    var saved = {};
    try {
      saved = JSON.parse(localStorage.getItem(storageKey) || '{}') || {};
    } catch (e) { saved = {}; }

    checkboxes.forEach(function (cb) {
      if (saved[cb.id]) cb.checked = true;
    });

    function syncUI() {
      var total = checkboxes.length;
      var done = 0;
      var state = {};
      checkboxes.forEach(function (cb) {
        var row = cb.closest('.check-row');
        if (cb.checked) {
          done++;
          state[cb.id] = true;
          if (row) row.classList.add('is-done');
        } else if (row) {
          row.classList.remove('is-done');
        }
      });

      var pct = total > 0 ? Math.round((done / total) * 100) : 0;
      if (fillEl) fillEl.style.width = pct + '%';
      if (statEl) statEl.textContent = done + ' of ' + total + ' complete (' + pct + '%)';

      studio.querySelectorAll('.checklist-section').forEach(function (sec) {
        var secCbs = sec.querySelectorAll('.check-input');
        var secDone = 0;
        secCbs.forEach(function (c) { if (c.checked) secDone++; });
        var counter = sec.querySelector('.checklist-sec-count');
        if (counter) counter.textContent = secDone + ' / ' + secCbs.length;
      });

      applyFilter(currentFilter);
      try { localStorage.setItem(storageKey, JSON.stringify(state)); } catch (e) {}
    }

    function applyFilter(filter) {
      currentFilter = filter;
      studio.querySelectorAll('.check-row').forEach(function (row) {
        var cb = row.querySelector('.check-input');
        var prio = (row.getAttribute('data-priority') || 'medium').toLowerCase();
        var show = true;
        if (filter === 'high') show = prio === 'high';
        else if (filter === 'medium') show = prio === 'medium';
        else if (filter === 'todo') show = cb ? !cb.checked : true;
        row.classList.toggle('is-hidden', !show);
      });
    }

    checkboxes.forEach(function (cb) {
      cb.addEventListener('change', syncUI);
    });

    filterTabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        filterTabs.forEach(function (t) { t.classList.remove('is-active'); });
        tab.classList.add('is-active');
        applyFilter(tab.getAttribute('data-filter') || 'all');
      });
    });

    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        checkboxes.forEach(function (cb) { cb.checked = false; });
        syncUI();
      });
    }

    syncUI();
  });

  /* 5. Built-in Instant UTM Campaign Builder (if present) */
  var utmUrl = document.getElementById('w_u');
  var utmSrc = document.getElementById('w_s');
  var utmMed = document.getElementById('w_m');
  var utmOut = document.getElementById('w_o');
  var utmCopyBtn = document.getElementById('w_copy');
  if (utmUrl && utmSrc && utmMed && utmOut) {
    var buildUtm = function () {
      var u = (utmUrl.value || '').trim();
      var s = (utmSrc.value || '').trim();
      var m = (utmMed.value || '').trim();
      if (!u) { utmOut.textContent = 'Enter a destination URL above'; return; }
      var sep = u.indexOf('?') > -1 ? '&' : '?';
      utmOut.textContent = u + sep + 'utm_source=' + encodeURIComponent(s) + '&utm_medium=' + encodeURIComponent(m);
    };
    [utmUrl, utmSrc, utmMed].forEach(function (el) { el.addEventListener('input', buildUtm); });
    if (utmCopyBtn) {
      utmCopyBtn.addEventListener('click', function () {
        if (navigator.clipboard && utmOut.textContent) {
          navigator.clipboard.writeText(utmOut.textContent).then(function () {
            var prev = utmCopyBtn.textContent;
            utmCopyBtn.textContent = 'Copied';
            setTimeout(function () { utmCopyBtn.textContent = prev; }, 1600);
          });
        }
      });
    }
    buildUtm();
  }

  /* 6. Reusable Template Tab Switcher (.template-tabs + .template-pane) */
  document.querySelectorAll('[data-tab-group]').forEach(function (group) {
    var tabs = Array.prototype.slice.call(group.querySelectorAll('.template-tab'));
    var panes = Array.prototype.slice.call(group.querySelectorAll('.template-pane'));
    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        var target = tab.getAttribute('data-tab-target');
        tabs.forEach(function (t) {
          var active = t === tab;
          t.classList.toggle('is-active', active);
          t.setAttribute('aria-selected', String(active));
        });
        panes.forEach(function (pane) {
          pane.classList.toggle('is-active', pane.getAttribute('data-tab-pane') === target);
        });
      });
    });
  });

  /* 7. One-Click Copy for ATS Resumes & Templates ([data-copy-target]) */
  document.querySelectorAll('[data-copy-target]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var id = btn.getAttribute('data-copy-target');
      var el = id ? document.getElementById(id) : null;
      if (!el) return;
      var text = (el.innerText || el.textContent || '').trim();
      var done = function () {
        var prev = btn.textContent;
        btn.textContent = 'Copied to Clipboard';
        setTimeout(function () { btn.textContent = prev; }, 1700);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done).catch(done);
      } else {
        var ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand('copy'); } catch (e) {}
        document.body.removeChild(ta);
        done();
      }
    });
  });
})();
