document.addEventListener('DOMContentLoaded', () => {
  /* =========================================================
     MOBILE HAMBURGER MENU
  ========================================================= */
  const hamburger = document.getElementById('hamburger');
  const mobileMenu = document.getElementById('mobileMenu');

  function closeMenu() {
    hamburger.classList.remove('open');
    mobileMenu.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
  }

  hamburger.addEventListener('click', () => {
    const isOpen = mobileMenu.classList.toggle('open');
    hamburger.classList.toggle('open', isOpen);
    hamburger.setAttribute('aria-expanded', String(isOpen));
  });

  // Close mobile menu whenever a link inside it is clicked
  mobileMenu.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', closeMenu);
  });

  // Close mobile menu on resize back to desktop
  window.addEventListener('resize', () => {
    if (window.innerWidth > 768) closeMenu();
  });

  /* =========================================================
     ACTIVE NAV LINK ON SCROLL
  ========================================================= */
  const sections = document.querySelectorAll('section[id]');
  const desktopNavLinks = document.querySelectorAll('.nav-links .nav-link');

  function setActiveLink() {
    let currentId = sections[0] ? sections[0].id : '';
    const scrollPos = window.scrollY + 120;

    sections.forEach((section) => {
      if (scrollPos >= section.offsetTop) {
        currentId = section.id;
      }
    });

    desktopNavLinks.forEach((link) => {
      const targetId = link.getAttribute('href').replace('#', '');
      link.classList.toggle('active', targetId === currentId);
    });
  }

  window.addEventListener('scroll', setActiveLink);
  setActiveLink();

  /* =========================================================
     SMOOTH SCROLL (fallback for browsers without CSS support)
  ========================================================= */
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const targetId = anchor.getAttribute('href');
      if (targetId.length > 1) {
        const target = document.querySelector(targetId);
        if (target) {
          e.preventDefault();
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }
    });
  });

  /* =========================================================
     SCROLL REVEAL ANIMATIONS
  ========================================================= */
  const revealTargets = document.querySelectorAll(
    '.hero-text, .hero-image, .about-left, .info-card, .service-card, .project-card, .resume-card, .contact-card'
  );
  revealTargets.forEach((el) => el.classList.add('reveal'));

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 }
  );

  revealTargets.forEach((el) => observer.observe(el));

  /* =========================================================
     BACK TO TOP BUTTON
  ========================================================= */
  const backToTop = document.getElementById('backToTop');

  window.addEventListener('scroll', () => {
    backToTop.classList.toggle('show', window.scrollY > 400);
  });

  backToTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  /* =========================================================
     CONTACT FORM VALIDATION
  ========================================================= */
  const form = document.getElementById('contactForm');
  const formSuccess = document.getElementById('formSuccess');

  const fields = {
    name: {
      input: document.getElementById('name'),
      error: document.getElementById('nameError'),
      validate: (value) => value.trim().length >= 2,
      message: 'Please enter your name (at least 2 characters).',
    },
    email: {
      input: document.getElementById('email'),
      error: document.getElementById('emailError'),
      validate: (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()),
      message: 'Please enter a valid email address.',
    },
    subject: {
      input: document.getElementById('subject'),
      error: document.getElementById('subjectError'),
      validate: (value) => value.trim().length >= 3,
      message: 'Please enter a subject.',
    },
    message: {
      input: document.getElementById('message'),
      error: document.getElementById('messageError'),
      validate: (value) => value.trim().length >= 10,
      message: 'Your message should be at least 10 characters.',
    },
  };

  function validateField(field) {
    const value = field.input.value;
    const isValid = field.validate(value);
    field.input.closest('.form-group').classList.toggle('error', !isValid);
    field.error.textContent = isValid ? '' : field.message;
    return isValid;
  }

  Object.values(fields).forEach((field) => {
    field.input.addEventListener('input', () => validateField(field));
    field.input.addEventListener('blur', () => validateField(field));
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    formSuccess.classList.remove('show');

    const allValid = Object.values(fields)
      .map((field) => validateField(field))
      .every(Boolean);

    if (allValid) {
      formSuccess.classList.add('show');
      form.reset();
      Object.values(fields).forEach((field) => {
        field.input.closest('.form-group').classList.remove('error');
      });

      setTimeout(() => formSuccess.classList.remove('show'), 5000);
    } else {
      const firstInvalid = Object.values(fields).find((field) => !field.validate(field.input.value));
      if (firstInvalid) firstInvalid.input.focus();
    }
  });

  /* =========================================================
     CURRENT YEAR IN FOOTER
  ========================================================= */
  document.getElementById('year').textContent = new Date().getFullYear();
});