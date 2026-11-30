// Simple calculator and UI interactions for the landing page
(() => {
  const prices = {
    base: { compact: 4000, sedan: 6000, suv: 8000, lux: 12000 },
    polish: { compact: 2000, sedan: 2500, suv: 3500, lux: 5000 },
    ceramic: { compact: 10000, sedan: 15000, suv: 20000, lux: 30000 },
    interior: { compact: 2500, sedan: 3500, suv: 4500, lux: 6500 },
    film: { compact: 8000, sedan: 12000, suv: 16000, lux: 22000 },
  };

  const carClassEl = document.getElementById('carClass');
  const checkboxes = Array.from(document.querySelectorAll('.service-checkbox'));
  const totalPriceEl = document.getElementById('totalPrice');
  const breakdownEl = document.getElementById('breakdown');
  const bookBtn = document.getElementById('bookBtn');

  function getEstimate() {
    const cls = carClassEl.value;
    let total = prices.base[cls] || 0;
    const breakdown = [{ name: 'Базовая подготовка', price: prices.base[cls] }];

    checkboxes.forEach(cb => {
      if (cb.checked) {
        const key = cb.getAttribute('data-service');
        const price = prices[key] ? prices[key][cls] : 0;
        total += price;
        const label = cb.parentElement.querySelector('.font-medium')?.textContent || key;
        breakdown.push({ name: label, price });
      }
    });

    return { total, breakdown };
  }

  function renderEstimate() {
    const { total, breakdown } = getEstimate();
    // keep ruble sign together with the number
    totalPriceEl.innerHTML = total.toLocaleString('ru-RU') + ' <span class="whitespace-nowrap">₽</span>';
    breakdownEl.innerHTML = breakdown.map(b => `<div>${b.name}: <span class="text-slate-200">${b.price.toLocaleString('ru-RU')} ₽</span></div>`).join('');
  }

  carClassEl.addEventListener('change', renderEstimate);
  checkboxes.forEach(cb => cb.addEventListener('change', renderEstimate));
  renderEstimate();

  // Book button fills form and scrolls to contact
  bookBtn.addEventListener('click', () => {
    populateContactForm();
    document.getElementById('contact').scrollIntoView({ behavior: 'smooth' });
  });

  // Populate hidden fields in the contact form with current selection
  function populateContactForm() {
    const estimate = getEstimate();
    const carClass = carClassEl.options[carClassEl.selectedIndex].textContent;
    const services = estimate.breakdown.slice(1).map(b => b.name); // first is base
    const total = estimate.total;
    const elClass = document.getElementById('form_carClass');
    const elServices = document.getElementById('form_selectedServices');
    const elTotal = document.getElementById('form_estimateTotal');
    if (elClass) elClass.value = carClass;
    if (elServices) elServices.value = services.join(', ');
    if (elTotal) elTotal.value = total;
    // also pre-select the service dropdown if a single main service is present
    const serviceSelect = document.querySelector('form#contactForm select[name="service"]');
    if (serviceSelect && services.length === 1) {
      const s = services[0].toLowerCase();
      if (s.includes('полиров')) serviceSelect.value = 'Полировка';
      else if (s.includes('керами')) serviceSelect.value = 'Керамика';
      else if (s.includes('химч') || s.includes('химчист')) serviceSelect.value = 'Химчистка';
    }
  }

  // Simple reviews carousel
  const reviews = [
    { name: 'Андрей', text: 'Потрясающий результат! Машина как новая, рекомендации 100%.' },
    { name: 'Марина', text: 'Делали керамику — все ровно, красиво и быстро. Вежливо и аккуратно.' },
    { name: 'Виталий', text: 'Химчистка спасла салон. Запаха нет, все чисто. Спасибо команде.' },
  ];
  let reviewIndex = 0;
  const reviewsContainer = document.getElementById('reviewsContainer');
  const prevBtn = document.getElementById('prevReview');
  const nextBtn = document.getElementById('nextReview');

  function renderReview(i) {
    const r = reviews[i];
    reviewsContainer.innerHTML = `
      <div class="flex items-start gap-4">
        <div class="w-12 h-12 rounded-full bg-slate-800 flex items-center justify-center text-xl">${r.name[0]}</div>
        <div>
          <div class="font-semibold">${r.name}</div>
          <div class="text-slate-300 mt-1">${r.text}</div>
        </div>
      </div>
    `;
  }
  renderReview(reviewIndex);
  prevBtn.addEventListener('click', () => { reviewIndex = (reviewIndex - 1 + reviews.length) % reviews.length; renderReview(reviewIndex); });
  nextBtn.addEventListener('click', () => { reviewIndex = (reviewIndex + 1) % reviews.length; renderReview(reviewIndex); });

  // Gallery hover effect: show after image on hover
  const galleryCards = Array.from(document.querySelectorAll('#gallery .relative'));
  galleryCards.forEach(card => {
    const after = card.querySelector('.after-img');
    if (!after) return;
    card.addEventListener('mouseenter', () => { after.style.opacity = '1'; });
    card.addEventListener('mouseleave', () => { after.style.opacity = '0'; });
  });

  // FAQ toggle
  const faqItems = Array.from(document.querySelectorAll('.faq-item'));
  const faqAnswers = Array.from(document.querySelectorAll('.faq-answer'));
  // Initialize answers closed and hidden
  faqAnswers.forEach(a => { a.style.maxHeight = '0px'; a.classList.remove('open'); });
  faqItems.forEach((btn, idx) => {
    btn.addEventListener('click', () => {
      const ans = faqAnswers[idx];
      const isOpen = ans.classList.contains('open');
      // close all
      faqAnswers.forEach(a => { a.style.maxHeight = '0px'; a.classList.remove('open'); });
      // toggle selected
      if (!isOpen) {
        ans.classList.add('open');
        // set max-height to scrollHeight so it animates open
        const target = ans.scrollHeight + 20;
        ans.style.maxHeight = target + 'px';
      }
    });
  });

  // Form handling (simple mock)
  const form = document.getElementById('contactForm');
  const formMessage = document.getElementById('formMessage');
  // Modal elements (created in HTML dynamically)
  function openSuccessModal(detailsHtml) {
    // create modal backdrop
    let modal = document.getElementById('successModal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'successModal';
      modal.className = 'fixed inset-0 z-50 flex items-center justify-center';
      modal.innerHTML = `
        <div class="absolute inset-0 bg-black/70"></div>
        <div class="relative max-w-xl w-full p-6 glass rounded-xl z-10">
          <h4 class="text-2xl font-bold">Заявка принята!</h4>
          <div class="mt-3 text-slate-300">Мы свяжемся с вами в ближайшее время. Детали заявки:</div>
          <div id="modalDetails" class="mt-3 text-slate-200 text-sm">${detailsHtml}</div>
          <div class="mt-6 flex justify-end">
            <button id="closeModalBtn" class="px-4 py-2 rounded-md btn-accent text-black">Отлично</button>
          </div>
        </div>
      `;
      document.body.appendChild(modal);

      // close handlers
      modal.querySelector('#closeModalBtn').addEventListener('click', () => modal.remove());
      modal.addEventListener('click', (ev) => { if (ev.target === modal) modal.remove(); });
      document.addEventListener('keydown', function onEsc(e) { if (e.key === 'Escape') { modal.remove(); document.removeEventListener('keydown', onEsc); } });
    } else {
      const details = modal.querySelector('#modalDetails');
      if (details) details.innerHTML = detailsHtml;
      modal.style.display = 'flex';
    }
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    formMessage.textContent = 'Отправка...';
    const estimate = getEstimate();
    const selected = estimate.breakdown.map(b => `${b.name}: ${b.price.toLocaleString('ru-RU')} ₽`).join('<br/>');
    setTimeout(() => {
      formMessage.textContent = '';
      openSuccessModal(`<strong>Итог:</strong> ${estimate.total.toLocaleString('ru-RU')} ₽<br/><br/><strong>Услуги:</strong><br/>${selected}`);
      form.reset();
      renderEstimate();
    }, 900);
  });
})();
