/* ============================================================
   JetLag Planner — Timeline, Graph & Countdown Renderer
   ============================================================ */

(function() {

  /**
   * Render the sleep recommendation timeline
   */
  function renderTimeline(containerId, result, tripInfo) {
    const container = document.getElementById(containerId);
    if (!container) return;

    const { formatTime, normalizeHour } = window.JetLagCalculator;

    // Calculate positions on the timeline
    const depHour = result.departure.hour + result.departure.minute / 60;
    const arrHour = result.arrival.hour + result.arrival.minute / 60;
    const flightHours = result.flightDurationHours;

    // Sleep period calculation
    const sleepPeriod = result.sleepPeriods[0];
    let sleepStartOnTimeline, sleepEndOnTimeline;

    if (sleepPeriod) {
      const sleepStartH = sleepPeriod.startHour + sleepPeriod.startMinute / 60;
      const sleepEndH = normalizeHour(sleepStartH + sleepPeriod.durationHours);

      // Calculate sleep position relative to flight timeline
      if (sleepPeriod.type === 'flight_sleep') {
        // Flight sleep - positioned within flight bar
        const sleepOffsetFromDep = sleepStartH >= depHour ?
          sleepStartH - depHour :
          (24 - depHour) + sleepStartH;
        sleepStartOnTimeline = (sleepOffsetFromDep / flightHours) * 100;
        sleepEndOnTimeline = ((sleepOffsetFromDep + sleepPeriod.durationHours) / flightHours) * 100;
      } else {
        // Pre-departure sleep - show before the timeline
        sleepStartOnTimeline = -15;
        sleepEndOnTimeline = 5;
      }
    }

    // Clamp percentages
    sleepStartOnTimeline = Math.max(0, Math.min(100, sleepStartOnTimeline || 0));
    sleepEndOnTimeline = Math.max(0, Math.min(100, sleepEndOnTimeline || 0));
    const sleepWidth = Math.max(10, sleepEndOnTimeline - sleepStartOnTimeline);

    const html = `
      <div class="timeline">
        <!-- Timeline bar -->
        <div class="timeline__bar">
          <!-- Sleep zone -->
          ${sleepPeriod ? `
          <div class="timeline__sleep-zone" style="left: ${sleepStartOnTimeline}%; width: ${sleepWidth}%;">
            <div class="timeline__sleep-label">
              🌙 ${sleepPeriod.label} (${sleepPeriod.durationHours}시간)
            </div>
          </div>` : ''}

          <!-- Departure marker -->
          <div class="timeline__marker" style="left: 0%;">
            <div class="timeline__marker-icon">✈️</div>
            <div class="timeline__marker-dot" style="background: var(--color-primary);"></div>
            <div class="timeline__marker-label">
              <div class="timeline__marker-time">${formatTime(result.departure.hour, result.departure.minute)}</div>
              <div class="timeline__marker-desc">출발</div>
            </div>
          </div>

          <!-- Mid-flight marker -->
          <div class="timeline__marker" style="left: 50%;">
            <div class="timeline__marker-icon">${sleepPeriod && sleepPeriod.type === 'flight_sleep' ? '💤' : '🛫'}</div>
            <div class="timeline__marker-dot" style="background: var(--color-accent-purple);"></div>
            <div class="timeline__marker-label">
              <div class="timeline__marker-time">${formatTime(normalizeHour(depHour + flightHours / 2), 0)}</div>
              <div class="timeline__marker-desc">비행 중</div>
            </div>
          </div>

          <!-- Arrival marker -->
          <div class="timeline__marker" style="left: 100%;">
            <div class="timeline__marker-icon">🛬</div>
            <div class="timeline__marker-dot" style="background: var(--color-success);"></div>
            <div class="timeline__marker-label">
              <div class="timeline__marker-time">${formatTime(result.arrival.hour, result.arrival.minute)}</div>
              <div class="timeline__marker-desc">도착</div>
            </div>
          </div>
        </div>

        <!-- Timezone comparison -->
        <div class="timeline__zones">
          <div class="timeline__zone">
            <div class="timeline__zone-label">출발지 시간</div>
            <div class="timeline__zone-time">
              ${tripInfo.departureCity} · UTC${result.timezoneDiff >= 0 ? '+' : ''}${tripInfo.departureUTC > 0 ? '+' : ''}${tripInfo.departureUTC}
            </div>
          </div>
          <div class="timeline__zone" style="text-align: right;">
            <div class="timeline__zone-label">도착지 시간</div>
            <div class="timeline__zone-time">
              ${tripInfo.arrivalCity} · UTC${tripInfo.arrivalUTC > 0 ? '+' : ''}${tripInfo.arrivalUTC}
            </div>
          </div>
        </div>
      </div>
    `;

    container.innerHTML = html;

    // Animate timeline elements
    requestAnimationFrame(() => {
      const bar = container.querySelector('.timeline__bar');
      const markers = container.querySelectorAll('.timeline__marker');
      const sleepZone = container.querySelector('.timeline__sleep-zone');

      if (bar) {
        bar.style.animation = 'drawLine 1s ease-out forwards';
      }

      markers.forEach((marker, i) => {
        marker.style.opacity = '0';
        marker.style.transform = 'translateX(-50%) translateY(10px)';
        setTimeout(() => {
          marker.style.transition = 'all 0.5s ease-out';
          marker.style.opacity = '1';
          marker.style.transform = 'translateX(-50%) translateY(0)';
        }, 400 + i * 200);
      });

      if (sleepZone) {
        sleepZone.style.opacity = '0';
        sleepZone.style.transform = 'scaleX(0)';
        setTimeout(() => {
          sleepZone.style.transition = 'all 0.6s cubic-bezier(0.175, 0.885, 0.32, 1.275)';
          sleepZone.style.opacity = '0.7';
          sleepZone.style.transform = 'scaleX(1)';
        }, 800);
      }
    });
  }

  /**
   * Render summary cards above the timeline
   */
  function renderSummaryCards(containerId, result) {
    const container = document.getElementById(containerId);
    if (!container) return;

    const { formatTime } = window.JetLagCalculator;

    const cards = [
      {
        icon: '🌙',
        label: '추천 취침 시간',
        value: formatTime(result.targetSleepStart.departureTZ.hour, result.targetSleepStart.departureTZ.minute)
      },
      {
        icon: '⏰',
        label: '추천 기상 시간',
        value: formatTime(result.targetWake.arrivalTZ.hour, result.targetWake.arrivalTZ.minute) + ' (현지)'
      },
      {
        icon: '✈️',
        label: '비행 시간',
        value: `${result.flightDurationHours}시간`
      }
    ];

    container.innerHTML = cards.map(card => `
      <div class="result__summary-card reveal--scale">
        <div class="result__summary-icon">${card.icon}</div>
        <div class="result__summary-label">${card.label}</div>
        <div class="result__summary-value">${card.value}</div>
      </div>
    `).join('');

    // Animate cards
    requestAnimationFrame(() => {
      container.querySelectorAll('.reveal--scale').forEach((el, i) => {
        setTimeout(() => el.classList.add('visible'), i * 150);
      });
    });
  }

  /**
   * Render tips section
   */
  function renderTips(containerId, recommendations) {
    const container = document.getElementById(containerId);
    if (!container) return;

    container.innerHTML = `
      <div class="result__tips">
        <div class="result__tips-title">💡 시차 적응 팁</div>
        <div class="result__tips-list">
          ${recommendations.map(tip => `<div class="result__tips-item">${tip}</div>`).join('')}
        </div>
      </div>
    `;
  }

  /**
   * Render detailed Sleep Guide Cards
   */
  function renderSleepGuides(containerId, result) {
    const container = document.getElementById(containerId);
    if (!container) return;

    const pre = result.preDepartureGuide;
    const inflight = result.inFlightGuide;

    let html = '';

    if (pre) {
      html += `
        <div class="guide-card reveal--scale visible">
          <div class="guide-card__header">
            <span class="guide-card__icon">🏠</span>
            <h3 class="guide-card__title">출발 전 수면 가이드</h3>
          </div>
          <div class="guide-card__body">
            <div class="guide-card__item">
              <span class="guide-card__label">권장 취침 시간</span>
              <span class="guide-card__value text-primary">${pre.bedtime}</span>
            </div>
            <div class="guide-card__item">
              <span class="guide-card__label">권장 기상 시간</span>
              <span class="guide-card__value">${pre.wakeTime}</span>
            </div>
            <div class="guide-card__item">
              <span class="guide-card__label">총 수면 시간</span>
              <span class="guide-card__value">${pre.sleepHours}시간</span>
            </div>
            <p class="guide-card__advice">${pre.advice}</p>
          </div>
        </div>
      `;
    }

    if (inflight && inflight.sleepDuration > 0) {
      html += `
        <div class="guide-card reveal--scale visible">
          <div class="guide-card__header">
            <span class="guide-card__icon">✈️</span>
            <h3 class="guide-card__title">기내 수면 가이드</h3>
          </div>
          <div class="guide-card__body">
            <div class="guide-card__item">
              <span class="guide-card__label">이륙 후 취침 시작</span>
              <span class="guide-card__value text-primary">${inflight.sleepAfterTakeoff}시간 후 (${inflight.sleepStartTime})</span>
            </div>
            <div class="guide-card__item">
              <span class="guide-card__label">기내 수면 시간</span>
              <span class="guide-card__value">${inflight.sleepDuration}시간</span>
            </div>
            <div class="guide-card__item">
              <span class="guide-card__label">착륙 전 기상</span>
              <span class="guide-card__value">${inflight.wakeBeforeLanding}시간 전 (${inflight.wakeUpTime})</span>
            </div>
            <p class="guide-card__advice">${inflight.advice}</p>
          </div>
        </div>
      `;
    } else if (inflight) {
      html += `
        <div class="guide-card reveal--scale visible">
          <div class="guide-card__header">
            <span class="guide-card__icon">✈️</span>
            <h3 class="guide-card__title">기내 수면 가이드</h3>
          </div>
          <div class="guide-card__body">
            <p class="guide-card__advice" style="margin-top: 0; font-weight: 500;">${inflight.advice}</p>
          </div>
        </div>
      `;
    }

    container.innerHTML = html;
  }

  /**
   * Draw the Sleep Cycle Graph on Canvas
   */
  function drawSleepCycleGraph(canvasId, result) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Handle high DPI devices
    const dpr = window.devicePixelRatio || 1;
    const width = canvas.parentElement.clientWidth || 800;
    const height = 320;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = width + 'px';
    canvas.style.height = height + 'px';
    ctx.scale(dpr, dpr);

    const padding = { top: 40, right: 40, bottom: 40, left: 60 };
    const graphWidth = width - padding.left - padding.right;
    const graphHeight = height - padding.top - padding.bottom;

    // Y stages: Awake (4), REM (3), N1 (2), N2 (1), N3 (0)
    const stages = ['N3', 'N2', 'N1', 'REM', '각성'];
    const stageY = (stageValue) => {
      return padding.top + graphHeight * (1 - stageValue / 4);
    };

    const timeX = (t) => {
      return padding.left + graphWidth * (t / 9);
    };

    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    ctx.clearRect(0, 0, width, height);
    
    // Draw Y axis labels & grid lines
    ctx.font = '12px Inter, Pretendard, sans-serif';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    
    stages.forEach((stage, idx) => {
      const y = stageY(idx);
      ctx.fillStyle = isDark ? '#B0BEC5' : '#4A5568';
      ctx.fillText(stage, padding.left - 15, y);

      // Grid line
      ctx.beginPath();
      ctx.strokeStyle = isDark ? 'rgba(255, 255, 255, 0.08)' : '#E2E8F0';
      ctx.lineWidth = 1;
      ctx.moveTo(padding.left, y);
      ctx.lineTo(width - padding.right, y);
      ctx.stroke();
    });

    // Draw X-axis labels at bottom: 0h (이륙), 1.5h, 3h, 4.5h, 6h, 7.5h, 9h
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    const xTicks = [
      { t: 0, label: '0h (이륙)' },
      { t: 1.5, label: '1.5h' },
      { t: 3, label: '3h' },
      { t: 4.5, label: '4.5h' },
      { t: 6, label: '6h' },
      { t: 7.5, label: '7.5h' },
      { t: 9, label: '9h' }
    ];
    xTicks.forEach(tick => {
      const x = timeX(tick.t);
      ctx.fillStyle = isDark ? '#607D8B' : '#A0AEC0';
      ctx.fillText(tick.label, x, height - padding.bottom + 10);
    });

    // Draw top labels for Cycles (1주기, 2주기, ...)
    ctx.textBaseline = 'bottom';
    for (let c = 1; c <= 5; c++) {
      const t = (c - 0.5) * 1.5;
      const x = timeX(t);
      ctx.fillStyle = isDark ? '#B0BEC5' : '#718096';
      ctx.fillText(`${c}주기`, x, padding.top - 10);

      // Draw vertical cycle divider lines
      const lineX = timeX(c * 1.5);
      ctx.beginPath();
      ctx.strokeStyle = isDark ? 'rgba(255, 255, 255, 0.05)' : '#EDF2F7';
      ctx.setLineDash([5, 5]);
      ctx.moveTo(lineX, padding.top - 5);
      ctx.lineTo(lineX, height - padding.bottom);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Draw Recommended Sleep Zone overlay on canvas
    const sleepPeriod = result.sleepPeriods[0];
    if (sleepPeriod) {
      const sleepDuration = sleepPeriod.durationHours;
      const zoneStart = timeX(0);
      const zoneEnd = timeX(sleepDuration);

      ctx.fillStyle = isDark ? 'rgba(92, 148, 189, 0.18)' : 'rgba(92, 148, 189, 0.12)';
      ctx.fillRect(zoneStart, padding.top, zoneEnd - zoneStart, graphHeight);

      // Draw dashed border for zone
      ctx.strokeStyle = '#5C94BD';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([4, 4]);
      
      ctx.beginPath();
      ctx.moveTo(zoneStart, padding.top);
      ctx.lineTo(zoneStart, height - padding.bottom);
      ctx.moveTo(zoneEnd, padding.top);
      ctx.lineTo(zoneEnd, height - padding.bottom);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Draw sleep cycle points
    const points = result.sleepCycleData ? result.sleepCycleData.points : [];
    if (points.length > 0) {
      ctx.beginPath();
      ctx.strokeStyle = '#5C94BD';
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      // Draw smooth line
      points.forEach((pt, idx) => {
        const x = timeX(pt.time);
        const y = stageY(pt.stage);
        if (idx === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
      });
      ctx.stroke();

      // Draw REM points (Blue circles on REM peaks)
      const remPoints = result.sleepCycleData ? result.sleepCycleData.remPoints : [];
      remPoints.forEach(t => {
        const x = timeX(t);
        const y = stageY(3); // REM is index 3

        ctx.beginPath();
        ctx.arc(x, y, 6, 0, 2 * Math.PI);
        ctx.fillStyle = '#1A3E59';
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 2;
        ctx.fill();
        ctx.stroke();
      });
    }
  }

  /**
   * Start bedtime countdown timer
   */
  function startCountdown(result) {
    const banner = document.getElementById('countdownBanner');
    const timerEl = document.getElementById('countdownTimer');
    if (!banner || !timerEl) return;

    if (window.jetLagCountdownInterval) {
      clearInterval(window.jetLagCountdownInterval);
    }

    // Compute exact target Date
    const depDate = result.departureDate ? new Date(result.departureDate) : new Date();
    depDate.setHours(result.departure.hour, result.departure.minute, 0, 0);

    let targetTime;
    if (result.sleepPeriods[0] && result.sleepPeriods[0].type === 'flight_sleep') {
      // Countdown to in-flight sleep
      const inflight = result.inFlightGuide;
      const sleepAfterTakeoff = inflight ? inflight.sleepAfterTakeoff : 1;
      targetTime = depDate.getTime() + (sleepAfterTakeoff * 3600000);
    } else {
      // Countdown to pre-departure sleep
      const bedtimeStr = result.preDepartureGuide ? result.preDepartureGuide.bedtime : '22:00';
      const [h, m] = bedtimeStr.split(':').map(Number);
      
      targetTime = new Date(depDate);
      targetTime.setDate(targetTime.getDate() - 1);
      targetTime.setHours(h, m, 0, 0);

      // If it's already passed, fall back to tonight's bedtime
      if (targetTime.getTime() < Date.now()) {
        targetTime = new Date();
        targetTime.setHours(h, m, 0, 0);
        if (targetTime.getTime() < Date.now()) {
          targetTime.setDate(targetTime.getDate() + 1);
        }
      }
    }

    banner.style.display = 'block';

    function updateTimer() {
      const diff = targetTime - Date.now();
      if (diff <= 0) {
        timerEl.textContent = '지금은 수면 추천 시간입니다! 😴';
        timerEl.style.color = 'var(--color-primary-light)';
        clearInterval(window.jetLagCountdownInterval);
        return;
      }

      const hours = Math.floor(diff / 3600000);
      const minutes = Math.floor((diff % 3600000) / 60000);
      const seconds = Math.floor((diff % 60000) / 1000);

      timerEl.textContent = `${hours.toString().padStart(2, '0')}시간 ${minutes.toString().padStart(2, '0')}분 ${seconds.toString().padStart(2, '0')}초`;
      timerEl.style.color = '';
    }

    updateTimer();
    window.jetLagCountdownInterval = setInterval(updateTimer, 1000);
  }

  window.JetLagTimeline = {
    renderTimeline,
    renderSummaryCards,
    renderTips,
    renderSleepGuides,
    drawSleepCycleGraph,
    startCountdown
  };
})();
