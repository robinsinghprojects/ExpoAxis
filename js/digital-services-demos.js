/* Interactive, local-only examples for the Digital Services page. */
(function () {
  'use strict';

  function t(key) {
    return window.I18n ? window.I18n.t(key) : key;
  }

  function initWebsitePreview() {
    var preview = document.querySelector('.digital-window--hero');
    var tabs = Array.prototype.slice.call(document.querySelectorAll('[data-site-tab]'));
    var panels = Array.prototype.slice.call(document.querySelectorAll('[data-site-panel]'));
    var sizeButtons = Array.prototype.slice.call(document.querySelectorAll('[data-preview-size]'));
    var themeButtons = Array.prototype.slice.call(document.querySelectorAll('[data-preview-theme]'));
    if (!preview) return;

    function show(view) {
      tabs.forEach(function (tab) {
        var active = tab.getAttribute('data-site-tab') === view;
        tab.classList.toggle('is-active', active);
        tab.setAttribute('aria-selected', active ? 'true' : 'false');
        tab.tabIndex = active ? 0 : -1;
      });
      panels.forEach(function (panel) {
        var active = panel.getAttribute('data-site-panel') === view;
        panel.hidden = !active;
        panel.classList.remove('is-entering');
        if (active) {
          void panel.offsetWidth;
          panel.classList.add('is-entering');
        }
      });
    }

    tabs.forEach(function (tab, index) {
      tab.addEventListener('keydown', function (event) {
        if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
        event.preventDefault();
        var delta = event.key === 'ArrowRight' ? 1 : -1;
        var next = (index + delta + tabs.length) % tabs.length;
        tabs[next].focus();
        show(tabs[next].getAttribute('data-site-tab'));
      });
    });

    document.querySelectorAll('[data-site-show]').forEach(function (button) {
      button.addEventListener('click', function () {
        var target = button.getAttribute('data-site-show');
        var tab = tabs.find(function (item) { return item.getAttribute('data-site-tab') === target; });
        if (tab) {
          show(target);
          tab.focus();
        }
      });
    });

    document.querySelectorAll('[data-site-jump]').forEach(function (button) {
      button.addEventListener('click', function () {
        var target = document.getElementById(button.getAttribute('data-site-jump'));
        if (target) target.scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
    });

    sizeButtons.forEach(function (button) {
      button.addEventListener('click', function () {
        var mobile = button.getAttribute('data-preview-size') === 'mobile';
        preview.classList.toggle('digital-window--mobile-preview', mobile);
        sizeButtons.forEach(function (item) {
          var active = item === button;
          item.classList.toggle('is-active', active);
          item.setAttribute('aria-pressed', active ? 'true' : 'false');
        });
      });
    });

    function setTheme(theme) {
      var dark = theme === 'dark';
      preview.classList.toggle('digital-window--dark-theme', dark);
      themeButtons.forEach(function (button) {
        var active = button.getAttribute('data-preview-theme') === theme;
        button.classList.toggle('is-active', active);
        button.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
    }

    /* Delegate taps from the preview frame so controls remain active when
       the frame changes between desktop and narrow mobile layouts. */
    preview.addEventListener('click', function (event) {
      var target = event.target && event.target.nodeType === 1 ? event.target : event.target.parentElement;
      if (!target || typeof target.closest !== 'function') return;
      var tab = target.closest('[data-site-tab]');
      var themeButton = target.closest('[data-preview-theme]');
      if (tab && preview.contains(tab)) {
        event.preventDefault();
        show(tab.getAttribute('data-site-tab'));
      } else if (themeButton && preview.contains(themeButton)) {
        event.preventDefault();
        setTheme(themeButton.getAttribute('data-preview-theme'));
      }
    });

    show('home');
    setTheme('light');
  }

  function initBookingPreview() {
    var form = document.getElementById('digitalBookingForm');
    var monthLabel = document.getElementById('digitalCalendarMonth');
    var weekdays = document.getElementById('digitalCalendarWeekdays');
    var grid = document.getElementById('digitalCalendarGrid');
    var selection = document.getElementById('digitalCalendarSelection');
    var status = document.getElementById('digitalBookingStatus');
    var previous = document.querySelector('[data-calendar-prev]');
    var next = document.querySelector('[data-calendar-next]');
    var timeButtons = Array.prototype.slice.call(document.querySelectorAll('[data-book-time]'));
    if (!form || !grid || !monthLabel || !weekdays || !selection || !status) return;

    var today = new Date();
    today.setHours(0, 0, 0, 0);
    var viewMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    var selectedDate = null;
    var selectedTime = null;
    var availableDates = [];
    var cursor = new Date(today);
    var workdaysAdded = 0;

    while (workdaysAdded < 12) {
      cursor.setDate(cursor.getDate() + 1);
      if (cursor.getDay() === 0 || cursor.getDay() === 6) continue;
      availableDates.push(new Date(cursor.getFullYear(), cursor.getMonth(), cursor.getDate()));
      workdaysAdded += 1;
    }

    function getLocale() {
      var lang = window.I18n ? window.I18n.getLang() : 'en';
      return { en: 'en-GB', es: 'es-ES', de: 'de-DE' }[lang] || 'en-GB';
    }

    function dateKey(date) {
      var month = String(date.getMonth() + 1).padStart(2, '0');
      var day = String(date.getDate()).padStart(2, '0');
      return date.getFullYear() + '-' + month + '-' + day;
    }

    function formatDate(date, options) {
      return new Intl.DateTimeFormat(getLocale(), options).format(date);
    }

    function setSelectionText() {
      if (!selectedDate) {
        selection.textContent = t('digitalPage.bookingDatePrompt');
        return;
      }
      var copy = t('digitalPage.bookingSelection').replace('{date}', formatDate(selectedDate, {
        weekday: 'long', day: 'numeric', month: 'long'
      }));
      if (selectedTime) copy += ' · ' + selectedTime;
      selection.textContent = copy;
    }

    function renderCalendar() {
      var year = viewMonth.getFullYear();
      var month = viewMonth.getMonth();
      monthLabel.textContent = formatDate(viewMonth, { month: 'long', year: 'numeric' });
      if (previous) previous.disabled = year === today.getFullYear() && month === today.getMonth();
      if (next) {
        var lastAvailable = availableDates[availableDates.length - 1];
        next.disabled = year === lastAvailable.getFullYear() && month === lastAvailable.getMonth();
      }

      weekdays.textContent = '';
      grid.textContent = '';
      for (var weekday = 0; weekday < 7; weekday++) {
        var weekdayDate = new Date(2024, 0, 8 + weekday);
        var weekdayLabel = document.createElement('span');
        weekdayLabel.textContent = formatDate(weekdayDate, { weekday: 'short' });
        weekdays.appendChild(weekdayLabel);
      }

      var offset = (new Date(year, month, 1).getDay() + 6) % 7;
      var monthLength = new Date(year, month + 1, 0).getDate();
      for (var blank = 0; blank < offset; blank++) {
        var empty = document.createElement('span');
        empty.className = 'digital-calendar-empty';
        empty.setAttribute('aria-hidden', 'true');
        grid.appendChild(empty);
      }

      for (var dayNumber = 1; dayNumber <= monthLength; dayNumber++) {
        var date = new Date(year, month, dayNumber);
        var key = dateKey(date);
        var button = document.createElement('button');
        button.type = 'button';
        button.className = 'digital-calendar-day';
        button.textContent = String(dayNumber);
        button.setAttribute('aria-label', formatDate(date, { weekday: 'long', day: 'numeric', month: 'long' }));
        var available = availableDates.some(function (item) { return dateKey(item) === key; });

        if (available) {
          button.classList.add('is-available');
          button.setAttribute('aria-pressed', selectedDate && dateKey(selectedDate) === key ? 'true' : 'false');
          if (selectedDate && dateKey(selectedDate) === key) button.classList.add('is-selected');
          button.addEventListener('click', function (chosenDate) {
            return function () {
              selectedDate = chosenDate;
              selectedTime = null;
              status.classList.remove('is-confirmed');
              timeButtons.forEach(function (time) {
                time.disabled = false;
                time.classList.remove('is-selected');
                time.setAttribute('aria-pressed', 'false');
              });
              grid.querySelectorAll('.digital-calendar-day').forEach(function (day) {
                day.classList.remove('is-selected');
                day.setAttribute('aria-pressed', 'false');
              });
              this.classList.add('is-selected');
              this.setAttribute('aria-pressed', 'true');
              setSelectionText();
            };
          }(date));
        } else {
          button.disabled = true;
          button.setAttribute('aria-disabled', 'true');
        }
        grid.appendChild(button);
      }
    }

    if (previous) previous.addEventListener('click', function () {
      viewMonth = new Date(viewMonth.getFullYear(), viewMonth.getMonth() - 1, 1);
      renderCalendar();
    });
    if (next) next.addEventListener('click', function () {
      viewMonth = new Date(viewMonth.getFullYear(), viewMonth.getMonth() + 1, 1);
      renderCalendar();
    });

    timeButtons.forEach(function (button) {
      button.addEventListener('click', function () {
        if (!selectedDate) return;
        selectedTime = button.getAttribute('data-book-time');
        status.classList.remove('is-confirmed');
        timeButtons.forEach(function (time) {
          var active = time === button;
          time.classList.toggle('is-selected', active);
          time.setAttribute('aria-pressed', active ? 'true' : 'false');
        });
        setSelectionText();
      });
    });

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      if (!selectedDate || !selectedTime) {
        status.textContent = t('digitalPage.bookingPickDateTime');
        status.classList.add('is-visible');
        return;
      }
      if (!form.reportValidity()) return;

      var serviceSelect = document.getElementById('digitalBookingService');
      var name = document.getElementById('digitalBookingName').value.trim();
      var service = serviceSelect.options[serviceSelect.selectedIndex].textContent;
      var confirmation = t('digitalPage.bookingConfirmed')
        .replace('{name}', name)
        .replace('{service}', service)
        .replace('{date}', formatDate(selectedDate, { weekday: 'long', day: 'numeric', month: 'long' }))
        .replace('{time}', selectedTime);
      status.textContent = confirmation;
      status.classList.add('is-visible', 'is-confirmed');
    });

    renderCalendar();
    if (window.MutationObserver) {
      new MutationObserver(renderCalendar).observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['lang']
      });
    }
  }

  function initChatPreview() {
    var form = document.getElementById('digitalChatForm');
    var input = document.getElementById('digitalChatInput');
    var thread = document.getElementById('digitalChatThread');
    var reset = document.getElementById('digitalChatReset');
    if (!form || !input || !thread) return;

    function appendMessage(text, kind) {
      var message = document.createElement('div');
      message.className = 'digital-chat-message digital-chat-message--' + kind;
      message.textContent = text;
      thread.appendChild(message);
      thread.scrollTop = thread.scrollHeight;
    }

    function getReply(question) {
      if (/book|appointment|schedule|booking|cita|reserv|turno|termin|buch|kalender/i.test(question)) {
        return t('digitalPage.chatResponseBooking');
      }
      if (/price|cost|quote|pricing|precio|presupuesto|coste|preis|kosten|angebot/i.test(question)) {
        return t('digitalPage.chatResponsePricing');
      }
      if (/website|web|site|p[aá]gina|sitio|webseite/i.test(question)) {
        return t('digitalPage.chatResponseWebsite');
      }
      if (/chatbot|chat|bot/i.test(question)) {
        return t('digitalPage.chatResponseChatbot');
      }
      return t('digitalPage.chatResponseDefault');
    }

    function submitQuestion(question) {
      var clean = question.trim();
      if (!clean) return;
      appendMessage(clean, 'visitor');
      appendMessage(getReply(clean), 'assistant');
    }

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      submitQuestion(input.value);
      input.value = '';
      input.focus();
    });

    document.querySelectorAll('[data-chat-suggestion]').forEach(function (button) {
      button.addEventListener('click', function () {
        input.value = button.textContent;
        if (typeof form.requestSubmit === 'function') form.requestSubmit();
        else form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
      });
    });

    if (reset) {
      reset.addEventListener('click', function () {
        thread.textContent = '';
        appendMessage(t('digitalPage.chatGreeting'), 'assistant');
        input.value = '';
        input.focus();
      });
    }
  }

  function init() {
    initWebsitePreview();
    initBookingPreview();
    initChatPreview();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
}());
