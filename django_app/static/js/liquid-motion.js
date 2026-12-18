/* ==========================================================================
   VISIT NEPAL — LIQUID MOTION ENGINE
   Pour Scroll • Follow Text • Specular Glass Glint • Passport Tilt
   ========================================================================== */
(function () {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isTouchDevice = window.matchMedia('(pointer: coarse)').matches;

  /* ------------------------------------------------------------------------
     1. POUR SCROLL — Fluid Viewport Reveal & Terraced Cascade
     ------------------------------------------------------------------------ */
  function initPourScroll() {
    const elements = Array.from(document.querySelectorAll('.pour-reveal'));
    if (!elements.length) return;

    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      elements.forEach((el) => el.classList.add('is-poured'));
      return;
    }

    // Auto-assign gentle cascade delays for sibling items inside grids/stacks
    document.querySelectorAll('[data-pour-stagger]').forEach((container) => {
      const children = container.querySelectorAll(':scope > .pour-reveal, :scope > * > .pour-reveal');
      children.forEach((child, index) => {
        const delay = Math.min(index * 65, 320);
        child.style.setProperty('--pour-delay', `${delay}ms`);
      });
    });

    function revealInViewport() {
      const triggerLine = window.innerHeight + 90;
      elements.forEach((el) => {
        if (el.classList.contains('is-poured')) return;
        const rect = el.getBoundingClientRect();
        if (rect.top <= triggerLine && rect.bottom >= -120) {
          el.classList.add('is-poured');
        }
      });
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-poured');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.01, rootMargin: '0px 0px 100px 0px' }
    );

    elements.forEach((el) => observer.observe(el));
    revealInViewport();
    window.addEventListener('scroll', revealInViewport, { passive: true });
    window.addEventListener('resize', revealInViewport, { passive: true });
  }

  /* ------------------------------------------------------------------------
     2. SCROLL-DRIVEN POUR PROGRESS, HERO DEPTH & KINETIC FOLLOW-TEXT RIBBONS
     ------------------------------------------------------------------------ */
  function initScrollDynamics() {
    const root = document.documentElement;
    const ribbons = Array.from(document.querySelectorAll('[data-follow-ribbon]'));
    const heroFollowTexts = Array.from(document.querySelectorAll('[data-follow-text]'));

    let currentScrollY = window.scrollY || 0;
    let smoothScrollY = currentScrollY;
    let pointerX = 0;
    let pointerY = 0;
    let smoothPointerX = 0;
    let smoothPointerY = 0;
    let rafId = null;

    function updateMetrics() {
      const docHeight = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
      smoothScrollY += (currentScrollY - smoothScrollY) * 0.14;
      smoothPointerX += (pointerX - smoothPointerX) * 0.08;
      smoothPointerY += (pointerY - smoothPointerY) * 0.08;

      const progress = Math.min(Math.max(smoothScrollY / docHeight, 0), 1);
      root.style.setProperty('--scroll-progress', progress.toFixed(4));

      const heroRatio = Math.min(Math.max(smoothScrollY / Math.max(window.innerHeight, 1), 0), 1.2);
      root.style.setProperty('--hero-scroll', heroRatio.toFixed(4));

      if (!prefersReducedMotion) {
        // Kinetic Follow-Text Ribbons (horizontal drift tied directly to scroll)
        ribbons.forEach((track) => {
          const dir = parseFloat(track.getAttribute('data-follow-ribbon') || '1');
          const speed = parseFloat(track.getAttribute('data-ribbon-speed') || '0.28');
          const shift = (smoothScrollY * speed * dir) % 600;
          track.style.transform = `translate3d(${shift - 180}px, 0, 0)`;
        });

        // Hero Follow Text (subtle scroll float + magnetic cursor follow)
        heroFollowTexts.forEach((el) => {
          const scrollDriftY = Math.min(smoothScrollY * 0.22, 110);
          const scrollScale = Math.max(1 - heroRatio * 0.08, 0.9);
          const scrollOpacity = Math.max(1 - heroRatio * 0.95, 0.15);
          const magX = isTouchDevice ? 0 : smoothPointerX * 18;
          const magY = isTouchDevice ? 0 : smoothPointerY * 12;
          el.style.transform = `translate3d(${magX.toFixed(1)}px, ${(scrollDriftY + magY).toFixed(1)}px, 0) scale(${scrollScale.toFixed(3)})`;
          el.style.opacity = scrollOpacity.toFixed(3);
        });
      }

      const settled =
        Math.abs(currentScrollY - smoothScrollY) < 0.25 &&
        Math.abs(pointerX - smoothPointerX) < 0.002 &&
        Math.abs(pointerY - smoothPointerY) < 0.002;

      if (!settled) {
        rafId = window.requestAnimationFrame(updateMetrics);
      } else {
        rafId = null;
      }
    }

    function requestTick() {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateMetrics);
      }
    }

    window.addEventListener(
      'scroll',
      () => {
        currentScrollY = window.scrollY || document.documentElement.scrollTop || 0;
        requestTick();
      },
      { passive: true }
    );

    if (!isTouchDevice && !prefersReducedMotion && heroFollowTexts.length) {
      window.addEventListener(
        'mousemove',
        (e) => {
          pointerX = (e.clientX / window.innerWidth - 0.5) * 2;
          pointerY = (e.clientY / window.innerHeight - 0.5) * 2;
          requestTick();
        },
        { passive: true }
      );
    }

    requestTick();
  }

  /* ------------------------------------------------------------------------
     3. LIQUID GLASS SPECULAR GLINT (Tracks Pointer Across .lg-interactive)
     ------------------------------------------------------------------------ */
  function initGlassGlint() {
    if (isTouchDevice || prefersReducedMotion) return;

    document.addEventListener(
      'pointermove',
      (e) => {
        const card = e.target.closest('.lg-interactive');
        if (!card) return;
        const rect = card.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / rect.width) * 100;
        const y = ((e.clientY - rect.top) / rect.height) * 100;
        card.style.setProperty('--mx', `${x.toFixed(1)}%`);
        card.style.setProperty('--my', `${y.toFixed(1)}%`);
      },
      { passive: true }
    );
  }

  /* ------------------------------------------------------------------------
     4. FLOATING CURSOR-FOLLOW GLASS PILL ([data-cursor-text])
     ------------------------------------------------------------------------ */
  function initCursorFollowPill() {
    if (isTouchDevice || prefersReducedMotion) return;
    const pill = document.getElementById('vnCursorPill');
    if (!pill) return;

    let targetX = -120;
    let targetY = -120;
    let curX = -120;
    let curY = -120;
    let active = false;
    let animating = false;

    function tick() {
      curX += (targetX - curX) * 0.2;
      curY += (targetY - curY) * 0.2;
      pill.style.transform = `translate3d(${(curX + 18).toFixed(1)}px, ${(curY + 18).toFixed(1)}px, 0) scale(${active ? 1 : 0.84})`;

      if (active || Math.abs(targetX - curX) > 0.5 || Math.abs(targetY - curY) > 0.5) {
        window.requestAnimationFrame(tick);
      } else {
        animating = false;
      }
    }

    document.addEventListener(
      'pointermove',
      (e) => {
        targetX = e.clientX;
        targetY = e.clientY;
        const target = e.target.closest('[data-cursor-text]');
        if (target) {
          const text = target.getAttribute('data-cursor-text');
          if (pill.textContent !== text) pill.textContent = text;
          if (!active) {
            active = true;
            pill.classList.add('visible');
          }
          if (!animating) {
            animating = true;
            window.requestAnimationFrame(tick);
          }
        } else if (active) {
          active = false;
          pill.classList.remove('visible');
        }
      },
      { passive: true }
    );

    document.addEventListener('pointerleave', () => {
      active = false;
      pill.classList.remove('visible');
    });
  }

  /* ------------------------------------------------------------------------
     5. SUBTLE 3D TILT FOR EXPLORER PASSPORT CARD ([data-glass-tilt])
     ------------------------------------------------------------------------ */
  function initGlassTilt() {
    if (isTouchDevice || prefersReducedMotion) return;
    document.querySelectorAll('[data-glass-tilt]').forEach((el) => {
      el.addEventListener('pointermove', (e) => {
        const rect = el.getBoundingClientRect();
        const rx = ((e.clientY - rect.top) / rect.height - 0.5) * -7;
        const ry = ((e.clientX - rect.left) / rect.width - 0.5) * 7;
        el.style.transform = `perspective(950px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(-2px)`;
      });
      el.addEventListener('pointerleave', () => {
        el.style.transform = 'perspective(950px) rotateX(0deg) rotateY(0deg) translateY(0px)';
      });
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    initPourScroll();
    initScrollDynamics();
    initGlassGlint();
    initCursorFollowPill();
    initGlassTilt();
  });
})();
