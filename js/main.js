/* ============================================================
   JARVIS — animations (GSAP + ScrollTrigger) + live API data
   - word-by-word hero headline
   - hero + scroll reveals
   - animated counters + growing bar chart
   - floating dashboard, phone parallax, logo marquee content
   - activity numbers come from the JARVIS API (backend/)
     when it is reachable; otherwise the built-in demo
     numbers are used, so the GitHub Pages version just works.
   ============================================================ */

/* ---------- API base URL (single place to configure) ----------
   Local dev  -> http://localhost:4000   (dotnet run / npm run api)
   GitHub Pages -> the Render-hosted API.
   >>> AFTER DEPLOYING ON RENDER, CHANGE THE NEXT LINE to the real
   >>> service URL shown in the Render dashboard, e.g.
   >>> 'https://jarvis-api-xxxx.onrender.com' (no trailing slash).
   If the API is unreachable every caller falls back to demo data. */
var JARVIS_API_BASE = (function () {
  var host = window.location.hostname;
  if (host === 'localhost' || host === '127.0.0.1' || host === '') {
    return 'http://localhost:4000';
  }
  if (host === 'elsaeed2005.github.io') {
    return 'https://mohamedjarvisapi.somee.com'; /* <-- CHANGE THIS after Render deploy */
  }
  return '';
})();

