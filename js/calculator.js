/* ============================================================
   JetLag Planner — Sleep Calculator (Enhanced)
   ============================================================ */

(function() {

  /**
   * Calculate optimal sleep schedule based on travel details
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

    if (activityType === 'immediate') {
      activityStartHour = arrivalHour + 1;
    } else if (activityType === 'delayed') {
      activityStartHour = arrivalHour + (activityDelay || 2);
    } else if (activityType === 'rest') {
      if (arrivalHour >= 18 || arrivalHour < 6) {
        activityStartHour = 9;
      } else {
        activityStartHour = arrivalHour + 4;
      }
    }

    if (activityStartHour >= 24) activityStartHour -= 24;

    // 6. Calculate optimal sleep window
    const OPTIMAL_SLEEP_HOURS = 7.5;
    const PREP_TIME = 1;

    let targetWakeHour = activityStartHour - PREP_TIME;
    if (targetWakeHour < 0) targetWakeHour += 24;

    let targetSleepStartHour = targetWakeHour - OPTIMAL_SLEEP_HOURS;
    if (targetSleepStartHour < 0) targetSleepStartHour += 24;

    // 7. Map sleep times back to departure timezone
    let sleepStartDepartureTZ = targetSleepStartHour - timezoneDiff;
    if (sleepStartDepartureTZ < 0) sleepStartDepartureTZ += 24;
    if (sleepStartDepartureTZ >= 24) sleepStartDepartureTZ -= 24;

    let wakeTimeDepartureTZ = targetWakeHour - timezoneDiff;
    if (wakeTimeDepartureTZ < 0) wakeTimeDepartureTZ += 24;
    if (wakeTimeDepartureTZ >= 24) wakeTimeDepartureTZ -= 24;

    // 8. Determine sleep strategy
    let sleepStrategy;
    if (flightDurationHours >= OPTIMAL_SLEEP_HOURS) {
      sleepStrategy = 'during_flight';
    } else if (flightDurationHours >= 4) {
      sleepStrategy = 'partial_flight';
    } else {
      sleepStrategy = 'before_departure';
    }

    // 9. Calculate sleep periods, guides, and recommendations
    let sleepPeriods = [];
    let recommendations = [];

    // ===== Detailed Sleep Guides =====
    let preDepartureGuide = null;
    let inFlightGuide = null;

    if (sleepStrategy === 'during_flight') {
      const sleepAfterTakeoff = Math.max(0.5, Math.min(1.5, flightDurationHours * 0.1));
      const flightSleepDuration = Math.min(OPTIMAL_SLEEP_HOURS, flightDurationHours - sleepAfterTakeoff - 0.5);
      const wakeBeforeLanding = flightDurationHours - sleepAfterTakeoff - flightSleepDuration;

      const flightSleepStartDep = departureHour + departureMinute / 60 + sleepAfterTakeoff;

      sleepPeriods.push({
        type: 'flight_sleep',
        startHour: normalizeHour(Math.floor(flightSleepStartDep)),
        startMinute: Math.round((flightSleepStartDep % 1) * 60),
        durationHours: Math.round(flightSleepDuration * 10) / 10,
        label: '기내 수면',
        timezone: 'departure'
      });

      // Pre-departure guide: sleep normally but shift slightly
      const preSleepHour = timezoneDiff > 0
        ? normalizeHour(22 - Math.min(Math.abs(timezoneDiff), 3))
        : normalizeHour(23 + Math.min(Math.abs(timezoneDiff), 2));
      const preWakeHour = normalizeHour(preSleepHour + 7);

      preDepartureGuide = {
        bedtime: formatTime(Math.floor(preSleepHour), Math.round((preSleepHour % 1) * 60)),
        wakeTime: formatTime(Math.floor(preWakeHour), 0),
        sleepHours: 7,
        advice: timezoneDiff > 0
          ? `도착지 시간에 맞추기 위해 평소보다 ${Math.min(Math.abs(timezoneDiff), 3)}시간 일찍 취침하세요.`
          : timezoneDiff < 0
            ? `도착지 시간에 맞추기 위해 평소보다 ${Math.min(Math.abs(timezoneDiff), 2)}시간 늦게 취침하세요.`
            : '평소 수면 패턴을 유지하세요.'
      };

      inFlightGuide = {
        sleepAfterTakeoff: Math.round(sleepAfterTakeoff * 10) / 10,
        sleepDuration: Math.round(flightSleepDuration * 10) / 10,
        wakeBeforeLanding: Math.round(wakeBeforeLanding * 10) / 10,
        sleepStartTime: formatTime(normalizeHour(Math.floor(flightSleepStartDep)), Math.round((flightSleepStartDep % 1) * 60)),
        wakeUpTime: formatTime(normalizeHour(Math.floor(flightSleepStartDep + flightSleepDuration)), Math.round(((flightSleepStartDep + flightSleepDuration) % 1) * 60)),
        advice: '이륙 후 기내식을 마치면 바로 수면을 시작하세요. 도착지 시간에 맞춘 수면이 시차 적응에 가장 효과적입니다.'
      };

      recommendations.push('아이마스크, 귀마개, 목베개를 준비하면 기내 수면 품질이 크게 향상됩니다.');
      recommendations.push('기내에서 도착지 시간에 맞춰 수면하는 것이 시차 적응에 효과적입니다.');
    } else if (sleepStrategy === 'partial_flight') {
      const sleepAfterTakeoff = 1;
      const flightSleepHours = Math.min(flightDurationHours - 1.5, 4);
      const wakeBeforeLanding = Math.max(0.5, flightDurationHours - sleepAfterTakeoff - flightSleepHours);

      const flightSleepStartDep = departureHour + departureMinute / 60 + sleepAfterTakeoff;

      sleepPeriods.push({
        type: 'flight_sleep',
        startHour: normalizeHour(Math.floor(flightSleepStartDep)),
        startMinute: Math.round((flightSleepStartDep % 1) * 60),
        durationHours: Math.round(flightSleepHours * 10) / 10,
        label: '기내 수면',
        timezone: 'departure'
      });

      // Pre-departure guide: get extra sleep to compensate
      const preSleepHour = timezoneDiff > 0
        ? normalizeHour(21 - Math.min(Math.abs(timezoneDiff), 3))
        : normalizeHour(23 + Math.min(Math.abs(timezoneDiff), 2));
      const preSleepDuration = 8;
      const preWakeHour = normalizeHour(preSleepHour + preSleepDuration);

      preDepartureGuide = {
        bedtime: formatTime(Math.floor(preSleepHour), 0),
        wakeTime: formatTime(Math.floor(preWakeHour), 0),
        sleepHours: preSleepDuration,
        advice: `기내 수면이 ${flightSleepHours.toFixed(1)}시간으로 부족하므로, 출발 전날 충분히 수면하세요.`
      };

      inFlightGuide = {
        sleepAfterTakeoff: sleepAfterTakeoff,
        sleepDuration: Math.round(flightSleepHours * 10) / 10,
        wakeBeforeLanding: Math.round(wakeBeforeLanding * 10) / 10,
        sleepStartTime: formatTime(normalizeHour(Math.floor(flightSleepStartDep)), Math.round((flightSleepStartDep % 1) * 60)),
        wakeUpTime: formatTime(normalizeHour(Math.floor(flightSleepStartDep + flightSleepHours)), Math.round(((flightSleepStartDep + flightSleepHours) % 1) * 60)),
        advice: '비행 시간이 짧아 충분한 수면이 어렵습니다. 가능한 만큼 수면하세요.'
      };

      if (timezoneDiff > 0) {
        recommendations.push('동쪽으로 이동 시, 출발 며칠 전부터 1시간씩 일찍 자면 적응이 쉬워집니다.');
      } else if (timezoneDiff < 0) {
        recommendations.push('서쪽으로 이동 시, 도착 후 저녁까지 잠을 참고 현지 시간에 맞춰 취침하세요.');
      }
      recommendations.push('기내에서 가능한 만큼 수면을 취하세요.');
    } else {
      // Short flight
      if (timezoneDiff > 0) {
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

        preDepartureGuide = {
          bedtime: formatTime(Math.floor(preSleepHour), 0),
          wakeTime: formatTime(normalizeHour(Math.floor(preSleepHour + OPTIMAL_SLEEP_HOURS)), 0),
          sleepHours: OPTIMAL_SLEEP_HOURS,
          advice: `도착지는 현재보다 ${Math.abs(timezoneDiff)}시간 빠릅니다. 평소보다 ${adjustHours}시간 일찍 취침하세요.`
        };

        recommendations.push(`도착지는 현재보다 ${Math.abs(timezoneDiff)}시간 빠릅니다.`);
      } else if (timezoneDiff < 0) {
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

        preDepartureGuide = {
          bedtime: formatTime(Math.floor(normalizeHour(preSleepHour)), 0),
          wakeTime: formatTime(normalizeHour(Math.floor(preSleepHour + OPTIMAL_SLEEP_HOURS)), 0),
          sleepHours: OPTIMAL_SLEEP_HOURS,
          advice: `도착지는 현재보다 ${Math.abs(timezoneDiff)}시간 느립니다. 평소보다 ${adjustHours}시간 늦게 취침하세요.`
        };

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

        preDepartureGuide = {
          bedtime: '23:00',
          wakeTime: '06:30',
          sleepHours: OPTIMAL_SLEEP_HOURS,
          advice: '시차가 없으므로 평소 수면 패턴을 유지하세요.'
        };

        recommendations.push('시차가 없으므로 평소 수면 패턴을 유지하세요.');
      }

      // Short flight: no meaningful in-flight sleep
      inFlightGuide = {
        sleepAfterTakeoff: 0,
        sleepDuration: 0,
        wakeBeforeLanding: 0,
        sleepStartTime: '-',
        wakeUpTime: '-',
        advice: `비행 시간이 ${flightDurationHours.toFixed(1)}시간으로 짧아 기내 수면보다는 출발 전 수면 조절에 집중하세요.`
      };
    }

    // General tips
    recommendations.push('도착 후 햇빛을 충분히 쬐면 체내 시계 조절에 도움이 됩니다.');
    if (Math.abs(timezoneDiff) >= 5) {
      recommendations.push('시차가 큰 경우, 도착 2-3일 전부터 1시간씩 수면 시간을 조절하면 효과적입니다.');
      recommendations.push('카페인은 도착지 기준 오후 2시 이후에는 피하세요.');
    }

    // 10. Generate sleep cycle data for graph
    const sleepCycleData = generateSleepCycleData(flightDurationHours, sleepPeriods[0]);

    return {
      timezoneDiff,
      flightDurationHours: Math.round(flightDurationHours * 10) / 10,
      sleepStrategy,
      sleepPeriods,
      recommendations,
      preDepartureGuide,
      inFlightGuide,
      sleepCycleData,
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
      departureDate,
      arrivalDate,
      departure: { hour: departureHour, minute: departureMinute },
      arrival: { hour: arrivalHour, minute: arrivalMinute }
    };
  }

  /**
   * Generate sleep cycle data for the Canvas graph
   * Simulates realistic ~90 minute sleep cycles with REM/N1/N2/N3 stages
   */
  function generateSleepCycleData(flightHours, sleepPeriod) {
    if (!sleepPeriod || sleepPeriod.type === 'pre_departure' || sleepPeriod.type === 'normal') {
      // Generate a default sleep cycle graph for reference
      return generateDefaultCycles(flightHours, 0, flightHours);
    }

    const sleepStart = sleepPeriod.sleepAfterTakeoff !== undefined 
      ? (sleepPeriod.startHour + sleepPeriod.startMinute / 60) 
      : 0;
    const sleepDuration = sleepPeriod.durationHours;

    return generateDefaultCycles(flightHours, 0, sleepDuration);
  }

  /**
   * Generate realistic sleep cycle points
   * Each cycle: ~90 min = 1.5h
   * Pattern per cycle: Awake → N1 → N2 → N3 → N2 → REM → light
   * As night progresses, less N3, more REM
   */
  function generateDefaultCycles(totalHours, sleepStartH, sleepDurationH) {
    // Sleep stages: 4 = Awake, 3 = REM, 2 = N1, 1 = N2, 0 = N3
    const CYCLE_LENGTH = 1.5; // hours per cycle
    const numCycles = Math.floor(sleepDurationH / CYCLE_LENGTH);
    const points = []; // {time: hours, stage: 0-4}
    const remPoints = []; // time positions where REM peaks occur
    const recommendedZone = { start: sleepStartH, end: sleepStartH + sleepDurationH };

    // Start awake
    points.push({ time: 0, stage: 4 });

    // Pre-sleep awake period
    if (sleepStartH > 0) {
      points.push({ time: sleepStartH - 0.1, stage: 4 });
    }

    // Generate each sleep cycle
    for (let c = 0; c < Math.max(numCycles, 1); c++) {
      const cycleStart = sleepStartH + c * CYCLE_LENGTH;
      // As cycles progress: deeper N3 early, more REM later
      const n3Depth = c < 2 ? 0 : (c < 4 ? 1 : 2); // 0=deep N3, 1=N2, 2=N1
      const remDuration = 0.1 + c * 0.08; // REM gets longer in later cycles

      // Fall asleep: Awake → N1
      points.push({ time: cycleStart, stage: 4 });
      points.push({ time: cycleStart + 0.15, stage: 2 }); // N1

      // N1 → N2
      points.push({ time: cycleStart + 0.3, stage: 1 }); // N2

      // N2 → N3 (deepest, more prominent in early cycles)
      if (c < 3) {
        points.push({ time: cycleStart + 0.5, stage: 0 }); // N3
        points.push({ time: cycleStart + 0.75, stage: 0 }); // N3 sustained
      } else {
        points.push({ time: cycleStart + 0.5, stage: 1 }); // Stay at N2 in later cycles
        points.push({ time: cycleStart + 0.7, stage: 1 });
      }

      // Rise back up: N3 → N2 → REM
      points.push({ time: cycleStart + 0.9, stage: 1 }); // N2
      points.push({ time: cycleStart + 1.1, stage: 2 }); // N1
      
      // REM peak
      const remTime = cycleStart + 1.3;
      points.push({ time: remTime, stage: 3 }); // REM
      remPoints.push(remTime);

      // Brief awakening between cycles
      if (c < numCycles - 1) {
        points.push({ time: cycleStart + CYCLE_LENGTH - 0.05, stage: 3.5 });
      }
    }

    // Final awakening
    const sleepEnd = sleepStartH + sleepDurationH;
    points.push({ time: sleepEnd - 0.1, stage: 2 });
    points.push({ time: sleepEnd, stage: 4 });

    // Post-sleep awake period
    if (sleepEnd < totalHours) {
      points.push({ time: totalHours, stage: 4 });
    }

    // Filter points within range and sort
    const filtered = points
      .filter(p => p.time >= 0 && p.time <= totalHours)
      .sort((a, b) => a.time - b.time);

    return {
      points: filtered,
      remPoints: remPoints.filter(t => t <= totalHours),
      recommendedZone,
      totalHours,
      numCycles: Math.max(numCycles, 1)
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
    return `${Math.floor(normalizeHour(hour)).toString().padStart(2, '0')}:${(minute || 0).toString().padStart(2, '0')}`;
  }

  window.JetLagCalculator = { calculateSleep, formatHour, formatTime, normalizeHour };
})();
