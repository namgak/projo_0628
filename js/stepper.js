/* ============================================================
   JetLag Planner — Stepper UI Controller
   ============================================================ */

(function() {
  const STEPS = [
    { id: 'dep-country', title: '출발 국가', desc: '어디서 출발하시나요?', icon: '🌍', group: 'departure' },
    { id: 'dep-city', title: '출발 도시', desc: '출발 도시를 선택하세요', icon: '🏙️', group: 'departure' },
    { id: 'dep-date', title: '출발 날짜', desc: '출발 날짜를 선택하세요', icon: '📅', group: 'departure' },
    { id: 'dep-time', title: '출발 시간', desc: '비행기 출발 시간을 선택하세요', icon: '🕐', group: 'departure' },
    { id: 'arr-country', title: '도착 국가', desc: '어디로 향하시나요?', icon: '🌏', group: 'arrival' },
    { id: 'arr-city', title: '도착 도시', desc: '도착 도시를 선택하세요', icon: '🏙️', group: 'arrival' },
    { id: 'arr-date', title: '도착 날짜', desc: '도착 날짜를 선택하세요', icon: '📅', group: 'arrival' },
    { id: 'arr-time', title: '도착 시간', desc: '비행기 도착 시간을 선택하세요', icon: '🕐', group: 'arrival' },
    { id: 'activity', title: '도착 후 활동 계획', desc: '도착 후 언제부터 활동을 시작하실 건가요?', icon: '🎯', group: 'activity' },
  ];

  let currentStep = 0;
  let selections = {
    depCountry: null,
    depCity: null,
    depDate: null,
    depHour: null,
    depMinute: null,
    arrCountry: null,
    arrCity: null,
    arrDate: null,
    arrHour: null,
    arrMinute: null,
    activityType: null,
    activityDelay: 2
  };

  let calendarInstance = null;

  function initStepper() {
    renderProgress();
    renderStep();
  }

  function renderProgress() {
    const container = document.getElementById('stepperProgress');
    if (!container) return;

    let html = '';
    STEPS.forEach((step, i) => {
      const dotClass = i < currentStep ? 'completed' : (i === currentStep ? 'active' : '');
      html += `<div class="stepper__dot ${dotClass}"></div>`;
      if (i < STEPS.length - 1) {
        const lineClass = i < currentStep ? 'completed' : '';
        html += `<div class="stepper__line ${lineClass}"></div>`;
      }
    });
    container.innerHTML = html;
  }

  function renderStep() {
    const content = document.getElementById('stepperContent');
    if (!content) return;

    const step = STEPS[currentStep];

    let bodyHTML = '';
    switch (step.id) {
      case 'dep-country':
      case 'arr-country':
        bodyHTML = renderCountrySelector(step.id === 'dep-country' ? 'dep' : 'arr');
        break;
      case 'dep-city':
      case 'arr-city':
        bodyHTML = renderCitySelector(step.id === 'dep-city' ? 'dep' : 'arr');
        break;
      case 'dep-date':
      case 'arr-date':
        bodyHTML = `<div id="calendarContainer"></div>`;
        break;
      case 'dep-time':
      case 'arr-time':
        bodyHTML = renderTimePicker(step.id === 'dep-time' ? 'dep' : 'arr');
        break;
      case 'activity':
        bodyHTML = renderActivityPlanner();
        break;
    }

    // Selected info badge
    let selectedBadge = '';
    if (step.group === 'departure' && selections.depCountry) {
      const parts = [`${selections.depCountry.flag} ${selections.depCountry.name}`];
      if (selections.depCity) parts.push(selections.depCity.name);
      if (selections.depDate) parts.push(formatDateKR(selections.depDate));
      selectedBadge = `<div class="selected-info">${parts.join(' › ')}</div>`;
    } else if (step.group === 'arrival' && selections.arrCountry) {
      const parts = [`${selections.arrCountry.flag} ${selections.arrCountry.name}`];
      if (selections.arrCity) parts.push(selections.arrCity.name);
      if (selections.arrDate) parts.push(formatDateKR(selections.arrDate));
      selectedBadge = `<div class="selected-info">${parts.join(' › ')}</div>`;
    }

    content.innerHTML = `
      <div class="stepper__step active">
        <div class="stepper__step-header">
          <div class="stepper__step-number">${step.icon}</div>
          <div class="stepper__step-title">${step.title}</div>
          <div class="stepper__step-desc">${step.desc}</div>
          ${selectedBadge}
        </div>
        <div class="stepper__body">
          ${bodyHTML}
        </div>
        <div class="stepper__actions">
          <button class="btn btn--ghost" id="stepPrev" ${currentStep === 0 ? 'style="visibility:hidden"' : ''}>
            ← 이전
          </button>
          <span style="font-size: var(--text-sm); color: var(--color-text-muted);">
            ${currentStep + 1} / ${STEPS.length}
          </span>
          ${currentStep === STEPS.length - 1 ?
            `<button class="btn btn--primary" id="stepSubmit">추천받기 ✨</button>` :
            `<button class="btn btn--primary" id="stepNext" ${!isStepValid() ? 'disabled style="opacity:0.5; cursor:not-allowed"' : ''}>
              다음 →
            </button>`
          }
        </div>
      </div>
    `;

    // Bind navigation
    const prevBtn = document.getElementById('stepPrev');
    const nextBtn = document.getElementById('stepNext');
    const submitBtn = document.getElementById('stepSubmit');

    if (prevBtn) prevBtn.addEventListener('click', prevStep);
    if (nextBtn) nextBtn.addEventListener('click', nextStep);
    if (submitBtn) submitBtn.addEventListener('click', handleSubmit);

    // Post-render setup
    if (step.id === 'dep-date' || step.id === 'arr-date') {
      const isDepart = step.id === 'dep-date';
      calendarInstance = new window.JetLagCalendar('calendarContainer', {
        minDate: null, // Allow selecting any date freely (including past dates)
        onSelect: (date) => {
          if (isDepart) {
            selections.depDate = date;
          } else {
            selections.arrDate = date;
          }
          updateNextButton();
        }
      });
      // Restore selected date if exists
      const existingDate = isDepart ? selections.depDate : selections.arrDate;
      if (existingDate) {
        calendarInstance.currentMonth = existingDate.getMonth();
        calendarInstance.currentYear = existingDate.getFullYear();
        calendarInstance.selectedDate = existingDate;
        calendarInstance.render();
      }
    }

    // Bind selector events
    bindSelectorEvents();
    bindTimePickerEvents();
    bindActivityEvents();
  }

  function renderCountrySelector(type) {
    const data = window.JetLagData;
    const selected = type === 'dep' ? selections.depCountry : selections.arrCountry;

    let listHTML = '';
    for (const [regionKey, region] of Object.entries(data.COUNTRIES_DATA)) {
      listHTML += `<div class="selector__group-title">${region.label}</div>`;
      for (const country of region.countries) {
        const isSelected = selected && selected.id === country.id;
        listHTML += `
          <div class="selector__item ${isSelected ? 'selected' : ''}" data-country-id="${country.id}" data-type="${type}">
            <span class="selector__item-flag">${country.flag}</span>
            <span class="selector__item-name">${country.name}</span>
            <span class="selector__item-utc">${data.formatUTC(country.utc)}</span>
            <span class="selector__item-check">✓</span>
          </div>
        `;
      }
    }

    return `
      <div class="selector">
        <div class="selector__search">
          <span class="selector__search-icon">🔍</span>
          <input type="text" class="selector__search-input" id="countrySearch" placeholder="국가 검색..." autocomplete="off">
        </div>
        <div class="selector__list" id="countryList">
          ${listHTML}
        </div>
      </div>
    `;
  }

  function renderCitySelector(type) {
    const data = window.JetLagData;
    const country = type === 'dep' ? selections.depCountry : selections.arrCountry;
    const selected = type === 'dep' ? selections.depCity : selections.arrCity;

    if (!country) return '<p style="text-align:center;color:var(--color-text-muted);">먼저 국가를 선택해주세요.</p>';

    const cities = data.getCities(country.id);
    let listHTML = '';
    for (const city of cities) {
      const isSelected = selected && selected.id === city.id;
      listHTML += `
        <div class="selector__item ${isSelected ? 'selected' : ''}" data-city-id="${city.id}" data-type="${type}">
          <span class="selector__item-name">${city.name}</span>
          <span class="selector__item-utc">${data.formatUTC(city.utc)}</span>
          <span class="selector__item-check">✓</span>
        </div>
      `;
    }

    return `
      <div class="selector">
        <div class="selector__list" id="cityList" style="max-height: 280px;">
          ${listHTML}
        </div>
      </div>
    `;
  }

  function renderTimePicker(type) {
    const selectedH = type === 'dep' ? selections.depHour : selections.arrHour;
    const selectedM = type === 'dep' ? selections.depMinute : selections.arrMinute;

    let hoursHTML = '';
    for (let h = 0; h < 24; h++) {
      const isSelected = selectedH === h;
      hoursHTML += `<div class="time-picker__option ${isSelected ? 'selected' : ''}" data-hour="${h}" data-type="${type}">${h.toString().padStart(2, '0')}</div>`;
    }

    let minutesHTML = '';
    for (let m = 0; m < 60; m += 5) {
      const isSelected = selectedM === m;
      minutesHTML += `<div class="time-picker__option ${isSelected ? 'selected' : ''}" data-minute="${m}" data-type="${type}">${m.toString().padStart(2, '0')}</div>`;
    }

    return `
      <div class="time-picker">
        <div class="time-picker__column">
          <div class="time-picker__label">시</div>
          <div class="time-picker__scroll" id="hourScroll">
            ${hoursHTML}
          </div>
        </div>
        <div class="time-picker__separator">:</div>
        <div class="time-picker__column">
          <div class="time-picker__label">분</div>
          <div class="time-picker__scroll" id="minuteScroll">
            ${minutesHTML}
          </div>
        </div>
      </div>
    `;
  }

  function renderActivityPlanner() {
    const selected = selections.activityType;

    return `
      <div class="activity-planner">
        <div class="activity-option ${selected === 'immediate' ? 'selected' : ''}" data-activity="immediate">
          <div class="activity-option__radio"></div>
          <div class="activity-option__icon">⚡</div>
          <div class="activity-option__text">
            <div class="activity-option__title">도착 후 바로 활동</div>
            <div class="activity-option__desc">공항 도착 직후 바로 관광/업무를 시작합니다</div>
          </div>
        </div>

        <div class="activity-option ${selected === 'delayed' ? 'selected' : ''}" data-activity="delayed">
          <div class="activity-option__radio"></div>
          <div class="activity-option__icon">⏳</div>
          <div class="activity-option__text">
            <div class="activity-option__title">일정 시간 후 활동</div>
            <div class="activity-option__desc">호텔 체크인 등 준비 후 활동을 시작합니다</div>
          </div>
        </div>

        ${selected === 'delayed' ? `
        <div class="activity-hours">
          <span>도착 후</span>
          <input type="number" class="activity-hours__input" id="activityDelayInput" value="${selections.activityDelay}" min="1" max="12">
          <span>시간 후 활동 시작</span>
        </div>
        ` : ''}

        <div class="activity-option ${selected === 'rest' ? 'selected' : ''}" data-activity="rest">
          <div class="activity-option__radio"></div>
          <div class="activity-option__icon">😴</div>
          <div class="activity-option__text">
            <div class="activity-option__title">충분히 휴식 후 활동</div>
            <div class="activity-option__desc">도착 후 숙소에서 충분히 쉰 다음 활동합니다</div>
          </div>
        </div>
      </div>
    `;
  }

  function bindSelectorEvents() {
    // Country search
    const searchInput = document.getElementById('countrySearch');
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        const query = e.target.value.toLowerCase();
        const items = document.querySelectorAll('#countryList .selector__item');
        const groups = document.querySelectorAll('#countryList .selector__group-title');

        items.forEach(item => {
          const name = item.querySelector('.selector__item-name').textContent.toLowerCase();
          item.style.display = name.includes(query) ? '' : 'none';
        });

        // Hide empty groups
        groups.forEach(group => {
          let nextEl = group.nextElementSibling;
          let hasVisible = false;
          while (nextEl && !nextEl.classList.contains('selector__group-title')) {
            if (nextEl.style.display !== 'none') hasVisible = true;
            nextEl = nextEl.nextElementSibling;
          }
          group.style.display = hasVisible ? '' : 'none';
        });
      });

      // Auto focus search
      setTimeout(() => searchInput.focus(), 100);
    }

    // Country select
    document.querySelectorAll('.selector__item[data-country-id]').forEach(item => {
      item.addEventListener('click', () => {
        const type = item.dataset.type;
        const countryId = item.dataset.countryId;
        const data = window.JetLagData;
        const allCountries = data.getAllCountries();
        const country = allCountries.find(c => c.id === countryId);

        if (type === 'dep') {
          selections.depCountry = country;
          selections.depCity = null; // Reset city when country changes
        } else {
          selections.arrCountry = country;
          selections.arrCity = null;
        }

        // Visual feedback
        document.querySelectorAll('.selector__item[data-country-id]').forEach(el => el.classList.remove('selected'));
        item.classList.add('selected');

        updateNextButton();

        // Auto advance after short delay
        setTimeout(() => nextStep(), 300);
      });
    });

    // City select
    document.querySelectorAll('.selector__item[data-city-id]').forEach(item => {
      item.addEventListener('click', () => {
        const type = item.dataset.type;
        const cityId = item.dataset.cityId;
        const country = type === 'dep' ? selections.depCountry : selections.arrCountry;
        const data = window.JetLagData;
        const cities = data.getCities(country.id);
        const city = cities.find(c => c.id === cityId);

        if (type === 'dep') {
          selections.depCity = city;
        } else {
          selections.arrCity = city;
        }

        document.querySelectorAll('.selector__item[data-city-id]').forEach(el => el.classList.remove('selected'));
        item.classList.add('selected');

        updateNextButton();
        setTimeout(() => nextStep(), 300);
      });
    });
  }

  function bindTimePickerEvents() {
    // Hour select — scoped to hour column only
    const hourScroll = document.getElementById('hourScroll');
    if (hourScroll) {
      hourScroll.querySelectorAll('.time-picker__option[data-hour]').forEach(option => {
        option.addEventListener('click', () => {
          const type = option.dataset.type;
          const hour = parseInt(option.dataset.hour);

          if (type === 'dep') {
            selections.depHour = hour;
          } else {
            selections.arrHour = hour;
          }

          // Only clear hour selections (not minute)
          hourScroll.querySelectorAll('.time-picker__option').forEach(el => el.classList.remove('selected'));
          option.classList.add('selected');
          updateNextButton();
        });
      });
    }

    // Minute select — scoped to minute column only
    const minuteScroll = document.getElementById('minuteScroll');
    if (minuteScroll) {
      minuteScroll.querySelectorAll('.time-picker__option[data-minute]').forEach(option => {
        option.addEventListener('click', () => {
          const type = option.dataset.type;
          const minute = parseInt(option.dataset.minute);

          if (type === 'dep') {
            selections.depMinute = minute;
          } else {
            selections.arrMinute = minute;
          }

          // Only clear minute selections (not hour)
          minuteScroll.querySelectorAll('.time-picker__option').forEach(el => el.classList.remove('selected'));
          option.classList.add('selected');
          updateNextButton();
        });
      });
    }

    // Scroll to selected
    ['hourScroll', 'minuteScroll'].forEach(id => {
      const scroll = document.getElementById(id);
      if (scroll) {
        const selected = scroll.querySelector('.selected');
        if (selected) {
          selected.scrollIntoView({ block: 'center', behavior: 'instant' });
        }
      }
    });
  }

  function bindActivityEvents() {
    document.querySelectorAll('.activity-option').forEach(option => {
      option.addEventListener('click', () => {
        const type = option.dataset.activity;
        selections.activityType = type;
        renderStep(); // Re-render to show/hide delay input
      });
    });

    const delayInput = document.getElementById('activityDelayInput');
    if (delayInput) {
      delayInput.addEventListener('change', (e) => {
        selections.activityDelay = parseInt(e.target.value) || 2;
      });
    }
  }

  function isStepValid() {
    const step = STEPS[currentStep];
    switch (step.id) {
      case 'dep-country': return !!selections.depCountry;
      case 'dep-city': return !!selections.depCity;
      case 'dep-date': return !!selections.depDate;
      case 'dep-time': return selections.depHour !== null && selections.depMinute !== null;
      case 'arr-country': return !!selections.arrCountry;
      case 'arr-city': return !!selections.arrCity;
      case 'arr-date': return !!selections.arrDate;
      case 'arr-time': return selections.arrHour !== null && selections.arrMinute !== null;
      case 'activity': return !!selections.activityType;
      default: return false;
    }
  }

  function updateNextButton() {
    const nextBtn = document.getElementById('stepNext');
    const submitBtn = document.getElementById('stepSubmit');
    const btn = nextBtn || submitBtn;
    if (!btn) return;

    if (isStepValid()) {
      btn.disabled = false;
      btn.style.opacity = '1';
      btn.style.cursor = 'pointer';
    } else {
      btn.disabled = true;
      btn.style.opacity = '0.5';
      btn.style.cursor = 'not-allowed';
    }
  }

  function nextStep() {
    if (!isStepValid()) return;
    if (currentStep < STEPS.length - 1) {
      currentStep++;
      renderProgress();
      renderStep();
    }
  }

  function prevStep() {
    if (currentStep > 0) {
      currentStep--;
      renderProgress();
      renderStep();
    }
  }

  function handleSubmit() {
    if (!isStepValid()) return;

    const result = window.JetLagCalculator.calculateSleep({
      departureUTC: selections.depCity.utc,
      arrivalUTC: selections.arrCity.utc,
      departureDate: selections.depDate,
      departureHour: selections.depHour,
      departureMinute: selections.depMinute,
      arrivalDate: selections.arrDate,
      arrivalHour: selections.arrHour,
      arrivalMinute: selections.arrMinute,
      activityType: selections.activityType,
      activityDelay: selections.activityDelay
    });

    const tripInfo = {
      departureCity: selections.depCity.name,
      arrivalCity: selections.arrCity.name,
      departureUTC: selections.depCity.utc,
      arrivalUTC: selections.arrCity.utc,
      departureCountry: selections.depCountry.name,
      arrivalCountry: selections.arrCountry.name,
    };

    showResults(result, tripInfo);
  }

  function showResults(result, tripInfo) {
    window.lastCalculatedResult = result;
    // Show result section
    const resultSection = document.getElementById('sectionResult');
    if (resultSection) {
      resultSection.classList.add('active');
      resultSection.style.display = 'flex';
    }

    // Update result header
    const resultSubtitle = resultSection?.querySelector('.result__subtitle');
    if (resultSubtitle) {
      resultSubtitle.textContent = `${tripInfo.departureCity} → ${tripInfo.arrivalCity} | 시차 ${result.timezoneDiff >= 0 ? '+' : ''}${result.timezoneDiff}시간 | 비행 ${result.flightDurationHours}시간`;
    }

    // Render components
    window.JetLagTimeline.renderSummaryCards('resultSummary', result);
    window.JetLagTimeline.renderTimeline('resultTimeline', result, tripInfo);
    window.JetLagTimeline.renderSleepGuides('sleepGuidesGrid', result);
    window.JetLagTimeline.drawSleepCycleGraph('sleepGraph', result);
    window.JetLagTimeline.startCountdown(result);
    window.JetLagTimeline.renderTips('resultTips', result.recommendations);

    // Scroll to result section
    setTimeout(() => {
      resultSection.scrollIntoView({ behavior: 'smooth' });
    }, 300);
  }

  function resetStepper() {
    currentStep = 0;
    selections = {
      depCountry: null, depCity: null, depDate: null, depHour: null, depMinute: null,
      arrCountry: null, arrCity: null, arrDate: null, arrHour: null, arrMinute: null,
      activityType: null, activityDelay: 2
    };
    renderProgress();
    renderStep();

    if (window.jetLagCountdownInterval) {
      clearInterval(window.jetLagCountdownInterval);
    }

    const resultSection = document.getElementById('sectionResult');
    if (resultSection) {
      resultSection.classList.remove('active');
      resultSection.style.display = 'none';
    }
  }

  function formatDateKR(date) {
    if (!date) return '';
    return `${date.getMonth() + 1}/${date.getDate()}`;
  }

  // Export
  window.JetLagStepper = { initStepper, resetStepper };
})();