(function () {
  'use strict';

  var prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- dashboard data (demo defaults = API seed values) ---------- */
  var dashboard = {
    counters: [12847, 316, 98],          // tasks completed, hours saved, % handled solo
    changes: ['+24%', '+18%', '+6%'],
    heights: [34, 42, 38, 55, 48, 63, 58, 72, 66, 84, 78, 96]
  };

  /**
   * Try to load live numbers from the backend (local or Render).
   * Short timeout: animations init right after this settles, and the
   * demo numbers are used if the API is asleep/unreachable.
   * Demo auto-login is for this portfolio demo only.
   */
  function fetchLiveData() {
    if (!JARVIS_API_BASE || typeof fetch === 'undefined') return Promise.resolve();

    var API = JARVIS_API_BASE;
    var controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    var timer = controller ? setTimeout(function () { controller.abort(); }, 2500) : null;
    var opts = controller ? { signal: controller.signal } : {};

    function json(res) {
      if (!res.ok) throw new Error('API ' + res.status);
      return res.json();
    }

    return fetch(API + '/api/auth/login', Object.assign({}, opts, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'demo@jarvis.ai', password: 'demo1234' })
    }))
      .then(json)
      .then(function (login) {
        var headers = { Authorization: 'Bearer ' + login.token };
        return Promise.all([
          fetch(API + '/api/metrics/overview', Object.assign({}, opts, { headers: headers })).then(json),
          fetch(API + '/api/metrics/growth', Object.assign({}, opts, { headers: headers })).then(json)
        ]);
      })
      .then(function (results) {
        var o = results[0].overview;
        dashboard.counters = [o.revenue.display, o.activeUsers.value, o.retention.value];
        dashboard.changes = [
          '+' + o.revenue.changePercent + '%',
          '+' + o.activeUsers.changePercent + '%',
          '+' + o.retention.changePercent + '%'
        ];
        dashboard.heights = results[1].weeks.map(function (w) { return w.heightPercent; });
        var live = document.querySelector('.dash-live');
        if (live) live.lastChild.textContent = ' Live · API';
      })
      .catch(function () {
        /* Backend not running — keep demo numbers, animations unaffected. */
      })
      .then(function () { if (timer) clearTimeout(timer); });
  }


  /* ---------- typed chat conversation (hero orb card) ---------- */
  function setupChat() {
    var log = document.getElementById('chat-log');
    if (!log) return;
    var script = [
      { who: 'user', text: 'Jarvis, brief me and move my 3 PM — I\'m stuck in traffic.' },
      { who: 'jarvis', text: 'Done. Client call moved to 4:30 and Sara notified on WhatsApp. Your brief: revenue up 12%, two approvals waiting, dentist Thursday 6:30 PM.' },
      { who: 'user', text: 'وذكّرني أكلم ماما الساعة ٨' },
      { who: 'jarvis', text: 'حاضر — reminder set for 8:00 PM. I also drafted the follow-up email; it\'s waiting for your approval.' }
    ];
    function bubble(who) {
      var el = document.createElement('div');
      el.className = 'bubble ' + who;
      log.appendChild(el);
      return el;
    }
    if (prefersReduced) {
      script.forEach(function (line) { bubble(line.who).textContent = line.text; });
      return;
    }
    var lineIndex = 0;
    function typeLine() {
      if (lineIndex >= script.length) {
        setTimeout(function () { log.innerHTML = ''; lineIndex = 0; typeLine(); }, 5200);
        return;
      }
      var line = script[lineIndex++];
      var el = bubble(line.who);
      var caret = document.createElement('span');
      caret.className = 'caret';
      var i = 0;
      var speed = line.who === 'user' ? 34 : 16;
      (function tick() {
        el.textContent = line.text.slice(0, i);
        el.appendChild(caret);
        if (i++ <= line.text.length) {
          setTimeout(tick, speed);
        } else {
          caret.remove();
          setTimeout(typeLine, 750);
        }
      })();
    }
    typeLine();
  }

  /* ---------- FAQ accordion ---------- */
  function setupFaq() {
    document.querySelectorAll('.faq-item').forEach(function (item) {
      var btn = item.querySelector('.faq-q');
      var panel = item.querySelector('.faq-a');
      if (!btn || !panel) return;
      btn.addEventListener('click', function () {
        var isOpen = item.classList.contains('open');
        document.querySelectorAll('.faq-item.open').forEach(function (other) {
          other.classList.remove('open');
          other.querySelector('.faq-a').style.maxHeight = '0px';
          other.querySelector('.faq-q').setAttribute('aria-expanded', 'false');
        });
        if (!isOpen) {
          item.classList.add('open');
          panel.style.maxHeight = panel.scrollHeight + 'px';
          btn.setAttribute('aria-expanded', 'true');
        }
      });
    });
  }

  /* ---------- research bars animate on scroll ---------- */
  function setupResearchBars() {
    var wrap = document.querySelector('.research-bars');
    if (!wrap) return;
    if (prefersReduced || typeof IntersectionObserver === 'undefined') {
      wrap.classList.add('in-view');
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          wrap.classList.add('in-view');
          io.disconnect();
        }
      });
    }, { threshold: 0.35 });
    io.observe(wrap);
  }

  /* ---------- book-a-demo form -> .NET API, graceful fallback ---------- */
  function setupDemoForm() {
    var form = document.getElementById('demo-form');
    var status = document.getElementById('form-status');
    if (!form || !status) return;

    function setStatus(kind, html) {
      status.className = 'form-status ' + kind;
      status.innerHTML = html;
    }

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var data = {
        name: form.name.value.trim(),
        email: form.email.value.trim(),
        company: form.company.value.trim(),
        monthlyOrders: form.monthlyOrders.value,
        message: form.message.value.trim()
      };
      var valid = true;
      [['name', data.name.length >= 2],
       ['email', /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)],
       ['company', data.company.length >= 1]].forEach(function (pair) {
        form[pair[0]].classList.toggle('invalid', !pair[1]);
        if (!pair[1]) valid = false;
      });
      if (!valid) {
        setStatus('error', 'Please add your name, a valid work email and your company — then we can book you in.');
        return;
      }

      var button = form.querySelector('.demo-submit');
      button.disabled = true;
      button.textContent = 'Sending…';
      setStatus('', '');

      var endpoint = JARVIS_API_BASE + '/api/demo-requests';
      var controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
      /* 60s: Render free tier cold-starts after idle and can take ~50s. */
      var timer = controller ? setTimeout(function () { controller.abort(); }, 60000) : null;

      fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
        signal: controller ? controller.signal : undefined
      }).then(function (res) {
        return res.json().catch(function () { return {}; }).then(function (body) {
          if (!res.ok) throw new Error(body.error || ('API ' + res.status));
          return body;
        });
      }).then(function (body) {
        var ref = body.demoRequest && body.demoRequest.id
          ? ' Your reference is <strong>' + body.demoRequest.id + '</strong>.'
          : '';
        setStatus('success', '✅ Request received — we reply within one business day.' + ref);
        form.reset();
      }).catch(function () {
        var subject = encodeURIComponent('JARVIS demo request — ' + data.company);
        var bodyText = encodeURIComponent(
          'Name: ' + data.name + '\nEmail: ' + data.email +
          '\nCompany: ' + data.company + '\nTeam size: ' + data.monthlyOrders +
          '\n\n' + data.message);
        setStatus('error',
          'The live booking API is offline on this public demo, so nothing was lost: ' +
          '<a href="mailto:hello@jarvis.ai?subject=' + subject + '&body=' + bodyText + '">send your request by email instead</a> ' +
          'and we will reply within one business day.');
      }).then(function () {
        if (timer) clearTimeout(timer);
        button.disabled = false;
        button.textContent = 'Request demo';
      });
    });
  }


  /* ---------- magnetic buttons + card spotlight (Blink-style) ---------- */
  function setupMicroInteractions() {
    var finePointer = window.matchMedia('(pointer: fine)').matches;
    if (!finePointer || prefersReduced) return;

    document.querySelectorAll('.btn').forEach(function (btn) {
      btn.addEventListener('mousemove', function (e) {
        var r = btn.getBoundingClientRect();
        var x = e.clientX - r.left - r.width / 2;
        var y = e.clientY - r.top - r.height / 2;
        btn.style.transform = 'translate(' + x * 0.14 + 'px,' + y * 0.2 + 'px) scale(1.03)';
      });
      btn.addEventListener('mouseleave', function () {
        btn.style.transform = '';
      });
    });

    document.querySelectorAll('.card, .testi, .step, .plan').forEach(function (card) {
      card.addEventListener('mousemove', function (e) {
        var r = card.getBoundingClientRect();
        card.style.setProperty('--mx', ((e.clientX - r.left) / r.width * 100) + '%');
        card.style.setProperty('--my', ((e.clientY - r.top) / r.height * 100) + '%');
      });
    });
  }

  /* ---------- usage panel: ring + bars (IO fallback, GSAP enhances) ---------- */
  function setupUsagePanel() {
    var panel = document.querySelector('.usage-panel');
    if (!panel) return;
    function fill() {
      panel.classList.add('in-view');
      var ring = document.getElementById('usage-ring-value');
      var label = document.getElementById('usage-percent');
      var target = 72; // % of monthly capacity
      if (typeof gsap !== 'undefined' && !prefersReduced) {
        var state = { v: 0 };
        gsap.to(state, {
          v: target, duration: 1.6, ease: 'power3.out',
          onUpdate: function () {
            if (label) label.textContent = Math.round(state.v);
            if (ring) ring.style.strokeDashoffset = 326.7 * (1 - state.v / 100);
          }
        });
      } else {
        if (label) label.textContent = target;
        if (ring) ring.style.strokeDashoffset = 326.7 * (1 - target / 100);
      }
    }
    if (prefersReduced || typeof IntersectionObserver === 'undefined') { fill(); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { fill(); io.disconnect(); }
      });
    }, { threshold: 0.35 });
    io.observe(panel);
  }

  setupChat();
  setupMicroInteractions();
  setupUsagePanel();
  setupFaq();
  setupResearchBars();
  setupDemoForm();

  fetchLiveData().then(init);

  function init() {
    /* ---------- apply dashboard data to the DOM ---------- */
    document.querySelectorAll('.count').forEach(function (el, i) {
      if (dashboard.counters[i] !== undefined) el.dataset.to = dashboard.counters[i];
    });
    document.querySelectorAll('.stat em').forEach(function (el, i) {
      if (dashboard.changes[i]) el.textContent = dashboard.changes[i];
    });
    var heights = dashboard.heights;

    /* ---------- marquee content (built here so HTML stays clean) ---------- */
    var brands = ['GOOGLE CALENDAR', 'GMAIL', 'WHATSAPP', 'SLACK', 'NOTION', 'TODOIST', 'SPOTIFY', 'PHILIPS HUE'];
    var track = document.getElementById('marquee-track');
    if (track) {
      track.innerHTML = brands.concat(brands).map(function (name) {
        return '<span>' + name + '</span><span class="sep">✦</span>';
      }).join('');
    }

    /* ---------- bar chart skeleton ---------- */
    var barsWrap = document.getElementById('bars');
    if (barsWrap) {
      heights.forEach(function () {
        var bar = document.createElement('div');
        bar.className = 'bar';
        barsWrap.appendChild(bar);
      });
    }

    /* ---------- fallback: no GSAP or reduced motion ---------- */
    if (typeof gsap === 'undefined' || prefersReduced) {
      document.querySelectorAll('.reveal').forEach(function (el) {
        el.style.opacity = '1';
        el.style.transform = 'none';
      });
      document.querySelectorAll('.count').forEach(function (el) {
        el.textContent = Number(el.dataset.to).toLocaleString('en-US');
      });
      document.querySelectorAll('.bar').forEach(function (bar, i) {
        bar.style.height = heights[i] + '%';
      });
      return;
    }

    gsap.registerPlugin(ScrollTrigger);

    /* ---------- word-by-word hero headline ---------- */
    var headline = document.getElementById('headline');
    if (headline) {
      var words = headline.textContent.trim().split(/\s+/);
      headline.innerHTML = words.map(function (word, i) {
        var grad = i >= words.length - 3 ? ' class="grad"' : '';
        return '<span class="word"><span' + grad + '>' + word + '</span></span>';
      }).join(' ');
      gsap.fromTo('.word > span',
        { yPercent: 110, y: 0 },
        {
          yPercent: 0,
          y: 0,
          duration: 1,
          stagger: 0.09,
          ease: 'power4.out',
          delay: 0.15
        });
    }

    /* ---------- hero reveals (on load) ---------- */
    gsap.utils.toArray('.hero .reveal').forEach(function (el, i) {
      gsap.to(el, {
        opacity: 1,
        y: 0,
        duration: 0.9,
        delay: 0.35 + i * 0.14,
        ease: 'power3.out'
      });
    });

    /* ---------- scroll reveals (everything below the hero) ---------- */
    gsap.utils.toArray('section:not(.hero) .reveal').forEach(function (el, i) {
      var isCard = el.classList.contains('card') || el.classList.contains('testi') ||
                   el.classList.contains('step') || el.classList.contains('plan');
      gsap.fromTo(el,
        { opacity: 0, y: isCard ? 56 : 44, scale: isCard ? 0.97 : 1 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: isCard ? 1.05 : 0.9,
          ease: isCard ? 'back.out(1.35)' : (i % 2 ? 'power4.out' : 'power3.out'),
          scrollTrigger: { trigger: el, start: 'top 88%' }
        });
    });

    /* ---------- growing bar chart ---------- */
    gsap.to('.bar', {
      height: function (i) { return heights[i] + '%'; },
      duration: 1.2,
      stagger: 0.07,
      ease: 'power3.out',
      scrollTrigger: { trigger: '#dashboard', start: 'top 82%' }
    });

    /* ---------- animated counters ---------- */
    document.querySelectorAll('.count').forEach(function (el) {
      var target = Number(el.dataset.to);
      var state = { value: 0 };
      gsap.to(state, {
        value: target,
        duration: 1.8,
        ease: 'power2.out',
        scrollTrigger: { trigger: '#dashboard', start: 'top 82%' },
        onUpdate: function () {
          el.textContent = Math.round(state.value).toLocaleString('en-US');
        }
      });
    });

    /* ---------- floating dashboard (mobile; desktop uses scrub parallax) ---------- */
    if (window.innerWidth <= 1020) gsap.to('#dashboard', {
      y: -14,
      duration: 2.6,
      yoyo: true,
      repeat: -1,
      ease: 'sine.inOut',
      delay: 1.4
    });


    /* ---------- voice orb + waveform timelines ---------- */
    document.body.classList.add('gsap-on');
    gsap.to('.orb', {
      scale: 1.07, duration: 1.8, yoyo: true, repeat: -1, ease: 'sine.inOut'
    });
    gsap.to('.orb-ring', {
      scale: 1.14, opacity: 0.25, duration: 2.4,
      stagger: 0.8, yoyo: true, repeat: -1, ease: 'sine.inOut'
    });
    gsap.fromTo('.waveform i',
      { scaleY: 0.25, height: '100%' },
      {
        scaleY: 1, duration: 0.55, stagger: { each: 0.06, from: 'center' },
        yoyo: true, repeat: -1, ease: 'sine.inOut'
      });

    /* ---------- scrubbed parallax: orb card vs activity dashboard ---------- */
    if (window.innerWidth > 1020) {
      gsap.fromTo('.orb-card', { y: 36 }, {
        y: -36, ease: 'none',
        scrollTrigger: { trigger: '.jarvis-stage', start: 'top bottom', end: 'bottom top', scrub: 1 }
      });
      gsap.fromTo('#dashboard', { y: -18 }, {
        y: 26, ease: 'none',
        scrollTrigger: { trigger: '.jarvis-stage', start: 'top bottom', end: 'bottom top', scrub: 1 }
      });
    }

    /* ---------- activity feed rows stagger in ---------- */
    gsap.fromTo('.activity-feed li',
      { opacity: 0, x: 34 },
      {
        opacity: 1, x: 0, duration: 0.75, stagger: 0.13, ease: 'power3.out',
        scrollTrigger: { trigger: '.activity-feed', start: 'top 88%' }
      });

    /* ---------- phone parallax ---------- */
    gsap.to('#phone', {
      y: -52,
      rotate: -2,
      ease: 'none',
      scrollTrigger: {
        trigger: '#product',
        start: 'top bottom',
        end: 'bottom top',
        scrub: 1
      }
    });
  }
})();

