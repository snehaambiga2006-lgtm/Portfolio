/* ==========================================================================
   Golden Dark Portfolio — Vanilla JavaScript
   Features:
   - Active navigation highlighting
   - Mobile hamburger menu toggle
   - Smooth scrolling for in-page links
   - Scroll-reveal animations (IntersectionObserver)
   - Floating gold particles canvas (paused on small screens / reduced motion)
   - Button click ripple
   - Resume print trigger
   - Contact form validation + pre-filled mailto: launch
   - Image onerror fallback & placeholder link handling
   ========================================================================== */

document.documentElement.classList.add('js-enabled');

document.addEventListener('DOMContentLoaded', () => {
  initActiveNav();
  initMobileNav();
  initSmoothScroll();
  initScrollReveal();
  initGoldParticles();
  initButtonRipple();
  initImageFallbacks();
  initPlaceholderLinks();
  initResumePrint();
  initResumePdfFallback();
  initSkillLogoFallbacks();
  initFloatingExplore();
  initContactForm();
});

/* ---------- 1. Active Navigation Highlighting ---------- */
function initActiveNav() {
  const navLinks = document.querySelectorAll('.primary-nav .nav-link');
  if (!navLinks.length) return;

  const currentFile = window.location.pathname.split('/').pop() || 'index.html';

  navLinks.forEach((link) => {
    const href = link.getAttribute('href') || '';
    const linkFile = href.split('#')[0] || 'index.html';
    const isMatch = linkFile === currentFile;

    link.classList.toggle('active', isMatch);
    if (isMatch) {
      link.setAttribute('aria-current', 'page');
    } else {
      link.removeAttribute('aria-current');
    }
  });
}

/* ---------- 2. Mobile Hamburger Menu ---------- */
function initMobileNav() {
  const toggleBtn = document.getElementById('nav-toggle');
  const primaryNav = document.getElementById('primary-nav');
  if (!toggleBtn || !primaryNav) return;

  const closeMenu = () => {
    toggleBtn.setAttribute('aria-expanded', 'false');
    primaryNav.classList.remove('is-open');
  };

  toggleBtn.addEventListener('click', () => {
    const isOpen = toggleBtn.getAttribute('aria-expanded') === 'true';
    toggleBtn.setAttribute('aria-expanded', String(!isOpen));
    primaryNav.classList.toggle('is-open', !isOpen);
  });

  primaryNav.querySelectorAll('.nav-link').forEach((link) => {
    link.addEventListener('click', closeMenu);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && primaryNav.classList.contains('is-open')) {
      closeMenu();
      toggleBtn.focus();
    }
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth > 768) {
      closeMenu();
    }
  });
}

/* ---------- 3. Smooth Scrolling for Same-Page Anchors ---------- */
function initSmoothScroll() {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (event) => {
      const targetId = anchor.getAttribute('href');
      if (!targetId || targetId === '#') return;

      const targetEl = document.querySelector(targetId);
      if (!targetEl) return;

      event.preventDefault();
      targetEl.scrollIntoView({
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
        block: 'start',
      });
    });
  });
}

/* ---------- 4. Scroll-Reveal Animations (IntersectionObserver) ---------- */
function initScrollReveal() {
  const revealEls = document.querySelectorAll('.reveal');
  if (!revealEls.length) return;

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    revealEls.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
  );

  revealEls.forEach((el) => observer.observe(el));
}

