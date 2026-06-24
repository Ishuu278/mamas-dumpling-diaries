// ===== PRELOADER =====
window.addEventListener('load', () => {
  const preloader = document.getElementById('preloader');
  setTimeout(() => {
    preloader.classList.add('hidden');
    setTimeout(() => preloader.remove(), 600);
  }, 1200);
});

// ===== CUSTOM CURSOR (Desktop) =====
(function initCursor() {
  if (window.innerWidth <= 768) return;
  const cursor = document.createElement('div');
  cursor.id = 'custom-cursor';
  cursor.innerHTML = '<div class="cursor-dot"></div><div class="cursor-ring"></div>';
  document.body.appendChild(cursor);

  const dot = cursor.querySelector('.cursor-dot');
  const ring = cursor.querySelector('.cursor-ring');
  let mouseX = 0, mouseY = 0, ringX = 0, ringY = 0;

  document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    dot.style.transform = `translate(${mouseX}px, ${mouseY}px)`;
  });

  function animateRing() {
    ringX += (mouseX - ringX) * 0.12;
    ringY += (mouseY - ringY) * 0.12;
    ring.style.transform = `translate(${ringX}px, ${ringY}px)`;
    requestAnimationFrame(animateRing);
  }
  animateRing();

  document.querySelectorAll('a, button, .menu-card, .gallery-item, .menu-filter').forEach(el => {
    el.addEventListener('mouseenter', () => cursor.classList.add('hovered'));
    el.addEventListener('mouseleave', () => cursor.classList.remove('hovered'));
  });
})();

// ===== FLOATING PARTICLES IN HERO =====
(function createParticles() {
  const hero = document.querySelector('.hero');
  if (!hero) return;
  const emojis = ['🥟', '🌶️', '🍜', '✨', '🌿', '⭐'];
  for (let i = 0; i < 14; i++) {
    const p = document.createElement('div');
    p.className = 'hero-particle';
    p.textContent = emojis[Math.floor(Math.random() * emojis.length)];
    p.style.cssText = `
      left: ${Math.random() * 100}%;
      top: ${Math.random() * 100}%;
      animation-duration: ${6 + Math.random() * 8}s;
      animation-delay: ${Math.random() * 5}s;
      font-size: ${14 + Math.random() * 14}px;
      opacity: ${0.1 + Math.random() * 0.2};
    `;
    hero.appendChild(p);
  }
})();

// ===== NAVBAR SCROLL EFFECT =====
const navbar = document.getElementById('navbar');
const backToTop = document.getElementById('backToTop');
let lastScroll = 0;

window.addEventListener('scroll', () => {
  const currentScroll = window.pageYOffset;
  if (currentScroll > 80) {
    navbar.classList.add('scrolled');
  } else {
    navbar.classList.remove('scrolled');
  }
  if (currentScroll > 600) {
    backToTop.classList.add('visible');
  } else {
    backToTop.classList.remove('visible');
  }
  lastScroll = currentScroll;
});

backToTop.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

// ===== MOBILE NAV TOGGLE =====
const navToggle = document.getElementById('navToggle');
const navLinks = document.getElementById('navLinks');

navToggle.addEventListener('click', () => {
  navToggle.classList.toggle('active');
  navLinks.classList.toggle('active');
});

navLinks.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    navToggle.classList.remove('active');
    navLinks.classList.remove('active');
  });
});

document.addEventListener('click', (e) => {
  if (!navToggle.contains(e.target) && !navLinks.contains(e.target)) {
    navToggle.classList.remove('active');
    navLinks.classList.remove('active');
  }
});

// ===== ACTIVE NAV ON SCROLL =====
const sections = document.querySelectorAll('section[id]');
const navItems = document.querySelectorAll('.nav-links a:not(.nav-order-btn)');

function updateActiveNav() {
  const scrollPos = window.pageYOffset + 200;
  sections.forEach(section => {
    const top = section.offsetTop;
    const height = section.offsetHeight;
    const id = section.getAttribute('id');
    if (scrollPos >= top && scrollPos < top + height) {
      navItems.forEach(item => {
        item.classList.remove('active');
        if (item.getAttribute('href') === `#${id}`) item.classList.add('active');
      });
    }
  });
}
window.addEventListener('scroll', updateActiveNav);

