/* ==========================================================================
   Azul Nails Studio — Flujo Día 1 Real (3 pasos · WhatsApp + Bizum / Estudio)
   ========================================================================== */

(() => {
  'use strict';

  const DATA = window.AZUL_DATA;
  const STORAGE_BOOKINGS = 'azul_nails_bookings_v2';
  const STORAGE_REVIEWS = 'azul_nails_reviews_v1';

  const MONTHS_ES = [
    'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio',
    'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'
  ];
  const DAYS_ES = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const state = {
    currentStep: 1,
    selectedServiceId: DATA.services[0].id,
    selectedExtras: new Set(),
    calYear: today.getFullYear(),
    calMonth: today.getMonth(),
    selectedDate: null,
    selectedTime: null,
    payChoice: 'studio', // 'studio' | 'bizum-deposit' | 'bizum-full'
    lastConfirmedBooking: null,
    activeLightboxItem: null,
    reviewStars: 5
  };

  // ==================== PERSISTENCE ====================
  const loadBookings = () => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_BOOKINGS) || '[]');
    } catch {
      return [];
    }
  };

  const saveBookings = (list) => {
    localStorage.setItem(STORAGE_BOOKINGS, JSON.stringify(list));
    updateBookingsBadge();
  };

  const loadReviews = () => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_REVIEWS) || '[]');
      return [...saved, ...DATA.initialReviews];
    } catch {
      return [...DATA.initialReviews];
    }
  };

  const saveUserReview = (review) => {
    let saved = [];
    try {
      saved = JSON.parse(localStorage.getItem(STORAGE_REVIEWS) || '[]');
    } catch {
      saved = [];
    }
    saved.unshift(review);
    localStorage.setItem(STORAGE_REVIEWS, JSON.stringify(saved));
  };

  // ==================== HELPERS ====================
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  const pad2 = (n) => String(n).padStart(2, '0');
  const toISODate = (date) =>
    `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;

  const parseISODate = (iso) => {
    const [y, m, d] = iso.split('-').map(Number);
    return new Date(y, m - 1, d);
  };

  const formatDateLong = (iso) => {
    if (!iso) return 'Por elegir';
    const d = parseISODate(iso);
    const dayName = DAYS_ES[d.getDay()];
    return `${dayName.charAt(0).toUpperCase() + dayName.slice(1)} ${d.getDate()} de ${MONTHS_ES[d.getMonth()]}`;
  };

  const formatEuro = (amount) => `${amount} €`;

  const getSelectedService = () =>
    DATA.services.find((s) => s.id === state.selectedServiceId) || DATA.services[0];

  const getSelectedExtrasList = () =>
    DATA.extras.filter((ex) => state.selectedExtras.has(ex.id));

  const getTotals = () => {
    const svc = getSelectedService();
    const extras = getSelectedExtrasList();
    const extrasPrice = extras.reduce((sum, e) => sum + e.price, 0);
    const extrasDuration = extras.reduce((sum, e) => sum + e.duration, 0);
    const total = svc.price + extrasPrice;
    const duration = svc.duration + extrasDuration;
    const deposit = Math.min(DATA.studio.depositAmount, total);

    let payNow = 0;
    let payLabel = 'Pago en el estudio';
    let balance = total;

    if (state.payChoice === 'bizum-deposit') {
      payNow = deposit;
      payLabel = 'Seña por Bizum';
      balance = Math.max(0, total - deposit);
    } else if (state.payChoice === 'bizum-full') {
      payNow = total;
      payLabel = 'Total por Bizum';
      balance = 0;
    } else {
      payNow = total;
      payLabel = 'Abonás en el estudio';
      balance = 0;
    }

    return { total, duration, deposit, payNow, payLabel, balance };
  };

  const getUserBookedSlotsForDate = (isoDate) => {
    const booked = new Set();
    loadBookings()
      .filter((b) => b.date === isoDate && b.status !== 'cancelled')
      .forEach((b) => booked.add(b.time));
    return booked;
  };

  let toastTimer;
  const showToast = (message) => {
    const toast = $('#toast');
    if (!toast) return;
    toast.textContent = message;
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.hidden = true;
    }, 3400);
  };

  // ==================== ACCESSIBLE VALIDATION & DIALOG FALLBACKS ====================
  const initAccessibleValidation = () => {
    const linkError = (el, shown) => {
      const errorId = el.dataset.error;
      if (!errorId) return;
      const ids = (el.getAttribute('aria-describedby') || '')
        .split(/\s+/)
        .filter((id) => id && id !== errorId);
      if (shown) ids.push(errorId);
      if (ids.length) el.setAttribute('aria-describedby', ids.join(' '));
      else el.removeAttribute('aria-describedby');
    };

    const announcer = document.createElement('div');
    announcer.setAttribute('aria-live', 'polite');
    announcer.classList.add('visually-hidden');
    document.body.append(announcer);

    let announceTimer;
    const flagged = new WeakSet();
    const announced = new WeakSet();
    const supportsUserInvalid = CSS.supports('selector(:user-invalid)');
    const fallbackDirty = new WeakMap();

    const syncAria = (el, announce = false) => {
      if (!el?.matches?.('input, select, textarea')) return;
      let isInvalid = false;

      if (supportsUserInvalid) {
        isInvalid = el.matches(':user-invalid');
      } else {
        const st = fallbackDirty.get(el);
        if (st && (st.blurred || st.submitted)) {
          isInvalid = !el.validity.valid;
          el.classList.toggle('user-invalid-fallback', isInvalid);
          el.classList.toggle('user-valid-fallback', !isInvalid && el.value.length > 0);
        }
      }

      if (isInvalid) {
        if (announce && !announced.has(el)) {
          const errEl = el.dataset.error ? document.getElementById(el.dataset.error) : null;
          if (errEl) {
            clearTimeout(announceTimer);
            announcer.textContent = '';
            announceTimer = setTimeout(() => {
              announcer.textContent = errEl.textContent.trim();
            }, 350);
          }
          announced.add(el);
        }
        el.setAttribute('aria-invalid', 'true');
        linkError(el, true);
        flagged.add(el);
      } else if (flagged.has(el) || el.getAttribute('aria-invalid') !== 'true') {
        el.setAttribute('aria-invalid', 'false');
        linkError(el, false);
        flagged.delete(el);
        announced.delete(el);
      }
    };

    $$('input, select, textarea').forEach((el) => {
      el.setAttribute('aria-invalid', 'false');
    });

    document.addEventListener(
      'blur',
      (e) => {
        if (!supportsUserInvalid && e.target?.matches?.('input, select, textarea')) {
          const st = fallbackDirty.get(e.target) || {};
          st.blurred = true;
          fallbackDirty.set(e.target, st);
        }
        syncAria(e.target, true);
      },
      true
    );

    document.addEventListener('input', (e) => {
      if (e.target?.hasAttribute?.('aria-invalid')) syncAria(e.target, false);
    });

    document.addEventListener(
      'invalid',
      (e) => {
        if (!supportsUserInvalid) {
          fallbackDirty.set(e.target, { blurred: true, submitted: true });
        }
        announced.add(e.target);
        syncAria(e.target, false);
      },
      true
    );
  };

  const initDialogLightDismissFallback = () => {
    if ('closedBy' in HTMLDialogElement.prototype) return;
    const isOutside = (e, dialog) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    $$('dialog[closedby="any"]').forEach((dialog) => {
      let pressedOutside = false;
      dialog.addEventListener('pointerdown', (e) => {
        pressedOutside = isOutside(e, dialog);
      });
      dialog.addEventListener('pointerup', (e) => {
        if (pressedOutside && isOutside(e, dialog)) dialog.close();
      });
    });
  };

  // ==================== RENDER: SERVICES ====================
  const renderServices = (filter = 'all') => {
    const grid = $('#services-grid');
    if (!grid) return;

    const list =
      filter === 'all'
        ? DATA.services
        : DATA.services.filter((s) => s.category === filter);

    grid.innerHTML = list
      .map(
        (s) => `
      <article class="service-card">
        <div class="service-card-media">
          <img src="${s.image}" alt="${s.name}" loading="lazy">
          <span class="service-badge">${s.badge}</span>
        </div>
        <div class="service-card-body">
          <div class="service-top">
            <h3>${s.name}</h3>
            <div class="service-price-box">
              <span class="service-price">${formatEuro(s.price)}</span>
              <span class="service-duration">${s.duration} min</span>
            </div>
          </div>
          <p class="service-summary">${s.summary}</p>
          <ul class="service-includes">
            ${s.includes.map((inc) => `<li>${inc}</li>`).join('')}
          </ul>
          <button type="button" class="btn btn-primary" data-book-service="${s.id}">
            Elegir y pedir turno →
          </button>
        </div>
      </article>
    `
      )
      .join('');

    $$('[data-book-service]', grid).forEach((btn) => {
      btn.addEventListener('click', () => {
        selectServiceAndScroll(btn.dataset.bookService);
      });
    });
  };

  const renderExtrasPreview = () => {
    const ul = $('#extras-preview-list');
    if (!ul) return;
    ul.innerHTML = DATA.extras
      .map((ex) => `<li>${ex.name} <strong>+${formatEuro(ex.price)}</strong></li>`)
      .join('');
  };

  // ==================== RENDER: GALLERY & LIGHTBOX ====================
  const renderGallery = (filter = 'all') => {
    const grid = $('#gallery-grid');
    if (!grid) return;

    const items =
      filter === 'all'
        ? DATA.portfolio
        : DATA.portfolio.filter((item) => item.category === filter);

    grid.innerHTML = items
      .map(
        (item) => `
      <button type="button" class="gallery-card" data-lightbox-id="${item.id}" aria-label="Ver detalle: ${item.title}">
        <img src="${item.image}" alt="${item.alt}" loading="lazy">
        <div class="gallery-overlay">
          <span class="gallery-cat">${item.categoryLabel}</span>
          <h3 class="gallery-title">${item.title}</h3>
          <span class="gallery-meta">${item.clientCredit} · ${item.priceLabel}</span>
        </div>
      </button>
    `
      )
      .join('');

    $$('[data-lightbox-id]', grid).forEach((btn) => {
      btn.addEventListener('click', () => openLightbox(btn.dataset.lightboxId));
    });
  };

  const openLightbox = (id) => {
    const item = DATA.portfolio.find((p) => p.id === id);
    const dialog = $('#lightbox-dialog');
    if (!item || !dialog) return;

    state.activeLightboxItem = item;
    $('#lightbox-img').src = item.image;
    $('#lightbox-img').alt = item.alt;
    $('#lightbox-cat').textContent = item.categoryLabel;
    $('#lightbox-title').textContent = item.title;
    $('#lightbox-credit').textContent = item.clientCredit;
    $('#lightbox-desc').textContent = item.description;
    $('#lightbox-price').textContent = item.priceLabel;

    dialog.showModal();
  };

  // ==================== BEFORE / AFTER SLIDER ====================
  const initBeforeAfter = () => {
    const slider = $('#ba-slider');
    const container = $('#ba-container');
    if (!slider || !container) return;

    const update = () => {
      container.style.setProperty('--ba-pos', `${slider.value}%`);
    };
    slider.addEventListener('input', update);
    update();
  };

  // ==================== BOOKING FLOW ====================
  const selectServiceAndScroll = (serviceId, noteHint = '') => {
    state.selectedServiceId = serviceId;
    if (noteHint) {
      const notesEl = $('#client-notes');
      if (notesEl && !notesEl.value.trim()) {
        notesEl.value = `Me gustaría un estilo similar a "${noteHint}".`;
      }
    }
    renderBookingServices();
    updateSummary();
    goToStep(1);
    $('#reservar')?.scrollIntoView({ behavior: 'smooth' });
    showToast(`Servicio elegido: ${getSelectedService().name}`);
  };

  const renderBookingServices = () => {
    const container = $('#booking-services-list');
    if (!container) return;

    container.innerHTML = DATA.services
      .map((s) => {
        const selected = s.id === state.selectedServiceId;
        return `
        <button
          type="button"
          class="select-service-card ${selected ? 'is-selected' : ''}"
          role="radio"
          aria-checked="${selected}"
          data-select-service="${s.id}"
        >
          <div>
            <span class="select-service-title">
              ${s.name}
              <span class="mini-tag">${s.badge}</span>
            </span>
            <span class="select-service-meta">${s.duration} min · ${s.summary}</span>
          </div>
          <span class="select-service-price">${formatEuro(s.price)}</span>
        </button>
      `;
      })
      .join('');

    $$('[data-select-service]', container).forEach((btn) => {
      btn.addEventListener('click', () => {
        state.selectedServiceId = btn.dataset.selectService;
        renderBookingServices();
        updateSummary();
      });
    });
  };

  const renderBookingExtras = () => {
    const container = $('#booking-extras-list');
    if (!container) return;

    container.innerHTML = DATA.extras
      .map(
        (ex) => `
      <label class="extra-toggle">
        <input type="checkbox" value="${ex.id}" ${state.selectedExtras.has(ex.id) ? 'checked' : ''}>
        <div>
          <strong>${ex.name} (+${formatEuro(ex.price)})</strong>
          <small>${ex.note} · +${ex.duration} min</small>
        </div>
      </label>
    `
      )
      .join('');

    $$('input[type="checkbox"]', container).forEach((cb) => {
      cb.addEventListener('change', () => {
        if (cb.checked) state.selectedExtras.add(cb.value);
        else state.selectedExtras.delete(cb.value);
        updateSummary();
      });
    });
  };

  const findNextOpenDate = () => {
    for (let offset = 0; offset <= 30; offset++) {
      const candidate = new Date(today);
      candidate.setDate(today.getDate() + offset);
      if (candidate.getDay() === 0) continue; // Closed Sundays
      return toISODate(candidate);
    }
    return toISODate(today);
  };

  const renderCalendar = () => {
    const daysEl = $('#calendar-days');
    const monthLabel = $('#cal-month-label');
    if (!daysEl || !monthLabel) return;

    const year = state.calYear;
    const month = state.calMonth;
    monthLabel.textContent = `${MONTHS_ES[month]} ${year}`;

    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const startOffset = (firstDay.getDay() + 6) % 7;

    let html = '';
    for (let i = 0; i < startOffset; i++) {
      html += '<span class="cal-spacer" aria-hidden="true"></span>';
    }

    for (let d = 1; d <= lastDay.getDate(); d++) {
      const dateObj = new Date(year, month, d);
      const iso = toISODate(dateObj);
      const isPast = dateObj < today;
      const isSunday = dateObj.getDay() === 0;
      const disabled = isPast || isSunday;
      const isSelected = state.selectedDate === iso;
      const isToday = iso === toISODate(today);

      html += `
        <button
          type="button"
          class="cal-day ${isSelected ? 'is-selected' : ''} ${isToday ? 'is-today' : ''}"
          data-cal-date="${iso}"
          ${disabled ? 'disabled' : ''}
          aria-pressed="${isSelected}"
          aria-label="${formatDateLong(iso)}${disabled ? ' (cerrado)' : ''}"
        >
          ${d}
        </button>
      `;
    }

    daysEl.innerHTML = html;

    $$('[data-cal-date]', daysEl).forEach((btn) => {
      btn.addEventListener('click', () => {
        state.selectedDate = btn.dataset.calDate;
        state.selectedTime = null;
        renderCalendar();
        renderTimeSlots();
        updateSummary();
      });
    });
  };

  const renderTimeSlots = () => {
    const grid = $('#time-slots-grid');
    const heading = $('#slots-date-heading');
    const sub = $('#slots-subtitle');
    const nextBtn = $('#btn-to-step-3');
    if (!grid) return;

    if (!state.selectedDate) {
      heading.textContent = 'Horarios orientativos';
      sub.textContent = 'Seleccioná primero un día en el calendario.';
      grid.innerHTML = '';
      if (nextBtn) nextBtn.disabled = true;
      return;
    }

    heading.textContent = formatDateLong(state.selectedDate);
    sub.textContent = 'Elegí la franja horaria que mejor te quede.';

    const userBooked = getUserBookedSlotsForDate(state.selectedDate);
    grid.innerHTML = DATA.timeSlots
      .map((time) => {
        const alreadyRequestedByUser = userBooked.has(time);
        const isSelected = state.selectedTime === time && !alreadyRequestedByUser;
        return `
        <button
          type="button"
          class="slot-btn ${isSelected ? 'is-selected' : ''}"
          role="radio"
          aria-checked="${isSelected}"
          data-slot="${time}"
          ${alreadyRequestedByUser ? 'disabled' : ''}
        >
          <span>${time} h</span>
          <span class="slot-status">${alreadyRequestedByUser ? 'Ya pedido' : isSelected ? 'Elegido' : 'Disponible'}</span>
        </button>
      `;
      })
      .join('');

    $$('[data-slot]', grid).forEach((btn) => {
      btn.addEventListener('click', () => {
        state.selectedTime = btn.dataset.slot;
        renderTimeSlots();
        updateSummary();
      });
    });

    if (nextBtn) nextBtn.disabled = !state.selectedTime;
  };

  const updateSummary = () => {
    const svc = getSelectedService();
    const extras = getSelectedExtrasList();
    const { total, duration, deposit, payNow, payLabel, balance } = getTotals();

    $('#sum-service').textContent = svc.name;
    $('#sum-duration').textContent = `${duration} min`;
    $('#step1-duration').textContent = `${duration} min`;

    const extrasRow = $('#sum-extras-row');
    if (extras.length) {
      extrasRow.hidden = false;
      $('#sum-extras').textContent = extras.map((e) => e.name).join(', ');
    } else {
      extrasRow.hidden = true;
    }

    $('#sum-date').textContent = formatDateLong(state.selectedDate);
    $('#sum-time').textContent = state.selectedTime ? `${state.selectedTime} h` : 'Por elegir';

    $('#sum-total').textContent = formatEuro(total);
    $('#sum-pay-now-label').textContent = payLabel;
    $('#sum-pay-now').textContent = formatEuro(payNow);

    const balanceRow = $('#sum-balance-row');
    if (state.payChoice === 'bizum-deposit' && balance > 0) {
      balanceRow.hidden = false;
      $('#sum-balance').textContent = formatEuro(balance);
    } else {
      balanceRow.hidden = true;
    }

    $('#studio-amount-label').textContent = `${formatEuro(total)} en tu cita`;
    $('#deposit-amount-label').textContent = `${formatEuro(deposit)} por Bizum`;
    $('#full-amount-label').textContent = `${formatEuro(total)} por Bizum`;

    const bizumBox = $('#bizum-instructions');
    if (bizumBox) {
      const showBizum = state.payChoice === 'bizum-deposit' || state.payChoice === 'bizum-full';
      bizumBox.hidden = !showBizum;
      if (showBizum) {
        const clientName = $('#client-name')?.value.trim() || 'Tu nombre';
        const kind = state.payChoice === 'bizum-deposit' ? 'Seña' : 'Turno';
        $('#bizum-concept-preview').textContent =
          `Importe: ${formatEuro(payNow)} · Concepto: ${kind} ${clientName}`;
      }
    }
  };

  const goToStep = (stepNum) => {
    state.currentStep = stepNum;

    $$('[data-step-panel]').forEach((panel) => {
      const panelStep = Number(panel.dataset.stepPanel);
      panel.hidden = panelStep !== stepNum;
    });

    $$('#booking-stepper .step-pill').forEach((pill) => {
      const s = Number(pill.dataset.step);
      pill.classList.toggle('is-active', s === stepNum);
      pill.classList.toggle('is-done', s < stepNum || stepNum === 4);
    });

    if (stepNum === 2) {
      if (!state.selectedDate) {
        state.selectedDate = findNextOpenDate();
        const d = parseISODate(state.selectedDate);
        state.calYear = d.getFullYear();
        state.calMonth = d.getMonth();
      }
      renderCalendar();
      renderTimeSlots();
    }

    updateSummary();
  };

  const buildWhatsAppMessage = (booking) => {
    const extrasText = booking.extras.length ? `\n• Extras: ${booking.extras.join(', ')}` : '';
    const igText = booking.clientInstagram ? ` (${booking.clientInstagram})` : '';
    const notesText = booking.notes ? `\n• Idea / nota: ${booking.notes}` : '';

    let payText = `Pago en el estudio (${booking.total} €)`;
    if (booking.payChoice === 'bizum-deposit') {
      payText = `Seña por Bizum de ${booking.payNow} € (resto en estudio: ${booking.balance} €)`;
    } else if (booking.payChoice === 'bizum-full') {
      payText = `Pago total por Bizum (${booking.total} €)`;
    }

    return (
      `¡Hola Azul! Quiero pedir un turno desde la web de Azul Nails Studio ✨\n\n` +
      `• Ref: ${booking.code}\n` +
      `• Nombre: ${booking.clientName}${igText}\n` +
      `• Servicio: ${booking.serviceName}${extrasText}\n` +
      `• Día y hora preferidos: ${formatDateLong(booking.date)} a las ${booking.time} h\n` +
      `• Forma / largo: ${booking.shape}\n` +
      `• Forma de pago: ${payText}${notesText}\n\n` +
      `¿Me confirmás si te viene bien ese horario? 💅`
    );
  };

  const buildWhatsAppLink = (booking) =>
    `https://wa.me/${DATA.studio.phoneRaw}?text=${encodeURIComponent(buildWhatsAppMessage(booking))}`;

  const downloadICS = (booking) => {
    const [y, m, d] = booking.date.split('-').map(Number);
    const [hh, mm] = booking.time.split(':').map(Number);
    const start = new Date(y, m - 1, d, hh, mm);
    const end = new Date(start.getTime() + booking.duration * 60000);

    const fmtICS = (dt) =>
      `${dt.getFullYear()}${pad2(dt.getMonth() + 1)}${pad2(dt.getDate())}T${pad2(dt.getHours())}${pad2(dt.getMinutes())}00`;

    const ics = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Azul Nails Studio//Turnos//ES',
      'BEGIN:VEVENT',
      `UID:${booking.code}@azulnailsstudio`,
      `DTSTAMP:${fmtICS(new Date())}`,
      `DTSTART:${fmtICS(start)}`,
      `DTEND:${fmtICS(end)}`,
      `SUMMARY:Turno Azul Nails Studio — ${booking.serviceName}`,
      `LOCATION:${DATA.studio.address}, ${DATA.studio.city}`,
      `DESCRIPTION:Ref ${booking.code}. WhatsApp y Bizum: ${DATA.studio.phoneDisplay}.`,
      'END:VEVENT',
      'END:VCALENDAR'
    ].join('\r\n');

    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `turno-azul-nails-${booking.code}.ics`;
    document.body.append(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const completeBooking = () => {
    const svc = getSelectedService();
    const extras = getSelectedExtrasList();
    const { total, duration, payNow, payLabel, balance } = getTotals();

    const code = `AZUL-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
    const booking = {
      code,
      createdAt: new Date().toISOString(),
      serviceId: svc.id,
      serviceName: svc.name,
      extras: extras.map((e) => e.name),
      duration,
      date: state.selectedDate,
      time: state.selectedTime,
      clientName: $('#client-name').value.trim(),
      clientPhone: $('#client-phone').value.trim(),
      clientInstagram: $('#client-instagram').value.trim(),
      shape: $('#client-shape').value,
      notes: $('#client-notes').value.trim(),
      total,
      payChoice: state.payChoice,
      payNow,
      payLabel,
      balance,
      status: 'requested'
    };

    const all = loadBookings();
    all.unshift(booking);
    saveBookings(all);
    state.lastConfirmedBooking = booking;

    const bizumLine =
      booking.payChoice === 'studio'
        ? `<div class="receipt-row"><span>Forma de pago</span><strong>En el estudio (${formatEuro(booking.total)})</strong></div>`
        : `<div class="receipt-row"><span>Forma de pago</span><strong>${booking.payLabel}: ${formatEuro(booking.payNow)} (Bizum 622 652 816)</strong></div>` +
          (booking.balance > 0
            ? `<div class="receipt-row"><span>Resto en el estudio</span><strong>${formatEuro(booking.balance)}</strong></div>`
            : '');

    $('#receipt-details').innerHTML = `
      <div class="receipt-row"><span>Referencia</span><span class="receipt-code">${booking.code}</span></div>
      <div class="receipt-row"><span>Clienta</span><strong>${booking.clientName}</strong></div>
      <div class="receipt-row"><span>Servicio</span><strong>${booking.serviceName}</strong></div>
      ${booking.extras.length ? `<div class="receipt-row"><span>Extras</span><strong>${booking.extras.join(', ')}</strong></div>` : ''}
      <div class="receipt-row"><span>Día y hora</span><strong>${formatDateLong(booking.date)} · ${booking.time} h</strong></div>
      <div class="receipt-row"><span>Ubicación</span><strong>Calle Cervantes · Peluquería Aquario</strong></div>
      ${bizumLine}
    `;

    $('#btn-confirm-whatsapp').href = buildWhatsAppLink(booking);
    goToStep(4);
    showToast(`Solicitud ${booking.code} lista para enviar por WhatsApp`);
  };

  // ==================== MY BOOKINGS MODAL ====================
  const updateBookingsBadge = () => {
    const active = loadBookings().filter((b) => b.status !== 'cancelled');
    const badge = $('#bookings-count');
    if (!badge) return;
    badge.textContent = String(active.length);
    badge.hidden = active.length === 0;
  };

  const renderMyBookings = () => {
    const container = $('#my-bookings-list');
    if (!container) return;

    const list = loadBookings().filter((b) => b.status !== 'cancelled');
    if (!list.length) {
      container.innerHTML = `
        <div class="empty-state">
          <p>Todavía no pediste ninguna cita desde este navegador.</p>
          <button type="button" class="btn btn-primary" id="btn-empty-book">Pedir mi primer turno</button>
        </div>
      `;
      $('#btn-empty-book')?.addEventListener('click', () => {
        $('#bookings-dialog').close();
        $('#reservar')?.scrollIntoView({ behavior: 'smooth' });
      });
      return;
    }

    container.innerHTML = list
      .map(
        (b) => `
      <article class="booking-item-card">
        <div class="booking-item-top">
          <strong class="receipt-code">${b.code}</strong>
          <span class="status-pill">${b.payLabel} · ${formatEuro(b.payNow)}</span>
        </div>
        <strong>${b.serviceName}</strong>
        <div class="booking-item-meta">
          ${formatDateLong(b.date)} · ${b.time} h (${b.duration} min)<br>
          ${DATA.studio.address}
        </div>
        <div class="booking-item-actions">
          <a href="${buildWhatsAppLink(b)}" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm">
            Enviar por WhatsApp
          </a>
          <button type="button" class="btn btn-outline btn-sm" data-ics-code="${b.code}">
            Calendario (.ics)
          </button>
          <button type="button" class="btn btn-ghost btn-sm" data-cancel-code="${b.code}">
            Eliminar
          </button>
        </div>
      </article>
    `
      )
      .join('');

    $$('[data-ics-code]', container).forEach((btn) => {
      btn.addEventListener('click', () => {
        const b = list.find((item) => item.code === btn.dataset.icsCode);
        if (b) downloadICS(b);
      });
    });

    $$('[data-cancel-code]', container).forEach((btn) => {
      btn.addEventListener('click', () => {
        const code = btn.dataset.cancelCode;
        const all = loadBookings().map((item) =>
          item.code === code ? { ...item, status: 'cancelled' } : item
        );
        saveBookings(all);
        renderMyBookings();
        renderTimeSlots();
        showToast(`Solicitud ${code} eliminada.`);
      });
    });
  };

  // ==================== REVIEWS ====================
  const renderReviews = () => {
    const grid = $('#reviews-grid');
    if (!grid) return;

    const reviews = loadReviews();
    const avg = (reviews.reduce((sum, r) => sum + Number(r.rating), 0) / reviews.length).toFixed(1);

    $('#avg-rating').textContent = avg;
    $('#total-reviews-count').textContent = String(reviews.length);
    $('#hero-rating').textContent = avg;
    $('#hero-review-count').textContent = String(reviews.length);

    grid.innerHTML = reviews
      .map((r) => {
        const initial = r.name.trim().charAt(0).toUpperCase();
        const stars = '★'.repeat(r.rating) + '☆'.repeat(5 - r.rating);
        return `
        <article class="review-card">
          <div class="review-head">
            <div class="review-author">
              <div class="review-avatar" aria-hidden="true">${initial}</div>
              <div>
                <strong>${r.name}</strong>
                <span>${r.handle || 'Clienta del estudio'}</span>
              </div>
            </div>
            <div class="stars" aria-label="${r.rating} de 5 estrellas">${stars}</div>
          </div>
          <p class="review-comment">“${r.comment}”</p>
          <div class="review-foot">
            <span class="review-service-tag">${r.service}</span>
            <span>${r.date}</span>
          </div>
        </article>
      `;
      })
      .join('');
  };

  // ==================== EVENT WIRING ====================
  const wireEvents = () => {
    // Mobile menu
    const menuBtn = $('#btn-mobile-menu');
    const mobileNav = $('#mobile-nav');
    menuBtn?.addEventListener('click', () => {
      const open = !mobileNav.hidden;
      mobileNav.hidden = open;
      menuBtn.setAttribute('aria-expanded', String(!open));
    });
    $$('a', mobileNav).forEach((link) => {
      link.addEventListener('click', () => {
        mobileNav.hidden = true;
        menuBtn?.setAttribute('aria-expanded', 'false');
      });
    });

    // Service filters
    $$('#service-filters .filter-chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        $$('#service-filters .filter-chip').forEach((c) => {
          c.classList.remove('is-active');
          c.setAttribute('aria-selected', 'false');
        });
        chip.classList.add('is-active');
        chip.setAttribute('aria-selected', 'true');
        renderServices(chip.dataset.filter);
      });
    });

    // Gallery filters
    $$('#gallery-filters .filter-chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        $$('#gallery-filters .filter-chip').forEach((c) => {
          c.classList.remove('is-active');
          c.setAttribute('aria-selected', 'false');
        });
        chip.classList.add('is-active');
        chip.setAttribute('aria-selected', 'true');
        renderGallery(chip.dataset.gallery);
      });
    });

    // Lightbox dialog
    $('#btn-close-lightbox')?.addEventListener('click', () => $('#lightbox-dialog').close());
    $('#btn-lightbox-book')?.addEventListener('click', () => {
      const item = state.activeLightboxItem;
      $('#lightbox-dialog').close();
      if (item) selectServiceAndScroll(item.serviceId, item.title);
    });

    // Step navigation
    $('#btn-to-step-2')?.addEventListener('click', () => goToStep(2));
    $('#btn-to-step-3')?.addEventListener('click', () => {
      if (!state.selectedDate || !state.selectedTime) return;
      goToStep(3);
    });
    $$('[data-go-step]').forEach((btn) => {
      btn.addEventListener('click', () => goToStep(Number(btn.dataset.goStep)));
    });

    // Calendar month nav
    $('#cal-prev')?.addEventListener('click', () => {
      const prev = new Date(state.calYear, state.calMonth - 1, 1);
      const minMonth = new Date(today.getFullYear(), today.getMonth(), 1);
      if (prev < minMonth) return;
      state.calYear = prev.getFullYear();
      state.calMonth = prev.getMonth();
      renderCalendar();
    });

    $('#cal-next')?.addEventListener('click', () => {
      const next = new Date(state.calYear, state.calMonth + 1, 1);
      state.calYear = next.getFullYear();
      state.calMonth = next.getMonth();
      renderCalendar();
    });

    // Step 3: Payment choice radios & live Bizum concept preview
    $$('input[name="pay-choice"]').forEach((radio) => {
      radio.addEventListener('change', () => {
        state.payChoice = radio.value;
        $$('.pay-mode-card').forEach((card) => {
          card.classList.toggle('is-selected', card.querySelector('input').checked);
        });
        updateSummary();
      });
    });

    $('#client-name')?.addEventListener('input', () => {
      if (state.payChoice !== 'studio') updateSummary();
    });

    // Copy Bizum number
    $('#btn-copy-bizum')?.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(DATA.studio.bizumNumber);
        showToast('Número Bizum (622 652 816) copiado');
      } catch {
        showToast('Bizum: 622 652 816');
      }
    });

    // Step 3: Submit booking -> Confirmation + WhatsApp ready
    $('#booking-confirm-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const form = e.currentTarget;
      if (!form.checkValidity()) {
        form.reportValidity();
        form.querySelector(':invalid')?.focus();
        return;
      }
      completeBooking();
    });

    // Confirmation actions
    $('#btn-copy-message')?.addEventListener('click', async () => {
      if (!state.lastConfirmedBooking) return;
      try {
        await navigator.clipboard.writeText(buildWhatsAppMessage(state.lastConfirmedBooking));
        showToast('Mensaje copiado — podés pegarlo en WhatsApp');
      } catch {
        showToast('Tocá el botón de WhatsApp para enviarlo directo');
      }
    });

    $('#btn-download-ics')?.addEventListener('click', () => {
      if (state.lastConfirmedBooking) downloadICS(state.lastConfirmedBooking);
    });

    $('#btn-new-booking')?.addEventListener('click', () => {
      state.selectedDate = null;
      state.selectedTime = null;
      state.selectedExtras.clear();
      renderBookingExtras();
      goToStep(1);
    });

    // My bookings modal
    $('#btn-open-bookings')?.addEventListener('click', () => {
      renderMyBookings();
      $('#bookings-dialog').showModal();
    });
    $('#btn-close-bookings')?.addEventListener('click', () => $('#bookings-dialog').close());

    // Review modal & star picker
    const reviewDialog = $('#review-dialog');
    $('#btn-open-review')?.addEventListener('click', () => reviewDialog.showModal());
    $('#btn-close-review')?.addEventListener('click', () => reviewDialog.close());
    $('#btn-cancel-review')?.addEventListener('click', () => reviewDialog.close());

    $$('#star-picker .star-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.reviewStars = Number(btn.dataset.stars);
        $$('#star-picker .star-btn').forEach((s) => {
          s.classList.toggle('is-active', Number(s.dataset.stars) <= state.reviewStars);
        });
      });
    });

    $('#review-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const form = e.currentTarget;
      if (!form.checkValidity()) {
        form.reportValidity();
        form.querySelector(':invalid')?.focus();
        return;
      }

      const now = new Date();
      const handleRaw = $('#rev-handle').value.trim();
      const formattedHandle = handleRaw
        ? handleRaw.startsWith('@')
          ? handleRaw
          : `@${handleRaw}`
        : 'Clienta del estudio';

      saveUserReview({
        id: `rev-user-${Date.now()}`,
        name: $('#rev-name').value.trim(),
        handle: formattedHandle,
        rating: state.reviewStars,
        service: $('#rev-service').value,
        date: `${now.getDate()} ${MONTHS_ES[now.getMonth()].slice(0, 3)} ${now.getFullYear()}`,
        comment: $('#rev-comment').value.trim()
      });

      form.reset();
      state.reviewStars = 5;
      $$('#star-picker .star-btn').forEach((s) => s.classList.add('is-active'));
      reviewDialog.close();
      renderReviews();
      showToast('¡Gracias por compartir tu experiencia!');
    });
  };

  // ==================== BOOT ====================
  const init = () => {
    renderServices('all');
    renderExtrasPreview();
    renderGallery('all');
    initBeforeAfter();
    renderBookingServices();
    renderBookingExtras();
    updateSummary();
    renderReviews();
    updateBookingsBadge();
    wireEvents();
    initAccessibleValidation();
    initDialogLightDismissFallback();
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
