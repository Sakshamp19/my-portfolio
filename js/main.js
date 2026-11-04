/**
 * Linear / Vercel / GetLayers Style Interactions
 * - Dynamic spotlight tracking (flashlight gradient)
 * - Magnetic pull on interactive buttons & nav links
 * - Lightweight data stream canvas in Hero
 * - Clipboard copy interaction
 */
document.addEventListener('DOMContentLoaded', () => {
  initSpotlightTracking();
  initMagneticElements();
  initStreamCanvas();
  initCopyEmail();
  initScrollSpy();
});

/* ========================================================
   SPOTLIGHT TRACKING (FLASHLIGHT GRADIENT)
   ======================================================== */
function initSpotlightTracking() {
  const cards = document.querySelectorAll('.spotlight-card');

  cards.forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      card.style.setProperty('--mouse-x', `${x}px`);
      card.style.setProperty('--mouse-y', `${y}px`);
    });
  });
}

/* ========================================================
   MAGNETIC ELEMENTS (SUBTLE CURSOR ATTRACTION)
   ======================================================== */
function initMagneticElements() {
  if (window.matchMedia('(pointer: coarse)').matches) return;

  const targets = document.querySelectorAll('.magnetic-target');

  targets.forEach(el => {
    el.addEventListener('mousemove', (e) => {
      const rect = el.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;

      const deltaX = (e.clientX - centerX) * 0.25;
      const deltaY = (e.clientY - centerY) * 0.25;

      el.style.transform = `translate3d(${deltaX}px, ${deltaY}px, 0)`;
    });

    el.addEventListener('mouseleave', () => {
      el.style.transform = 'translate3d(0, 0, 0)';
      el.style.transition = 'transform 0.3s cubic-bezier(0.16, 1, 0.3, 1)';
    });

    el.addEventListener('mouseenter', () => {
      el.style.transition = 'none';
    });
  });
}

/* ========================================================
   ABSTRACT DATA STREAM CANVAS (HERO BACKGROUND)
   ======================================================== */
function initStreamCanvas() {
  const canvas = document.getElementById('streamCanvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  let width, height;
  let particles = [];
  let isVisible = true;

  function resize() {
    width = canvas.parentElement.offsetWidth;
    height = canvas.parentElement.offsetHeight;
    canvas.width = width;
    canvas.height = height;
    initParticles();
  }

  function initParticles() {
    particles = [];
    const count = Math.min(32, Math.floor(width / 40));
    for (let i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        speedX: 0.4 + Math.random() * 0.8,
        length: 20 + Math.random() * 40,
        alpha: 0.15 + Math.random() * 0.3,
        color: Math.random() > 0.5 ? '#0070f3' : '#00df8f'
      });
    }
  }

  function draw() {
    ctx.clearRect(0, 0, width, height);

    // Subtle horizontal grid lines
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.02)';
    ctx.lineWidth = 1;
    const step = 60;
    for (let y = 0; y < height; y += step) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }

    // Draw stream packets
    particles.forEach(p => {
      p.x += p.speedX;
      if (p.x > width + p.length) {
        p.x = -p.length;
        p.y = Math.random() * height;
      }

      const grad = ctx.createLinearGradient(p.x, p.y, p.x + p.length, p.y);
      grad.addColorStop(0, 'transparent');
      grad.addColorStop(1, p.color);

      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(p.x + p.length, p.y);
      ctx.strokeStyle = grad;
      ctx.lineWidth = 1.5;
      ctx.stroke();
    });

    if (isVisible) {
      requestAnimationFrame(draw);
    }
  }

  window.addEventListener('resize', resize);
  resize();
  draw();

  const observer = new IntersectionObserver(([entry]) => {
    isVisible = entry.isIntersecting;
    if (isVisible) draw();
  }, { threshold: 0.1 });

  observer.observe(canvas);
}

/* ========================================================
   COPY EMAIL INTERACTION
   ======================================================== */
function initCopyEmail() {
  const btn = document.getElementById('copyEmailBtn');
  if (!btn) return;

  const email = 'sakshamp428@gmail.com';

  btn.addEventListener('click', () => {
    navigator.clipboard.writeText(email).then(() => {
      const orig = btn.innerText;
      btn.innerText = 'Copied!';
      btn.style.color = '#00df8f';
      btn.style.borderColor = '#00df8f';

      setTimeout(() => {
        btn.innerText = orig;
        btn.style.color = '';
        btn.style.borderColor = '';
      }, 2000);
    }).catch(() => {
      window.location.href = `mailto:${email}`;
    });
  });
}

/* ========================================================
   SCROLLSPY FOR GLASS NAV
   ======================================================== */
function initScrollSpy() {
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-link');

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.getAttribute('id');
        navLinks.forEach(link => {
          if (link.getAttribute('href') === `#${id}`) {
            link.classList.add('active');
          } else {
            link.classList.remove('active');
          }
        });
      }
    });
  }, {
    rootMargin: '-30% 0px -60% 0px'
  });

  sections.forEach(s => observer.observe(s));
}
