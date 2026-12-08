/* Local, illustrative interactions for the Digital Services page. */
(function () {
  'use strict';

  function t(key) {
    return window.I18n ? window.I18n.t(key) : key;
  }

  function initWebsitePreview() {
    var tabs = Array.prototype.slice.call(document.querySelectorAll('[data-site-tab]'));
    var panels = Array.prototype.slice.call(document.querySelectorAll('[data-site-panel]'));
    if (!tabs.length || !panels.length) return;

    function show(view) {
      tabs.forEach(function (tab) {
        var active = tab.getAttribute('data-site-tab') === view;
        tab.classList.toggle('is-active', active);
        tab.setAttribute('aria-selected', active ? 'true' : 'false');
        tab.tabIndex = active ? 0 : -1;
      });
      panels.forEach(function (panel) {
        panel.hidden = panel.getAttribute('data-site-panel') !== view;
      });
    }

    tabs.forEach(function (tab, index) {
      tab.addEventListener('click', function () {
        show(tab.getAttribute('data-site-tab'));
      });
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

    show('home');
  }

  function initBookingPreview() {
    var form = document.getElementById('digitalBookingForm');
    var status = document.getElementById('digitalBookingStatus');
    if (!form || !status) return;

    var selectedDay = null;
    var selectedTime = null;

    function selectChoice(button, groupName) {
      var attr = groupName === 'day' ? 'data-book-day' : 'data-book-time';
      document.querySelectorAll('[' + attr + ']').forEach(function (choice) {
        var active = choice === button;
        choice.classList.toggle('is-selected', active);
        choice.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
      if (groupName === 'day') selectedDay = button;
      else selectedTime = button;
    }

    document.querySelectorAll('[data-book-day]').forEach(function (button) {
      button.addEventListener('click', function () { selectChoice(button, 'day'); });
    });
    document.querySelectorAll('[data-book-time]').forEach(function (button) {
      button.addEventListener('click', function () { selectChoice(button, 'time'); });
    });

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      if (!selectedDay || !selectedTime) {
        status.textContent = t('digitalPage.bookingInitial');
        status.classList.add('is-visible');
        return;
      }

      var serviceSelect = document.getElementById('digitalBookingService');
      var service = serviceSelect.options[serviceSelect.selectedIndex].textContent;
      var confirmation = t('digitalPage.bookingConfirmed')
        .replace(/\{service\}/g, service)
        .replace(/\{date\}/g, selectedDay.textContent)
        .replace(/\{time\}/g, selectedTime.textContent);
      status.textContent = confirmation;
      status.classList.add('is-visible');
    });
  }

  function initChatPreview() {
    var form = document.getElementById('digitalChatForm');
    var input = document.getElementById('digitalChatInput');
    var thread = document.getElementById('digitalChatThread');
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

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var question = input.value.trim();
      if (!question) return;
      appendMessage(question, 'visitor');
      input.value = '';
      appendMessage(getReply(question), 'assistant');
      input.focus();
    });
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
