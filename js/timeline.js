/* ============================================================
   JetLag Planner — Timeline Renderer
   ============================================================ */

(function() {

  /**
   * Render the sleep recommendation timeline
   * @param {string} containerId - ID of the timeline container
   * @param {Object} result - Result from JetLagCalculator.calculateSleep()
   * @param {Object} tripInfo - Trip information for labels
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

  window.JetLagTimeline = { renderTimeline, renderSummaryCards, renderTips };
})();
