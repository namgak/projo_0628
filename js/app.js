/* ============================================================
   JetLag Planner — App Initialization
   ============================================================ */

(function() {
  document.addEventListener('DOMContentLoaded', () => {
    // 1. Initialize theme
    window.JetLagTheme.initTheme();

    // 2. Initialize stepper
    window.JetLagStepper.initStepper();

    // 3. Initialize animations
    window.JetLagAnimation.initAnimations();

    // 4. Setup reset button
    const resetBtn = document.getElementById('resetBtn');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        window.JetLagStepper.resetStepper();
        const inputSection = document.getElementById('sectionInput');
        if (inputSection) {
          inputSection.scrollIntoView({ behavior: 'smooth' });
        }
      });
    }

    // 5. Login form (non-functional, UI only)
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
      loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const email = document.getElementById('loginEmail')?.value;
        if (email) {
          alert('현재 로그인 기능은 준비 중입니다. 🚀\n바로 서비스를 이용해보세요!');
        }
      });
    }

    // 6. Footer year
    const yearEl = document.getElementById('currentYear');
    if (yearEl) {
      yearEl.textContent = new Date().getFullYear();
    }

    // 7. Redraw sleep graph on theme change
    window.addEventListener('themeChanged', () => {
      if (window.lastCalculatedResult && document.getElementById('sectionResult').classList.contains('active')) {
        window.JetLagTimeline.drawSleepCycleGraph('sleepGraph', window.lastCalculatedResult);
      }
    });

    console.log('✈️ JetLag Planner initialized successfully!');
  });
})();