/* ---------- 5. Floating Gold Particles (Lightweight Canvas) ---------- */
function initGoldParticles() {
  const canvas = document.getElementById('gold-particles');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  let animationFrameId = null;
  let particles = [];

  const shouldAnimate = () => !reducedMotionQuery.matches && window.innerWidth >= 768;

  const resizeCanvas = () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  };

  const createParticles = () => {
    const count = Math.min(28, Math.max(14, Math.floor(window.innerWidth / 55)));
    particles = Array.from({ length: count }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      radius: Math.random() * 1.8 + 0.7,
      vx: (Math.random() - 0.5) * 0.22,
      vy: -(Math.random() * 0.25 + 0.08),
      alpha: Math.random() * 0.45 + 0.15,
    }));
  };

  const drawFrame = () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    particles.forEach((p) => {
      p.x += p.vx;
      p.y += p.vy;

      if (p.y < -10) {
        p.y = canvas.height + 10;
        p.x = Math.random() * canvas.width;
      }
      if (p.x < -10) p.x = canvas.width + 10;
      if (p.x > canvas.width + 10) p.x = -10;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(230, 199, 122, ${p.alpha})`;
      ctx.fill();
    });

    animationFrameId = window.requestAnimationFrame(drawFrame);
  };

  const stopAnimation = () => {
    if (animationFrameId !== null) {
      window.cancelAnimationFrame(animationFrameId);
      animationFrameId = null;
    }
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  };

  const startOrPause = () => {
    stopAnimation();
    if (shouldAnimate()) {
      resizeCanvas();
      createParticles();
      drawFrame();
    }
  };

  startOrPause();

  window.addEventListener('resize', () => {
    startOrPause();
  });

  if (typeof reducedMotionQuery.addEventListener === 'function') {
    reducedMotionQuery.addEventListener('change', startOrPause);
  }
}

/* ---------- 6. Button Click Ripple ---------- */
function initButtonRipple() {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReducedMotion) return;

  document.querySelectorAll('.btn').forEach((button) => {
    button.addEventListener('click', (event) => {
      if (button.disabled || button.getAttribute('aria-disabled') === 'true') return;

      const rect = button.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height);
      const circle = document.createElement('span');
      circle.className = 'ripple-circle';
      circle.style.width = `${size}px`;
      circle.style.height = `${size}px`;
      circle.style.left = `${event.clientX - rect.left - size / 2}px`;
      circle.style.top = `${event.clientY - rect.top - size / 2}px`;

      button.appendChild(circle);
      circle.addEventListener('animationend', () => circle.remove());
    });
  });
}

/* ---------- 7. Image onerror Fallbacks ---------- */
function initImageFallbacks() {
  document.querySelectorAll('img.has-fallback').forEach((img) => {
    const fallbackId = img.getAttribute('data-fallback-id');
    const fallbackEl = fallbackId ? document.getElementById(fallbackId) : null;

    const showRealImage = () => {
      img.classList.add('is-loaded');
      img.classList.remove('is-error');
      if (fallbackEl) fallbackEl.classList.add('is-hidden');
    };

    const showPlaceholder = () => {
      img.classList.remove('is-loaded');
      img.classList.add('is-error');
      if (fallbackEl) fallbackEl.classList.remove('is-hidden');
    };

    img.addEventListener('load', () => {
      if (img.naturalWidth > 0) {
        showRealImage();
      } else {
        showPlaceholder();
      }
    });

    img.addEventListener('error', showPlaceholder);

    if (img.complete) {
      if (img.naturalWidth > 0) {
        showRealImage();
      } else {
        showPlaceholder();
      }
    }
  });
}

/* ---------- 8. Placeholder / Disabled Link Guards ---------- */
function initPlaceholderLinks() {
  const statusEl = document.getElementById('social-status');

  document.querySelectorAll('[data-placeholder-link="true"]').forEach((link) => {
    link.addEventListener('click', (event) => {
      event.preventDefault();
      const message = link.getAttribute('data-placeholder-label') || 'Link not added yet (TODO).';
      if (statusEl) {
        statusEl.textContent = message;
      }
    });
  });

  document.querySelectorAll('.btn[aria-disabled="true"]').forEach((el) => {
    el.addEventListener('click', (event) => {
      event.preventDefault();
    });
  });
}

/* ---------- 9. Resume Print Action & PDF Fallback ---------- */
function initResumePrint() {
  const printBtn = document.getElementById('print-resume-btn');
  if (!printBtn) return;

  if (typeof window.print !== 'function') {
    printBtn.hidden = true;
    return;
  }

  printBtn.addEventListener('click', () => {
    window.print();
  });
}

function initResumePdfFallback() {
  const pdfFrame = document.getElementById('resume-pdf-frame');
  const pdfObject = document.getElementById('resume-pdf-object');
  const mobileCard = document.getElementById('resume-mobile-card');
  const fallbackCard = document.getElementById('resume-fallback-card');
  const fallbackMsg = document.getElementById('resume-fallback-message');
  if (!pdfObject || !fallbackCard) return;

  // Prefer the dedicated mobile-friendly card on touch mobile browsers (even in landscape)
  const isMobilePdfBrowser =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(pointer: coarse)').matches &&
    /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);

  if (isMobilePdfBrowser && pdfFrame) {
    pdfFrame.classList.add('is-mobile-pdf');
  }

  const showFallback = (missingFile = false) => {
    pdfObject.hidden = true;
    if (mobileCard) mobileCard.hidden = true;
    if (fallbackMsg && missingFile) {
      fallbackMsg.innerHTML =
        'Resume preview is currently unavailable. Add your file at <code>assets/resume.pdf</code> or try the options below.';
    }
    fallbackCard.hidden = false;
  };

  pdfObject.addEventListener('error', () => showFallback(false));

  if (window.location.protocol !== 'file:' && typeof window.fetch === 'function') {
    fetch(pdfObject.getAttribute('data') || 'assets/resume.pdf', { method: 'HEAD' })
      .then((res) => {
        if (res.status === 404 || res.status === 410) {
          showFallback(true);
        }
      })
      .catch(() => {
        // Ignore network errors and allow native <object> fallback or mobile card to handle display
      });
  }
}

/* ---------- 10. Skill Logo Devicon Fallback ---------- */
function initSkillLogoFallbacks() {
  const logoBoxes = document.querySelectorAll('.skill-card-logo');
  if (!logoBoxes.length) return;

  const activateAllFallbacks = () => {
    logoBoxes.forEach((box) => box.classList.add('is-fallback'));
  };

  const deviconLink = document.getElementById('devicon-css');
  if (deviconLink) {
    deviconLink.addEventListener('error', activateAllFallbacks);
  }

  const verifyIcons = () => {
    logoBoxes.forEach((box) => {
      const icon = box.querySelector('.skill-devicon');
      if (!icon) {
        box.classList.add('is-fallback');
        return;
      }
      const pseudoContent = window.getComputedStyle(icon, '::before').content;
      const width = icon.getBoundingClientRect().width;
      if (!pseudoContent || pseudoContent === 'none' || pseudoContent === 'normal' || pseudoContent === '""' || width < 4) {
        box.classList.add('is-fallback');
      }
    });
  };

  window.addEventListener('load', () => {
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(verifyIcons);
    } else {
      verifyIcons();
    }
  });
}

/* ---------- 11. Floating Explore Quick Navigation ---------- */
function initFloatingExplore() {
  if (document.getElementById('floating-explore-trigger')) return;

  const pages = [
    { num: '01', label: 'Home', href: 'index.html' },
    { num: '02', label: 'Bio-Data', href: 'biodata.html' },
    { num: '03', label: 'Certifications', href: 'certifications.html' },
    { num: '04', label: 'Projects', href: 'projects.html' },
    { num: '05', label: 'Contact', href: 'contact.html' },
    { num: '06', label: 'My Resume', href: 'resume.html' },
  ];

  const currentFile = window.location.pathname.split('/').pop() || 'index.html';

  const trigger = document.createElement('button');
  trigger.type = 'button';
  trigger.id = 'floating-explore-trigger';
  trigger.className = 'floating-trigger no-print';
  trigger.setAttribute('aria-expanded', 'false');
  trigger.setAttribute('aria-controls', 'quick-panel');
  trigger.setAttribute('aria-label', 'Open quick page navigation');
  trigger.textContent = '✦ Explore';

  const panel = document.createElement('aside');
  panel.id = 'quick-panel';
  panel.className = 'quick-panel no-print';
  panel.setAttribute('aria-label', 'Quick page navigation');
  panel.hidden = true;

  const head = document.createElement('div');
  head.className = 'quick-panel-head';

  const title = document.createElement('strong');
  title.textContent = 'Quick Navigate';

  const closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.className = 'quick-panel-close';
  closeBtn.setAttribute('aria-label', 'Close quick navigation');
  closeBtn.textContent = '×';

  head.appendChild(title);
  head.appendChild(closeBtn);

  const nav = document.createElement('nav');
  nav.className = 'quick-panel-nav';
  nav.setAttribute('aria-label', 'Explore pages');

  pages.forEach((page) => {
    const link = document.createElement('a');
    link.href = page.href;
    link.className = 'quick-panel-link';
    if (page.href === currentFile) {
      link.classList.add('is-active');
      link.setAttribute('aria-current', 'page');
    }

    const numSpan = document.createElement('span');
    numSpan.textContent = page.num;

    const textNode = document.createTextNode(page.label);
    link.appendChild(numSpan);
    link.appendChild(textNode);
    nav.appendChild(link);
  });

  panel.appendChild(head);
  panel.appendChild(nav);
  document.body.appendChild(trigger);
  document.body.appendChild(panel);

  const setOpen = (isOpen) => {
    panel.hidden = !isOpen;
    trigger.setAttribute('aria-expanded', String(isOpen));
  };

  trigger.addEventListener('click', (event) => {
    event.stopPropagation();
    setOpen(panel.hidden);
  });

  closeBtn.addEventListener('click', () => {
    setOpen(false);
    trigger.focus();
  });

  panel.addEventListener('click', (event) => {
    if (event.target.closest('.quick-panel-link')) {
      setOpen(false);
    }
  });

  document.addEventListener('click', (event) => {
    if (!panel.hidden && !panel.contains(event.target) && event.target !== trigger) {
      setOpen(false);
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !panel.hidden) {
      setOpen(false);
      trigger.focus();
    }
  });
}

/* ---------- 12. Contact Form Validation & mailto: Submission ---------- */
function initContactForm() {
  const form = document.getElementById('contact-form');
  if (!form) return;

  const nameInput = document.getElementById('contact-name');
  const emailInput = document.getElementById('contact-email');
  const subjectInput = document.getElementById('contact-subject');
  const messageInput = document.getElementById('contact-message');
  const statusBox = document.getElementById('form-status');

  const MIN_MESSAGE_LENGTH = 15;
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  const setFieldError = (input, errorText) => {
    const errorEl = document.getElementById(`${input.id}-error`);
    if (errorText) {
      input.setAttribute('aria-invalid', 'true');
      if (errorEl) errorEl.textContent = errorText;
    } else {
      input.removeAttribute('aria-invalid');
      if (errorEl) errorEl.textContent = '';
    }
  };

  const validateField = (input) => {
    const value = input.value.trim();

    if (input === nameInput) {
      if (!value) return 'Please enter your name.';
      if (value.length < 2) return 'Name must be at least 2 characters.';
      return '';
    }

    if (input === emailInput) {
      if (!value) return 'Please enter your email address.';
      if (!emailRegex.test(value)) return 'Please enter a valid email address (e.g., name@example.com).';
      return '';
    }

    if (input === subjectInput) {
      if (!value) return 'Please enter a subject.';
      if (value.length < 3) return 'Subject must be at least 3 characters.';
      return '';
    }

    if (input === messageInput) {
      if (!value) return 'Please enter a message.';
      if (value.length < MIN_MESSAGE_LENGTH) {
        return `Message must be at least ${MIN_MESSAGE_LENGTH} characters (currently ${value.length}).`;
      }
      return '';
    }

    return '';
  };

  [nameInput, emailInput, subjectInput, messageInput].forEach((input) => {
    input.addEventListener('blur', () => {
      setFieldError(input, validateField(input));
    });

    input.addEventListener('input', () => {
      if (input.getAttribute('aria-invalid') === 'true') {
        setFieldError(input, validateField(input));
      }
    });
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();

    const fields = [nameInput, emailInput, subjectInput, messageInput];
    let firstInvalid = null;

    fields.forEach((input) => {
      const error = validateField(input);
      setFieldError(input, error);
      if (error && !firstInvalid) {
        firstInvalid = input;
      }
    });

    if (firstInvalid) {
      if (statusBox) {
        statusBox.className = 'form-status is-visible is-error';
        statusBox.textContent = 'Please fix the highlighted fields before sending.';
      }
      firstInvalid.focus();
      return;
    }

    const recipient = form.getAttribute('data-recipient-email') || 'your-email@example.com';
    const senderName = nameInput.value.trim();
    const senderEmail = emailInput.value.trim();
    const subject = subjectInput.value.trim();
    const message = messageInput.value.trim();

    const bodyLines = [
      `Name: ${senderName}`,
      `Email: ${senderEmail}`,
      '',
      message,
    ].join('\n');

    const mailtoUrl = `mailto:${encodeURIComponent(recipient)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(bodyLines)}`;

    if (statusBox) {
      statusBox.className = 'form-status is-visible is-success';
      statusBox.innerHTML = '';

      const msgText = document.createElement('span');
      msgText.textContent = `Your email application is opening with a pre-filled message to ${recipient}. `;

      const fallbackLink = document.createElement('a');
      fallbackLink.href = mailtoUrl;
      fallbackLink.textContent = 'Click here if your email app did not open automatically.';

      statusBox.appendChild(msgText);
      statusBox.appendChild(fallbackLink);
    }

    window.location.href = mailtoUrl;
  });
}
