/* ============================================================
   JetLag Planner — Sleep Calculator
   ============================================================ */

(function() {

  /**
   * Calculate optimal sleep schedule based on travel details
   * 
   * @param {Object} params
   * @param {number} params.departureUTC - Departure city UTC offset
   * @param {number} params.arrivalUTC - Arrival city UTC offset
   * @param {Date} params.departureDate - Departure date
   * @param {number} params.departureHour - Departure hour (0-23)
   * @param {number} params.departureMinute - Departure minute (0-59)
   * @param {Date} params.arrivalDate - Arrival date
   * @param {number} params.arrivalHour - Arrival hour (0-23)
   * @param {number} params.arrivalMinute - Arrival minute (0-59)
   * @param {string} params.activityType - 'immediate' | 'delayed' | 'rest'
   * @param {number} params.activityDelay - Hours delay before activity (for 'delayed')
   * @returns {Object} Sleep recommendation
   */
  function calculateSleep(params) {
    const {
      departureUTC, arrivalUTC,
      departureDate, departureHour, departureMinute,
      arrivalDate, arrivalHour, arrivalMinute,
      activityType, activityDelay
    } = params;

    // 1. Calculate time zone difference
    const timezoneDiff = arrivalUTC - departureUTC;

    // 2. Build full departure and arrival timestamps (in their local times)
    const depLocal = new Date(departureDate);
    depLocal.setHours(departureHour, departureMinute, 0, 0);

    const arrLocal = new Date(arrivalDate);
    arrLocal.setHours(arrivalHour, arrivalMinute, 0, 0);

    // 3. Convert to UTC timestamps for accurate flight duration
    const depUTCTimestamp = depLocal.getTime() - (departureUTC * 3600000);
    const arrUTCTimestamp = arrLocal.getTime() - (arrivalUTC * 3600000);

    // 4. Flight duration in hours
    const flightDurationMs = arrUTCTimestamp - depUTCTimestamp;
    const flightDurationHours = flightDurationMs / 3600000;

    // 5. Determine when activity starts at destination (in arrival local time)
    let activityStartHour = arrivalHour;
    let activityStartMinute = arrivalMinute;

    if (activityType === 'immediate') {
      // Activity starts right after arrival (+1h for customs/transport)
      activityStartHour = arrivalHour + 1;
      activityStartMinute = arrivalMinute;
    } else if (activityType === 'delayed') {
      // Activity starts after specified delay
      activityStartHour = arrivalHour + (activityDelay || 2);
      activityStartMinute = arrivalMinute;
    } else if (activityType === 'rest') {
      // Rest first, then activity next morning (assume 9 AM)
      if (arrivalHour >= 18 || arrivalHour < 6) {
        // Arriving late night / early morning - sleep then activity next morning
        activityStartHour = 9;
      } else {
        // Arriving during day - rest a few hours then activity
        activityStartHour = arrivalHour + 4;
      }
    }

    // Normalize hours
    if (activityStartHour >= 24) activityStartHour -= 24;

    // 6. Calculate optimal sleep window
    // Target: 7-8 hours of sleep aligned with destination timezone
    const OPTIMAL_SLEEP_HOURS = 7.5;
    const PREP_TIME = 1; // 1 hour preparation before activity

    // Target wake time = activity start - prep time
    let targetWakeHour = activityStartHour - PREP_TIME;
    if (targetWakeHour < 0) targetWakeHour += 24;

    // Target sleep start = wake time - optimal sleep hours
    let targetSleepStartHour = targetWakeHour - OPTIMAL_SLEEP_HOURS;
    if (targetSleepStartHour < 0) targetSleepStartHour += 24;

    // 7. Map sleep times back to departure timezone for "when to sleep" advice
    let sleepStartDepartureTZ = targetSleepStartHour - timezoneDiff;
    if (sleepStartDepartureTZ < 0) sleepStartDepartureTZ += 24;
    if (sleepStartDepartureTZ >= 24) sleepStartDepartureTZ -= 24;

    let wakeTimeDepartureTZ = targetWakeHour - timezoneDiff;
    if (wakeTimeDepartureTZ < 0) wakeTimeDepartureTZ += 24;
    if (wakeTimeDepartureTZ >= 24) wakeTimeDepartureTZ -= 24;

    // 8. Determine if sleep should happen before departure, during flight, or after
    let sleepStrategy;
    const sleepStartInFlightHour = targetSleepStartHour - timezoneDiff;

    if (flightDurationHours >= OPTIMAL_SLEEP_HOURS) {
      // Long flight - can sleep during flight
      sleepStrategy = 'during_flight';
    } else if (flightDurationHours >= 4) {
      // Medium flight - partial sleep during flight + adjustment
      sleepStrategy = 'partial_flight';
    } else {
      // Short flight - adjust sleep before departure
      sleepStrategy = 'before_departure';
    }

    // 9. Calculate specific sleep periods
    let sleepPeriods = [];
    let recommendations = [];

    if (sleepStrategy === 'during_flight') {
      // Calculate when to start sleeping during flight
      const flightSleepStart = Math.max(0, flightDurationHours - OPTIMAL_SLEEP_HOURS - 0.5);
      const flightSleepStartDep = departureHour + flightSleepStart;

      sleepPeriods.push({
        type: 'flight_sleep',
        startHour: normalizeHour(flightSleepStartDep),
        startMinute: departureMinute,
        durationHours: Math.min(OPTIMAL_SLEEP_HOURS, flightDurationHours - 1),
        label: '기내 수면',
        timezone: 'departure'
      });

      recommendations.push('이륙 후 식사를 마치면 바로 수면을 시작하세요.');
      recommendations.push('기내에서 도착지 시간에 맞춰 수면하는 것이 시차 적응에 효과적입니다.');
      recommendations.push('아이마스크와 귀마개를 준비하면 기내 수면 품질을 높일 수 있습니다.');
    } else if (sleepStrategy === 'partial_flight') {
      // Some sleep during flight + adjustment before
      const flightSleepHours = Math.min(flightDurationHours - 1, 4);

      sleepPeriods.push({
        type: 'flight_sleep',
        startHour: normalizeHour(departureHour + 1),
        startMinute: 0,
        durationHours: flightSleepHours,
        label: '기내 수면',
        timezone: 'departure'
      });

      // If timezone is moving east (losing time), sleep earlier before departure
      if (timezoneDiff > 0) {
        const preSleepHour = normalizeHour(departureHour - 3);
        recommendations.push(`출발 전날 ${formatHour(normalizeHour(22 - Math.min(timezoneDiff, 4)))}시에 취침하세요.`);
        recommendations.push('동쪽으로 이동 시, 출발 며칠 전부터 1시간씩 일찍 자면 적응이 쉬워집니다.');
      } else {
        recommendations.push('서쪽으로 이동 시, 도착 후 저녁까지 잠을 참고 현지 시간에 맞춰 취침하세요.');
      }

      recommendations.push('기내에서 가능한 만큼 수면을 취하세요.');
    } else {
      // Short flight - focus on pre-departure sleep adjustment
      if (timezoneDiff > 0) {
        // Eastward: need to sleep earlier
        const adjustHours = Math.min(Math.abs(timezoneDiff), 3);
        const preSleepHour = normalizeHour(22 - adjustHours);

        sleepPeriods.push({
          type: 'pre_departure',
          startHour: preSleepHour,
          startMinute: 0,
          durationHours: OPTIMAL_SLEEP_HOURS,
          label: '출발 전 수면',
          timezone: 'departure'
        });

        recommendations.push(`출발 전날 ${formatHour(preSleepHour)}시에 취침하여 도착지 시간에 적응하세요.`);
        recommendations.push(`도착지는 현재보다 ${Math.abs(timezoneDiff)}시간 빠릅니다.`);
      } else if (timezoneDiff < 0) {
        // Westward: need to sleep later
        const adjustHours = Math.min(Math.abs(timezoneDiff), 3);
        const preSleepHour = normalizeHour(23 + Math.min(adjustHours, 2));

        sleepPeriods.push({
          type: 'pre_departure',
          startHour: preSleepHour >= 24 ? preSleepHour - 24 : preSleepHour,
          startMinute: 0,
          durationHours: OPTIMAL_SLEEP_HOURS,
          label: '출발 전 수면',
          timezone: 'departure'
        });

        recommendations.push(`출발 전날 평소보다 ${adjustHours}시간 늦게 취침하세요.`);
        recommendations.push(`도착지는 현재보다 ${Math.abs(timezoneDiff)}시간 느립니다.`);
      } else {
        sleepPeriods.push({
          type: 'normal',
          startHour: 23,
          startMinute: 0,
          durationHours: OPTIMAL_SLEEP_HOURS,
          label: '평소 수면',
          timezone: 'departure'
        });

        recommendations.push('시차가 없으므로 평소 수면 패턴을 유지하세요.');
      }
    }

    // General tips
    recommendations.push('도착 후 햇빛을 충분히 쬐면 체내 시계 조절에 도움이 됩니다.');
    if (Math.abs(timezoneDiff) >= 5) {
      recommendations.push('시차가 큰 경우, 도착 2-3일 전부터 1시간씩 수면 시간을 조절하면 효과적입니다.');
      recommendations.push('카페인은 도착지 기준 오후 2시 이후에는 피하세요.');
    }

    return {
      timezoneDiff,
      flightDurationHours: Math.round(flightDurationHours * 10) / 10,
      sleepStrategy,
      sleepPeriods,
      recommendations,
      targetSleepStart: {
        arrivalTZ: { hour: Math.floor(targetSleepStartHour), minute: Math.round((targetSleepStartHour % 1) * 60) },
        departureTZ: { hour: Math.floor(sleepStartDepartureTZ), minute: Math.round((sleepStartDepartureTZ % 1) * 60) }
      },
      targetWake: {
        arrivalTZ: { hour: Math.floor(targetWakeHour), minute: 0 },
        departureTZ: { hour: Math.floor(wakeTimeDepartureTZ), minute: 0 }
      },
      optimalSleepHours: OPTIMAL_SLEEP_HOURS,
      activityStartHour,
      departure: { hour: departureHour, minute: departureMinute },
      arrival: { hour: arrivalHour, minute: arrivalMinute }
    };
  }

  function normalizeHour(h) {
    h = h % 24;
    if (h < 0) h += 24;
    return h;
  }

  function formatHour(h) {
    h = normalizeHour(h);
    const hFloor = Math.floor(h);
    const m = Math.round((h % 1) * 60);
    if (m > 0) {
      return `${hFloor.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`;
    }
    return `${hFloor.toString().padStart(2, '0')}:00`;
  }

  function formatTime(hour, minute) {
    return `${Math.floor(hour).toString().padStart(2, '0')}:${(minute || 0).toString().padStart(2, '0')}`;
  }

  window.JetLagCalculator = { calculateSleep, formatHour, formatTime, normalizeHour };
})();
