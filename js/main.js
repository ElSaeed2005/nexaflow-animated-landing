/* ============================================================
   NexaFlow — animations (GSAP + ScrollTrigger)
   - word-by-word hero headline
   - hero + scroll reveals
   - animated counters + growing bar chart
   - floating dashboard, phone parallax, logo marquee content
   ============================================================ */

(function () {
  'use strict';

  var prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- marquee content (built here so HTML stays clean) ---------- */
  var brands = ['STRIPE', 'SHOPIFY', 'META ADS', 'GOOGLE ANALYTICS', 'SLACK', 'WHATSAPP', 'HUBSPOT', 'NOTION'];
  var track = document.getElementById('marquee-track');
  if (track) {
    track.innerHTML = brands.concat(brands).map(function (name) {
      return '<span>' + name + '</span><span class="sep">✦</span>';
    }).join('');
  }

  /* ---------- bar chart skeleton ---------- */
  var heights = [34, 42, 38, 55, 48, 63, 58, 72, 66, 84, 78, 96];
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
  gsap.utils.toArray('section:not(.hero) .reveal').forEach(function (el) {
    gsap.to(el, {
      opacity: 1,
      y: 0,
      duration: 0.9,
      ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 86%' }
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

  /* ---------- floating dashboard ---------- */
  gsap.to('#dashboard', {
    y: -14,
    duration: 2.6,
    yoyo: true,
    repeat: -1,
    ease: 'sine.inOut',
    delay: 1.4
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
})();