// ===== SCROLL REVEAL =====
function revealOnScroll() {
  document.querySelectorAll('.reveal, .reveal-left, .reveal-right').forEach((el, i) => {
    const elementTop = el.getBoundingClientRect().top;
    if (elementTop < window.innerHeight - 100) {
      const parent = el.parentElement;
      const gridParents = ['menu-grid', 'why-us-grid', 'testimonials-grid', 'gallery-grid'];
      if (parent && gridParents.some(c => parent.classList.contains(c))) {
        const idx = Array.from(parent.children).indexOf(el);
        el.style.transitionDelay = `${idx * 0.1}s`;
      }
      el.classList.add('active');
    }
  });
}
window.addEventListener('scroll', revealOnScroll);
window.addEventListener('load', revealOnScroll);

// ===== MENU FILTERS WITH RIPPLE =====
const filterButtons = document.querySelectorAll('.menu-filter');
const menuCards = document.querySelectorAll('.menu-card');

filterButtons.forEach(button => {
  button.addEventListener('click', function(e) {
    // Ripple effect
    const ripple = document.createElement('span');
    ripple.className = 'filter-ripple';
    const rect = this.getBoundingClientRect();
    ripple.style.cssText = `
      left: ${e.clientX - rect.left}px;
      top: ${e.clientY - rect.top}px;
    `;
    this.appendChild(ripple);
    setTimeout(() => ripple.remove(), 700);

    filterButtons.forEach(btn => btn.classList.remove('active'));
    this.classList.add('active');
    const filter = this.dataset.filter;

    menuCards.forEach((card, index) => {
      if (filter === 'all' || card.dataset.category === filter) {
        card.style.display = 'block';
        card.style.animation = `none`;
        void card.offsetWidth;
        card.style.animation = `cardReveal 0.5s ease-out ${index * 0.07}s both`;
      } else {
        card.style.animation = `cardHide 0.3s ease-out forwards`;
        setTimeout(() => { card.style.display = 'none'; }, 300);
      }
    });
  });
});

