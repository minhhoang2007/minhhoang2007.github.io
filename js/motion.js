(() => {
  const root = document.documentElement;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const easeOut = 'cubic-bezier(0.22, 1, 0.36, 1)';
  const easeBack = 'cubic-bezier(0.34, 1.56, 0.64, 1)';

  function fadeEl(el, keyframes, duration, delay = 0, easing = easeOut) {
    if (!el) return;
    const anim = el.animate(keyframes, { duration, delay, easing, fill: 'both' });
    anim.finished.then(() => {
      const last = keyframes[keyframes.length - 1];
      if (last.opacity !== undefined) el.style.opacity = last.opacity;
      if (last.transform !== undefined) el.style.transform = last.transform;
      anim.cancel();
    }).catch(() => {});
  }

  function startOrbit() {
    const dot = document.querySelector('.orbit-dot');
    const path = document.querySelector('.orbit-path');
    if (!dot || !path || typeof path.getTotalLength !== 'function') return;
    const total = path.getTotalLength();
    const duration = 14000;
    let start = null;
    function tick(ts) {
      if (start === null) start = ts;
      const progress = ((ts - start) % duration) / duration;
      const pt = path.getPointAtLength(progress * total);
      dot.setAttribute('cx', pt.x.toFixed(2));
      dot.setAttribute('cy', pt.y.toFixed(2));
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  function playIntro() {
    const eyebrow = document.querySelector('.intro .eyebrow');
    const words = [...document.querySelectorAll('.intro h1 .word')];
    const dot = document.querySelector('.name-dot');
    const copy = [...document.querySelectorAll('.intro-copy > :not(h1):not(.eyebrow)')];
    const monogram = document.querySelector('.monogram');
    const aside = [...document.querySelectorAll('.profile-aside > :not(.monogram)')];
    const rings = [...document.querySelectorAll('.monogram .ring')];
    const orbitDot = document.querySelector('.orbit-dot');

    for (const el of [eyebrow, ...words, dot, ...copy, monogram, ...aside]) {
      if (el) el.style.opacity = '0';
    }
    root.dataset.motion = 'ready';

    rings.forEach((ring, i) => {
      if (typeof ring.getTotalLength !== 'function') return;
      const len = ring.getTotalLength();
      ring.style.strokeDasharray = `${len}`;
      ring.style.strokeDashoffset = `${len}`;
      ring.animate(
        [{ strokeDashoffset: len }, { strokeDashoffset: 0 }],
        { duration: 1400, delay: 450 + i * 160, easing: 'cubic-bezier(0.65, 0, 0.35, 1)', fill: 'forwards' }
      );
    });

    if (orbitDot) {
      orbitDot.style.transformBox = 'fill-box';
      orbitDot.style.transformOrigin = 'center';
      fadeEl(orbitDot, [{ opacity: 0, transform: 'scale(0)' }, { opacity: 1, transform: 'scale(1)' }], 550, 1400, easeBack);
    }

    fadeEl(eyebrow, [{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'translateY(0)' }], 600, 80);
    words.forEach((w, i) => {
      fadeEl(w, [{ opacity: 0, transform: 'translateY(0.4em)' }, { opacity: 1, transform: 'translateY(0)' }], 900, 180 + i * 90);
    });
    fadeEl(dot, [{ opacity: 0, transform: 'scale(0)' }, { opacity: 1, transform: 'scale(1)' }], 650, 560, easeBack);
    copy.forEach((el, i) => {
      fadeEl(el, [{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'translateY(0)' }], 750, 480 + i * 70);
    });
    fadeEl(monogram, [{ opacity: 0, transform: 'scale(0.92)' }, { opacity: 1, transform: 'scale(1)' }], 1000, 300);
    aside.forEach((el, i) => {
      fadeEl(el, [{ opacity: 0, transform: 'translateX(14px)' }, { opacity: 1, transform: 'translateX(0)' }], 680, 620 + i * 55);
    });

    setTimeout(startOrbit, 1550);
  }

  function revealOnScroll() {
    const selectors = [
      '.section-heading > *',
      '.section-intro, .email-link, .social-links',
      '.project',
      '.subheading, .timeline-entry, .additional-background',
      '.award-list li',
    ];
    const items = [];
    for (const selector of selectors) {
      for (const el of document.querySelectorAll(`.section :is(${selector})`)) {
        if (el.closest('details:not([open]) .detail-body')) continue;
        el.style.transition = `opacity 0.65s ${easeOut}, transform 0.65s ${easeOut}`;
        el.style.willChange = 'opacity, transform';
        const rect = el.getBoundingClientRect();
        const inView = rect.top < window.innerHeight * 0.94 && rect.bottom > 40;
        if (!inView) {
          el.style.opacity = '0';
          el.style.transform = 'translateY(18px)';
        }
        items.push(el);
      }
    }

    const observer = new IntersectionObserver(entries => {
      const entering = [];
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entering.push(entry.target);
        } else {
          const above = entry.boundingClientRect.bottom < 40;
          entry.target.style.transitionDelay = '0ms';
          entry.target.style.opacity = '0';
          entry.target.style.transform = above ? 'translateY(-14px)' : 'translateY(18px)';
        }
      }
      entering.sort((a, b) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1));
      entering.forEach((el, idx) => {
        el.style.transitionDelay = `${Math.min(idx * 45, 220)}ms`;
        el.style.opacity = '1';
        el.style.transform = 'translateY(0)';
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -6% 0px' });

    for (const el of items) observer.observe(el);
  }

  function navigationIndicator() {
    const nav = document.querySelector('nav');
    if (!nav) return;
    const indicator = document.createElement('span');
    indicator.className = 'nav-indicator';
    indicator.setAttribute('aria-hidden', 'true');
    indicator.style.transition = `transform 0.45s ${easeOut}, width 0.45s ${easeOut}`;
    nav.append(indicator);
    nav.classList.add('has-indicator');

    function move(instant = false) {
      const link = nav.querySelector('a[aria-current]');
      if (!link) return;
      if (instant) indicator.style.transition = 'none';
      indicator.style.transform = `translateX(${link.offsetLeft}px)`;
      indicator.style.width = `${link.offsetWidth}px`;
      if (instant) {
        indicator.getBoundingClientRect();
        indicator.style.transition = `transform 0.45s ${easeOut}, width 0.45s ${easeOut}`;
      }
    }
    move(true);
    document.addEventListener('sectionchange', () => move(false));
    window.addEventListener('resize', () => move(true));
    document.fonts?.ready.then(() => move(true));
  }

  function detailsReveal() {
    for (const details of document.querySelectorAll('details')) {
      details.addEventListener('toggle', () => {
        if (!details.open) return;
        const body = details.querySelector(':scope > .detail-body');
        fadeEl(body, [{ opacity: 0, transform: 'translateY(-8px)' }, { opacity: 1, transform: 'translateY(0)' }], 420, 0);
      });
    }
  }

  function themeToggleSpin() {
    const btn = document.querySelector('.theme-toggle');
    if (!btn) return;
    btn.addEventListener('click', event => {
      const icon = event.currentTarget.querySelector(root.dataset.theme === 'dark' ? '.sun' : '.moon');
      fadeEl(icon, [{ transform: 'rotate(-120deg) scale(0.4)' }, { transform: 'rotate(0deg) scale(1)' }], 600, 0, easeBack);
    });
  }

  if (reducedMotion.matches) {
    delete root.dataset.motion;
  } else {
    if (root.dataset.motion === 'pending') playIntro();
    else startOrbit();
    revealOnScroll();
    navigationIndicator();
    detailsReveal();
    themeToggleSpin();
  }
})();
