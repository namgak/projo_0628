/* ============================================================
   JetLag Planner — Scroll Animations
   ============================================================ */

(function() {
  let airplaneTriggered = false;
  let heroObserver = null;

  function initAnimations() {
    setupScrollAnimations();
    setupAirplaneAnimation();
    setupHeaderScroll();
    setupRevealAnimations();
    setupBackgroundDecorations();
  }

  /* --- Dynamic Background Decorations --- */
  function setupBackgroundDecorations() {
    const sections = ['sectionAbout', 'sectionInput', 'sectionResult'];
    const emojis = ['🌙', '⭐', '✨', '💤', '☁️', '✈️'];

    sections.forEach(id => {
      const section = document.getElementById(id);
      if (!section) return;

      // Create container if not exists
      let bg = section.querySelector('.bg-decorations');
      if (!bg) {
        bg = document.createElement('div');
        bg.className = 'bg-decorations';
        section.appendChild(bg);
      }

      // Generate 8-12 floating background emojis per section
      const count = 10;
      for (let i = 0; i < count; i++) {
        const el = document.createElement('div');
        el.className = 'floating-particle';
        
        // Random emoji
        el.textContent = emojis[Math.floor(Math.random() * emojis.length)];
        
        // Random position
        el.style.left = `${5 + Math.random() * 90}%`;
        el.style.top = `${5 + Math.random() * 90}%`;
        
        // Random opacity and size
        el.style.opacity = `${0.03 + Math.random() * 0.08}`; // subtle
        el.style.fontSize = `${1.2 + Math.random() * 1.5}rem`;
        
        // Random animation duration and delay
        const duration = 20 + Math.random() * 20; // 20s to 40s
        const delay = -Math.random() * 20; // start immediately
        el.style.animation = `float ${duration}s linear infinite`;
        el.style.animationDelay = `${delay}s`;

        bg.appendChild(el);
      }
    });
  }

  /* --- Airplane Animation --- */
  function setupAirplaneAnimation() {
    const heroSection = document.getElementById('sectionHero');
    const airplane = document.getElementById('airplane');

    if (!heroSection || !airplane) return;

    // Observe when hero section is being scrolled away
    heroObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting && !airplaneTriggered) {
          triggerAirplaneAnimation();
        }
        if (entry.isIntersecting && entry.intersectionRatio > 0.8) {
          // Reset when scrolling back to hero
          resetAirplaneAnimation();
        }
      });
    }, { threshold: [0, 0.2, 0.8, 1] });

    heroObserver.observe(heroSection);
  }

  function triggerAirplaneAnimation() {
    airplaneTriggered = true;
    const airplane = document.getElementById('airplane');
    const animArea = document.querySelector('.hero__animation-area');

    if (!airplane || !animArea) return;

    // Start airplane flying
    airplane.classList.add('flying');

    // Create trail dots
    createTrailDots(animArea);

    // After airplane passes, show sleep elements
    setTimeout(() => {
      createSleepElements(animArea);
    }, 1200);
  }

  function resetAirplaneAnimation() {
    airplaneTriggered = false;
    const airplane = document.getElementById('airplane');
    const animArea = document.querySelector('.hero__animation-area');

    if (airplane) {
      airplane.classList.remove('flying');
      airplane.style.left = '-80px';
      airplane.style.opacity = '0';
    }

    // Remove trail dots and sleep elements
    if (animArea) {
      animArea.querySelectorAll('.trail-dash, .sleep-element').forEach(el => el.remove());
    }
  }

  function createTrailDots(container) {
    const dotCount = 20;
    const containerRect = container.getBoundingClientRect();

    for (let i = 0; i < dotCount; i++) {
      const dot = document.createElement('div');
      dot.className = 'trail-dash';

      // Position along the flight path
      const progress = i / dotCount;
      const x = progress * containerRect.width;
      const y = containerRect.height * (0.55 - progress * 0.25); // Curved path

      dot.style.left = `${x}px`;
      dot.style.top = `${y}px`;
      dot.style.animationDelay = `${i * 0.08}s`;

      container.appendChild(dot);

      // Remove after animation
      setTimeout(() => {
        dot.style.transition = 'opacity 0.5s ease-out';
        dot.style.opacity = '0';
        setTimeout(() => dot.remove(), 500);
      }, 1500 + i * 80);
    }
  }

  function createSleepElements(container) {
    const elements = [
      { emoji: '🌙', x: '35%', y: '30%', cls: 'moon', delay: 0, size: '3rem' },
      { emoji: '⭐', x: '25%', y: '20%', cls: 'star', delay: 0.2, size: '1.5rem' },
      { emoji: '⭐', x: '50%', y: '15%', cls: 'star', delay: 0.4, size: '1.2rem' },
      { emoji: '✨', x: '60%', y: '25%', cls: 'star', delay: 0.3, size: '1.8rem' },
      { emoji: '💤', x: '45%', y: '38%', cls: 'zzz', delay: 0.5, size: '2.2rem' },
      { emoji: '⭐', x: '70%', y: '18%', cls: 'star', delay: 0.6, size: '1rem' },
      { emoji: '✨', x: '30%', y: '40%', cls: 'star', delay: 0.7, size: '1.3rem' },
    ];

    elements.forEach(({ emoji, x, y, cls, delay, size }) => {
      const el = document.createElement('div');
      el.className = `sleep-element ${cls}`;
      el.textContent = emoji;
      el.style.left = x;
      el.style.top = y;
      el.style.fontSize = size;
      el.style.animationDelay = `${delay}s`;
      container.appendChild(el);
    });
  }

  /* --- Header scroll effect --- */
  function setupHeaderScroll() {
    const header = document.querySelector('.header');
    const pageWrapper = document.querySelector('.page-wrapper');

    if (!header || !pageWrapper) return;

    pageWrapper.addEventListener('scroll', () => {
      if (pageWrapper.scrollTop > 50) {
        header.classList.add('scrolled');
      } else {
        header.classList.remove('scrolled');
      }
    });
  }

  /* --- Reveal on scroll --- */
  function setupRevealAnimations() {
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -50px 0px' });

    document.querySelectorAll('.reveal, .reveal--scale').forEach(el => {
      revealObserver.observe(el);
    });
  }

  /* --- Smooth scroll navigation --- */
  function setupScrollAnimations() {
    // Scroll indicator click
    const scrollIndicator = document.getElementById('scrollIndicator');
    if (scrollIndicator) {
      scrollIndicator.addEventListener('click', () => {
        const aboutSection = document.getElementById('sectionAbout');
        if (aboutSection) {
          aboutSection.scrollIntoView({ behavior: 'smooth' });
        }
      });
    }

    // CTA button
    const ctaBtn = document.getElementById('ctaStart');
    if (ctaBtn) {
      ctaBtn.addEventListener('click', () => {
        const inputSection = document.getElementById('sectionInput');
        if (inputSection) {
          inputSection.scrollIntoView({ behavior: 'smooth' });
        }
      });
    }

    // About start button
    const aboutStartBtn = document.getElementById('aboutStart');
    if (aboutStartBtn) {
      aboutStartBtn.addEventListener('click', () => {
        const inputSection = document.getElementById('sectionInput');
        if (inputSection) {
          inputSection.scrollIntoView({ behavior: 'smooth' });
        }
      });
    }
  }

  // Export
  window.JetLagAnimation = { initAnimations };
})();
