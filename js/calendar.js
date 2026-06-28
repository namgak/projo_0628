/* ============================================================
   JetLag Planner — Calendar Component
   ============================================================ */

(function() {
  const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토'];
  const MONTHS = ['1월', '2월', '3월', '4월', '5월', '6월', '7월', '8월', '9월', '10월', '11월', '12월'];

  class Calendar {
    constructor(containerId, options = {}) {
      this.container = document.getElementById(containerId);
      this.selectedDate = null;
      this.currentMonth = new Date().getMonth();
      this.currentYear = new Date().getFullYear();
      this.minDate = options.minDate !== undefined ? options.minDate : new Date();
      if (this.minDate) {
        this.minDate.setHours(0, 0, 0, 0);
      }
      this.onSelect = options.onSelect || (() => {});
      this.render();
    }

    render() {
      if (!this.container) return;

      const today = new Date();
      today.setHours(0, 0, 0, 0);

      // Header
      const header = `
        <div class="calendar__header">
          <button class="calendar__nav" id="calPrev" aria-label="이전 달">‹</button>
          <span class="calendar__month">${this.currentYear}년 ${MONTHS[this.currentMonth]}</span>
          <button class="calendar__nav" id="calNext" aria-label="다음 달">›</button>
        </div>
      `;

      // Weekdays
      const weekdays = `
        <div class="calendar__weekdays">
          ${WEEKDAYS.map(d => `<div class="calendar__weekday">${d}</div>`).join('')}
        </div>
      `;

      // Days
      const firstDay = new Date(this.currentYear, this.currentMonth, 1).getDay();
      const daysInMonth = new Date(this.currentYear, this.currentMonth + 1, 0).getDate();

      let daysHTML = '<div class="calendar__days">';

      // Empty cells for days before the 1st
      for (let i = 0; i < firstDay; i++) {
        daysHTML += '<div class="calendar__day empty"></div>';
      }

      // Day cells
      for (let day = 1; day <= daysInMonth; day++) {
        const date = new Date(this.currentYear, this.currentMonth, day);
        date.setHours(0, 0, 0, 0);

        const isToday = date.getTime() === today.getTime();
        const isPast = this.minDate ? (date < this.minDate) : false;
        const isSelected = this.selectedDate &&
          date.getDate() === this.selectedDate.getDate() &&
          date.getMonth() === this.selectedDate.getMonth() &&
          date.getFullYear() === this.selectedDate.getFullYear();

        let classes = 'calendar__day';
        if (isToday) classes += ' today';
        if (isPast) classes += ' disabled';
        if (isSelected) classes += ' selected';

        daysHTML += `<div class="${classes}" data-day="${day}" ${isPast ? '' : 'tabindex="0"'}>${day}</div>`;
      }

      daysHTML += '</div>';

      this.container.innerHTML = `<div class="calendar">${header}${weekdays}${daysHTML}</div>`;

      // Bind events
      this.container.querySelector('#calPrev').addEventListener('click', () => this.prevMonth());
      this.container.querySelector('#calNext').addEventListener('click', () => this.nextMonth());

      this.container.querySelectorAll('.calendar__day:not(.disabled):not(.empty)').forEach(el => {
        el.addEventListener('click', () => {
          const day = parseInt(el.dataset.day);
          this.selectDate(day);
        });
      });
    }

    prevMonth() {
      this.currentMonth--;
      if (this.currentMonth < 0) {
        this.currentMonth = 11;
        this.currentYear--;
      }
      this.render();
    }

    nextMonth() {
      this.currentMonth++;
      if (this.currentMonth > 11) {
        this.currentMonth = 0;
        this.currentYear++;
      }
      this.render();
    }

    selectDate(day) {
      this.selectedDate = new Date(this.currentYear, this.currentMonth, day);
      this.render();
      this.onSelect(this.selectedDate);
    }

    getSelectedDate() {
      return this.selectedDate;
    }

    formatDate(date) {
      if (!date) return '';
      const y = date.getFullYear();
      const m = (date.getMonth() + 1).toString().padStart(2, '0');
      const d = date.getDate().toString().padStart(2, '0');
      return `${y}.${m}.${d}`;
    }

    formatDateKR(date) {
      if (!date) return '';
      return `${date.getFullYear()}년 ${date.getMonth() + 1}월 ${date.getDate()}일`;
    }
  }

  window.JetLagCalendar = Calendar;
})();