/* ============================================================
   Multi-page: mobile menu, login, dashboard, contact
   ============================================================ */
(function () {
  'use strict';
  var API = JARVIS_API_BASE; /* configured once at the top of this file */

  function apiFetch(path, options, timeoutMs) {
    var controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    var timer = controller ? setTimeout(function () { controller.abort(); }, timeoutMs || 60000 /* Render free cold start can take ~50s */) : null;
    var opts = Object.assign({}, options || {});
    if (controller) opts.signal = controller.signal;
    return fetch(API + path, opts).then(function (res) {
      if (timer) clearTimeout(timer);
      return res.json().catch(function () { return {}; }).then(function (body) {
        if (!res.ok) throw new Error(body.error || ('API ' + res.status));
        return body;
      });
    }).catch(function (err) {
      if (timer) clearTimeout(timer);
      throw err;
    });
  }

  /* ---------- mobile menu ---------- */
  var toggle = document.querySelector('.nav-toggle');
  var menu = document.getElementById('nav-menu');
  if (toggle && menu) {
    toggle.addEventListener('click', function () {
      var open = menu.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggle.textContent = open ? '✕' : '☰';
    });
    menu.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () {
        menu.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
        toggle.textContent = '☰';
      });
    });
  }

  /* ---------- login -> dashboard ---------- */
  var loginForm = document.getElementById('login-form');
  if (loginForm) {
    var loginStatus = document.getElementById('login-status');
    loginForm.addEventListener('submit', function (event) {
      event.preventDefault();
      var email = loginForm.email.value.trim();
      var password = loginForm.password.value;
      var btn = loginForm.querySelector('.demo-submit');
      btn.disabled = true; btn.textContent = 'Logging in…';
      loginStatus.className = 'form-status'; loginStatus.textContent = '';
      apiFetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email, password: password })
      }).then(function (body) {
        try {
          sessionStorage.setItem('jarvis-token', body.token);
          sessionStorage.setItem('jarvis-user', JSON.stringify(body.user || {}));
        } catch (e) { /* storage unavailable; dashboard falls back */ }
        loginStatus.className = 'form-status success';
        loginStatus.textContent = '✅ Welcome back — opening your dashboard…';
        setTimeout(function () { window.location.href = 'dashboard.html'; }, 500);
      }).catch(function (err) {
        btn.disabled = false; btn.textContent = 'Log in';
        loginStatus.className = 'form-status error';
        loginStatus.innerHTML = 'Could not log in (' + err.message + '). ' +
          'Make sure the local API is running (<code>npm run api</code>) and use the demo credentials below — ' +
          'or <a href="dashboard.html">open the dashboard with sample data</a>.';
      });
    });
  }

  /* ---------- contact form -> demo-requests endpoint ---------- */
  var contactForm = document.getElementById('contact-form');
  if (contactForm) {
    var contactStatus = document.getElementById('contact-status');
    contactForm.addEventListener('submit', function (event) {
      event.preventDefault();
      var data = {
        name: contactForm.name.value.trim(),
        email: contactForm.email.value.trim(),
        company: contactForm.company.value.trim() || 'Contact form',
        monthlyOrders: 'under-1000',
        message: '[Contact] ' + contactForm.message.value.trim()
      };
      var valid = data.name.length >= 2 &&
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email) &&
        contactForm.message.value.trim().length >= 2;
      if (!valid) {
        contactStatus.className = 'form-status error';
        contactStatus.textContent = 'Please add your name, a valid email and a short message.';
        return;
      }
      var btn = contactForm.querySelector('.demo-submit');
      btn.disabled = true; btn.textContent = 'Sending…';
      apiFetch('/api/demo-requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      }).then(function (body) {
        var ref = body.demoRequest && body.demoRequest.id
          ? ' Your reference is <strong>' + body.demoRequest.id + '</strong>.' : '';
        contactStatus.className = 'form-status success';
        contactStatus.innerHTML = '✅ Message received — we reply within one business day.' + ref;
        contactForm.reset();
      }).catch(function () {
        var subject = encodeURIComponent('JARVIS contact — ' + data.name);
        var text = encodeURIComponent(data.message + '\n\nFrom: ' + data.name + ' <' + data.email + '>');
        contactStatus.className = 'form-status error';
        contactStatus.innerHTML = 'The live API is offline on this public demo: ' +
          '<a href="mailto:hello@jarvis.ai?subject=' + subject + '&body=' + text + '">send it by email instead</a>.';
      }).then(function () {
        btn.disabled = false; btn.textContent = 'Send message';
      });
    });
  }

  /* ---------- dashboard: live data, alerts, spaces, logout ---------- */
  var alertForm = document.getElementById('alert-form');
  if (alertForm) {
    var token = null;
    try { token = sessionStorage.getItem('jarvis-token'); } catch (e) { token = null; }
    var notice = document.getElementById('auth-notice');
    var apiState = document.getElementById('api-state');
    var alertList = document.getElementById('alert-list');
    var alertStatus = document.getElementById('alert-status');
    if (!token && notice) notice.hidden = false;

    function authHeaders() {
      return token ? { Authorization: 'Bearer ' + token } : {};
    }
    function renderAlerts(alerts) {
      if (!alertList || !alerts || !alerts.length) return;
      alertList.innerHTML = '';
      alerts.slice().reverse().forEach(function (a) {
        var li = document.createElement('li');
        var strong = document.createElement('strong');
        strong.textContent = a.message;
        var span = document.createElement('span');
        span.textContent = (a.type || 'alert') + ' · ' + (a.channel || 'whatsapp') +
          (a.enabled === false ? ' · paused' : ' · active');
        li.appendChild(strong); li.appendChild(span);
        alertList.appendChild(li);
      });
    }
    function renderSpaces(spaces) {
      var grid = document.getElementById('spaces-grid');
      if (!grid || !spaces || !spaces.length) return;
      grid.innerHTML = '';
      spaces.forEach(function (s) {
        var card = document.createElement('article');
        card.className = 'card';
        var icon = document.createElement('div');
        icon.className = 'icon'; icon.setAttribute('aria-hidden', 'true');
        icon.textContent = s.id === 'ws_home' ? '🏠' : (s.id === 'ws_office' ? '🏢' : '👤');
        var h = document.createElement('h3'); h.textContent = s.name;
        var p = document.createElement('p');
        p.textContent = (s.plan || 'pro') + ' plan · ' + (s.timezone || 'Africa/Cairo') +
          ' · ' + (s.members || 1) + ' member' + ((s.members || 1) === 1 ? '' : 's');
        card.appendChild(icon); card.appendChild(h); card.appendChild(p);
        grid.appendChild(card);
      });
    }

    if (token) {
      Promise.all([
        apiFetch('/api/alerts', { headers: authHeaders() }, 60000),
        apiFetch('/api/workspaces', { headers: authHeaders() }, 60000)
      ]).then(function (results) {
        renderAlerts(results[0].alerts);
        renderSpaces(results[1].workspaces);
        if (apiState) apiState.textContent = 'Live · API';
        if (notice) notice.hidden = true;
      }).catch(function () {
        if (notice) notice.hidden = false;
      });
    }

    alertForm.addEventListener('submit', function (event) {
      event.preventDefault();
      var payload = {
        message: alertForm.message.value.trim(),
        type: alertForm.type.value,
        channel: alertForm.channel.value,
        threshold: Number(alertForm.threshold.value) || 0
      };
      if (payload.message.length < 3) {
        alertStatus.className = 'form-status error';
        alertStatus.textContent = 'Give the alert a short message first.';
        return;
      }
      var btn = alertForm.querySelector('.demo-submit');
      btn.disabled = true; btn.textContent = 'Creating…';
      function localAdd(note) {
        renderAlerts([{ message: payload.message, type: payload.type, channel: payload.channel, enabled: true }]
          .concat(Array.prototype.map.call(alertList.querySelectorAll('li'), function (li) {
            return { message: li.querySelector('strong').textContent,
                     type: li.querySelector('span').textContent, channel: '', enabled: true };
          })));
        alertStatus.className = 'form-status success';
        alertStatus.textContent = note;
        alertForm.reset();
      }
      if (!token) {
        localAdd('✅ Alert added to this view. Log in with the demo account to save it to the API.');
        btn.disabled = false; btn.textContent = 'Create alert';
        return;
      }
      apiFetch('/api/alerts', {
        method: 'POST',
        headers: Object.assign({ 'Content-Type': 'application/json' }, authHeaders()),
        body: JSON.stringify(payload)
      }).then(function () {
        return apiFetch('/api/alerts', { headers: authHeaders() }, 60000);
      }).then(function (body) {
        renderAlerts(body.alerts);
        alertStatus.className = 'form-status success';
        alertStatus.textContent = '✅ Alert created and saved to the API.';
        alertForm.reset();
      }).catch(function (err) {
        localAdd('Alert added to this view (API said: ' + err.message + ').');
      }).then(function () {
        btn.disabled = false; btn.textContent = 'Create alert';
      });
    });

    var logout = document.getElementById('logout-btn');
    if (logout) {
      logout.addEventListener('click', function () {
        try {
          sessionStorage.removeItem('jarvis-token');
          sessionStorage.removeItem('jarvis-user');
        } catch (e) { /* ignore */ }
        window.location.href = 'login.html';
      });
    }
  }
})();