// ===== CARD TILT ON HOVER (Desktop) =====
if (window.innerWidth > 768) {
  document.querySelectorAll('.menu-card').forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      card.style.transform = `translateY(-8px) rotateY(${x * 8}deg) rotateX(${-y * 8}deg)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
      card.style.transition = 'transform 0.5s cubic-bezier(0.34, 1.56, 0.64, 1)';
    });
  });
}

// ===== MAGNETIC BUTTONS =====
if (window.innerWidth > 768) {
  document.querySelectorAll('.btn-primary, .btn-secondary, .nav-order-btn').forEach(btn => {
    btn.addEventListener('mousemove', (e) => {
      const rect = btn.getBoundingClientRect();
      const x = (e.clientX - rect.left - rect.width / 2) * 0.3;
      const y = (e.clientY - rect.top - rect.height / 2) * 0.3;
      btn.style.transform = `translate(${x}px, ${y}px) translateY(-3px)`;
    });
    btn.addEventListener('mouseleave', () => {
      btn.style.transform = '';
      btn.style.transition = 'transform 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)';
    });
  });
}

// ===== TOUCH RIPPLE ON CARDS (Mobile) =====
document.querySelectorAll('.menu-card, .why-us-card, .testimonial-card').forEach(card => {
  card.addEventListener('touchstart', function(e) {
    const ripple = document.createElement('span');
    ripple.className = 'touch-ripple';
    const rect = this.getBoundingClientRect();
    const touch = e.touches[0];
    const size = Math.max(rect.width, rect.height) * 2;
    ripple.style.cssText = `
      width: ${size}px; height: ${size}px;
      left: ${touch.clientX - rect.left - size / 2}px;
      top: ${touch.clientY - rect.top - size / 2}px;
    `;
    this.style.position = 'relative';
    this.style.overflow = 'hidden';
    this.appendChild(ripple);
    setTimeout(() => ripple.remove(), 800);
  }, { passive: true });
});

// ===== GALLERY LIGHTBOX =====
(function initLightbox() {
  const overlay = document.createElement('div');
  overlay.id = 'lightbox';
  overlay.innerHTML = `
    <button class="lightbox-close" aria-label="Close">✕</button>
    <button class="lightbox-prev" aria-label="Previous">‹</button>
    <button class="lightbox-next" aria-label="Next">›</button>
    <div class="lightbox-content">
      <img src="" alt="" id="lightbox-img">
      <div class="lightbox-caption"></div>
    </div>
  `;
  document.body.appendChild(overlay);

  const items = Array.from(document.querySelectorAll('.gallery-item'));
  let current = 0;

  function open(index) {
    current = index;
    const img = items[index].querySelector('img');
    const caption = items[index].querySelector('h4')?.textContent || '';
    document.getElementById('lightbox-img').src = img.src;
    document.getElementById('lightbox-img').alt = img.alt;
    overlay.querySelector('.lightbox-caption').textContent = caption;
    overlay.classList.add('active');
    document.body.style.overflow = 'hidden';
  }
  function close() {
    overlay.classList.remove('active');
    document.body.style.overflow = '';
  }
  function prev() { open((current - 1 + items.length) % items.length); }
  function next() { open((current + 1) % items.length); }

  items.forEach((item, i) => item.addEventListener('click', () => open(i)));
  overlay.querySelector('.lightbox-close').addEventListener('click', close);
  overlay.querySelector('.lightbox-prev').addEventListener('click', prev);
  overlay.querySelector('.lightbox-next').addEventListener('click', next);
  overlay.addEventListener('click', (e) => { if (e.target === overlay) close(); });
  document.addEventListener('keydown', (e) => {
    if (!overlay.classList.contains('active')) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowLeft') prev();
    if (e.key === 'ArrowRight') next();
  });

  // Swipe support
  let touchStartX = 0;
  overlay.addEventListener('touchstart', (e) => { touchStartX = e.touches[0].clientX; }, { passive: true });
  overlay.addEventListener('touchend', (e) => {
    const diff = touchStartX - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 50) diff > 0 ? next() : prev();
  });
})();

// ===== COUNTER ANIMATION =====
function animateCounters() {
  document.querySelectorAll('.hero-stat-number').forEach(counter => {
    if (counter.dataset.animated) return;
    const elementTop = counter.getBoundingClientRect().top;
    if (elementTop > window.innerHeight) return;
    counter.dataset.animated = 'true';
    const text = counter.textContent;
    const hasPlus = text.includes('+');
    const hasDot = text.includes('.');
    const target = parseFloat(text.replace(/[^0-9.]/g, ''));
    let current = 0;
    const duration = 2000;
    const step = target / (duration / 16);
    const timer = setInterval(() => {
      current += step;
      if (current >= target) { current = target; clearInterval(timer); }
      let display = hasDot ? current.toFixed(1) : Math.floor(current).toString();
      if (hasPlus) display += '+';
      counter.textContent = display;
    }, 16);
  });
}
window.addEventListener('scroll', animateCounters);
window.addEventListener('load', () => setTimeout(animateCounters, 1000));

// ===== CONTACT FORM =====
const contactForm = document.getElementById('contactForm');
if (contactForm) {
  contactForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const btn = contactForm.querySelector('.form-submit');
    const orig = btn.textContent;
    btn.textContent = 'Sending... 🕐';
    btn.style.opacity = '0.7';
    btn.disabled = true;
    setTimeout(() => {
      btn.textContent = '✓ Message Sent! 🎉';
      btn.style.opacity = '1';
      btn.style.background = 'linear-gradient(135deg, #10b981, #34d399)';
      contactForm.reset();
      createConfetti();
      setTimeout(() => {
        btn.textContent = orig;
        btn.style.background = '';
        btn.disabled = false;
      }, 3500);
    }, 1500);
  });
}

// Input focus glow
document.querySelectorAll('.form-group input, .form-group textarea').forEach(input => {
  input.addEventListener('focus', () => input.classList.add('focused'));
  input.addEventListener('blur', () => input.classList.remove('focused'));
});

// ===== CONFETTI CELEBRATION =====
function createConfetti() {
  const colors = ['#3b82f6', '#f59e0b', '#10b981', '#ec4899', '#8b5cf6'];
  for (let i = 0; i < 60; i++) {
    const c = document.createElement('div');
    c.className = 'confetti-piece';
    c.style.cssText = `
      left: ${Math.random() * 100}vw;
      background: ${colors[Math.floor(Math.random() * colors.length)]};
      width: ${6 + Math.random() * 8}px;
      height: ${6 + Math.random() * 8}px;
      animation-duration: ${1.5 + Math.random() * 2}s;
      animation-delay: ${Math.random() * 0.5}s;
      border-radius: ${Math.random() > 0.5 ? '50%' : '2px'};
      transform: rotate(${Math.random() * 360}deg);
    `;
    document.body.appendChild(c);
    setTimeout(() => c.remove(), 3000);
  }
}

// ===== STICKY ORDER BUTTON PULSE ON SCROLL STOP =====
let scrollTimer;
const stickyOrder = document.getElementById('stickyOrder');
window.addEventListener('scroll', () => {
  if (stickyOrder) stickyOrder.classList.remove('pulse-once');
  clearTimeout(scrollTimer);
  scrollTimer = setTimeout(() => {
    if (stickyOrder) stickyOrder.classList.add('pulse-once');
  }, 800);
});

// ===== SMOOTH SCROLL =====
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function(e) {
    e.preventDefault();
    const target = document.querySelector(this.getAttribute('href'));
    if (target) window.scrollTo({ top: target.offsetTop - 80, behavior: 'smooth' });
  });
});

// ===== PARALLAX HERO IMAGE =====
const heroImage = document.querySelector('.hero-image-wrapper');
if (heroImage && window.innerWidth > 768) {
  window.addEventListener('scroll', () => {
    const scrolled = window.pageYOffset;
    if (scrolled < window.innerHeight) {
      heroImage.style.transform = `translateY(${scrolled * 0.08}px)`;
    }
  });
}

// ===== HERO CURSOR GLOW =====
const hero = document.querySelector('.hero');
if (hero && window.innerWidth > 768) {
  hero.addEventListener('mousemove', (e) => {
    const rect = hero.getBoundingClientRect();
    hero.style.setProperty('--mouse-x', `${e.clientX - rect.left}px`);
    hero.style.setProperty('--mouse-y', `${e.clientY - rect.top}px`);
  });
}

// ===== DISH CARDS: STEAM EFFECT ON HOVER =====
document.querySelectorAll('.menu-card-image').forEach(imgWrapper => {
  imgWrapper.addEventListener('mouseenter', () => {
    if (imgWrapper.querySelector('.steam-container')) return;
    const steam = document.createElement('div');
    steam.className = 'steam-container';
    for (let i = 0; i < 3; i++) {
      const s = document.createElement('span');
      s.className = 'steam';
      s.style.animationDelay = `${i * 0.3}s`;
      s.style.left = `${30 + i * 20}%`;
      steam.appendChild(s);
    }
    imgWrapper.appendChild(steam);
  });
  imgWrapper.addEventListener('mouseleave', () => {
    const s = imgWrapper.querySelector('.steam-container');
    if (s) setTimeout(() => s.remove(), 600);
  });
});

// ===== SECTION ENTRANCE: TYPED LABEL EFFECT =====
(function initTypedLabels() {
  const badges = document.querySelectorAll('.section-badge, .dish-label');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting && !entry.target.dataset.typed) {
        entry.target.dataset.typed = 'true';
        const original = entry.target.textContent;
        entry.target.textContent = '';
        let i = 0;
        const interval = setInterval(() => {
          entry.target.textContent += original[i];
          i++;
          if (i >= original.length) clearInterval(interval);
        }, 35);
      }
    });
  }, { threshold: 0.5 });
  badges.forEach(b => observer.observe(b));
})();

// ===== WHY-US CARDS HOVER NUMBER BOUNCE =====
document.querySelectorAll('.why-us-icon').forEach(icon => {
  icon.parentElement.addEventListener('mouseenter', () => {
    icon.style.animation = 'none';
    void icon.offsetWidth;
    icon.style.animation = 'iconBounce 0.6s cubic-bezier(0.34, 1.56, 0.64, 1)';
  });
});

// ===== FEATURED IMAGE ZOOM & PAN =====
document.querySelectorAll('.featured-image-wrapper img').forEach(img => {
  img.addEventListener('mousemove', (e) => {
    const rect = img.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width - 0.5) * 10;
    const y = ((e.clientY - rect.top) / rect.height - 0.5) * 10;
    img.style.transform = `scale(1.07) translate(${x}px, ${y}px)`;
  });
  img.addEventListener('mouseleave', () => {
    img.style.transform = '';
    img.style.transition = 'transform 0.5s ease';
  });
});

// ===== SCROLL PROGRESS BAR =====
(function initProgressBar() {
  const bar = document.createElement('div');
  bar.id = 'scroll-progress';
  document.body.appendChild(bar);
  window.addEventListener('scroll', () => {
    const scrollTop = window.pageYOffset;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.width = `${(scrollTop / docHeight) * 100}%`;
  });
})();

// ===== "ORDER NOW" HERO BUTTON: WIGGLE AFTER DELAY =====
(function delayedWiggle() {
  setTimeout(() => {
    const btn = document.querySelector('.hero-buttons .btn-secondary');
    if (btn) {
      btn.classList.add('wiggle');
      setTimeout(() => btn.classList.remove('wiggle'), 1000);
    }
  }, 3500);
})();