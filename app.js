/* =========================================================
   ДИАБЛО — 60FPS BUILDERS, MOBILE LIQUID GLASS & CART LOGIC
   ========================================================= */

(function () {
  'use strict';

  const STORAGE_KEY = 'diablo_cart_v3';

  const state = {
    cart: loadCart(),
    promoCode: null,
    pizzaFilter: 'all',
    seenStories: new Set(),

    pizzaCfg: {
      pizza: null,
      size: 30,
      dough: 'traditional',
      bjuMode: '100g',
      removed: new Set(),
      addons: new Set()
    },

    halvesCfg: {
      leftId: 'diablo',
      rightId: 'pesto',
      activeSide: 'left',
      size: 35,
      dough: 'traditional'
    },

    dodsterCfg: {
      baseItem: null,
      bjuMode: 'whole',
      addons: new Set()
    },

    storyIndex: 0,
    storyTimer: null,
    trackerTimers: []
  };

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  function formatPrice(n) {
    return `${Math.round(n).toLocaleString('ru-RU')} ₽`;
  }

  function loadCart() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  function saveCart() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.cart));
    } catch {}
  }

  function showToast(msg) {
    const container = $('#toastContainer');
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = msg;
    container.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(8px)';
      el.style.transition = 'opacity 0.2s ease, transform 0.2s ease';
      setTimeout(() => el.remove(), 220);
    }, 2200);
  }

  function updateSegmentedThumb(container) {
    if (!container) return;
    const thumb = container.querySelector('.segmented-thumb');
    const btns = Array.from(container.querySelectorAll('.segmented-btn'));
    const activeIdx = btns.findIndex((b) => b.classList.contains('active'));
    if (!thumb || activeIdx < 0) return;
    const widthPct = 100 / btns.length;
    thumb.style.width = `calc(${widthPct}% - 6px)`;
    thumb.style.transform = `translateX(calc(${activeIdx * 100}% + ${activeIdx * 6}px))`;
  }

  function refreshAllThumbs() {
    $$('.segmented-control').forEach(updateSegmentedThumb);
  }

  function resetHeroScrollGlass(dialogEl) {
    if (!dialogEl) return;
    dialogEl.scrollTop = 0;
    dialogEl.style.setProperty('--hero-blur', '0px');
    dialogEl.style.setProperty('--hero-dim', '0');
    dialogEl.style.setProperty('--title-opacity', '0');
    dialogEl.style.setProperty('--edit-pill-opacity', '1');
  }

  function openModal(el) {
    el.hidden = false;
    document.body.classList.add('modal-open');
    el.querySelectorAll('.config-scroll, .modal-configurator').forEach((s) => {
      s.scrollTop = 0;
    });
    resetHeroScrollGlass(el.querySelector('.modal-dialog'));
    requestAnimationFrame(() => {
      el.querySelectorAll('.segmented-control').forEach(updateSegmentedThumb);
    });
  }

  function closeAllModals() {
    $$('.modal-backdrop').forEach((m) => (m.hidden = true));
    $('#cartDrawer').hidden = true;
    document.body.classList.remove('modal-open');
    clearTimeout(state.storyTimer);
    state.trackerTimers.forEach(clearTimeout);
    state.trackerTimers = [];
  }

  /* -------------------- 60FPS SCROLL-REACTIVE LIQUID GLASS ON MOBILE HERO -------------------- */
  function bindMobileHeroBlur(dialogEl) {
    if (!dialogEl) return;
    let ticking = false;
    dialogEl.addEventListener(
      'scroll',
      () => {
        if (window.innerWidth > 680 || ticking) return;
        ticking = true;
        requestAnimationFrame(() => {
          const y = dialogEl.scrollTop;
          const progress = Math.min(1, Math.max(0, (y - 20) / 170));
          dialogEl.style.setProperty('--hero-blur', `${(progress * 24).toFixed(1)}px`);
          dialogEl.style.setProperty('--hero-dim', (progress * 0.24).toFixed(3));
          dialogEl.style.setProperty('--title-opacity', progress > 0.28 ? Math.min(1, (progress - 0.28) / 0.35).toFixed(2) : '0');
          dialogEl.style.setProperty('--edit-pill-opacity', Math.max(0, 1 - y / 45).toFixed(2));
          ticking = false;
        });
      },
      { passive: true }
    );
  }

  /* -------------------- LIQUID GLASS CURSOR SHEEN -------------------- */
  function initGlassSheen() {
    $$('[data-glass-sheen]').forEach((el) => {
      let raf = false;
      el.addEventListener('pointermove', (e) => {
        if (raf) return;
        raf = true;
        requestAnimationFrame(() => {
          const rect = el.getBoundingClientRect();
          el.style.setProperty('--mx', `${e.clientX - rect.left}px`);
          el.style.setProperty('--my', `${e.clientY - rect.top}px`);
          raf = false;
        });
      });
    });
  }

  /* -------------------- RENDER STORIES -------------------- */
  function renderStories() {
    const track = $('#storiesTrack');
    track.innerHTML = DIABLO_DATA.stories
      .map(
        (st, idx) => `
      <article class="story-card ${state.seenStories.has(st.id) ? 'seen' : ''}" data-story-idx="${idx}" tabindex="0" role="button">
        <div class="story-card-inner">
          <img class="story-card-bg" src="${st.bg}" alt="${st.title}" loading="lazy" />
          <div class="story-card-scrim"></div>
          <span class="story-card-badge">${st.badge}</span>
          <span class="story-card-title">${st.title}</span>
        </div>
      </article>`
      )
      .join('');

    $$('.story-card', track).forEach((card) => {
      card.addEventListener('click', () => openStory(Number(card.dataset.storyIdx)));
    });
  }

  function openStory(idx) {
    state.storyIndex = idx;
    const st = DIABLO_DATA.stories[idx];
    if (!st) return closeAllModals();
    state.seenStories.add(st.id);
    renderStories();

    const modal = $('#storyModal');
    $('#storyMediaBg').style.backgroundImage = `url('${st.bg}')`;
    $('#storyTag').textContent = st.badge;
    $('#storyTitle').textContent = st.title;
    $('#storyDesc').textContent = st.desc;
    $('#storyCtaBtn').textContent = st.cta;

    $('#storyProgressBars').innerHTML = DIABLO_DATA.stories
      .map(
        (_, i) => `
      <div class="story-bar ${i < idx ? 'done' : ''} ${i === idx ? 'active' : ''}">
        <div class="story-bar-fill"></div>
      </div>`
      )
      .join('');

    openModal(modal);
    clearTimeout(state.storyTimer);
    state.storyTimer = setTimeout(() => {
      if (state.storyIndex + 1 < DIABLO_DATA.stories.length) openStory(state.storyIndex + 1);
      else closeAllModals();
    }, 5000);
  }

  /* -------------------- RENDER POPULAR -------------------- */
  function renderPopular() {
    const items = [
      { type: 'pizza', ref: DIABLO_DATA.pizzas[0], priceLabel: 'от 549 ₽' },
      { type: 'dodster', ref: DIABLO_DATA.dodstersMenu[0], priceLabel: 'от 239 ₽' },
      { type: 'pizza', ref: DIABLO_DATA.pizzas[1], priceLabel: 'от 519 ₽' },
      { type: 'pizza', ref: DIABLO_DATA.pizzas[2], priceLabel: 'от 449 ₽' },
      { type: 'dodster', ref: DIABLO_DATA.dodstersMenu[1], priceLabel: 'от 229 ₽' }
    ];

    const track = $('#popularTrack');
    track.innerHTML = items
      .map(
        (it, i) => `
      <article class="popular-card" data-pop-idx="${i}">
        <img src="${it.ref.img}" alt="${it.ref.name}" loading="lazy" />
        <div class="popular-info">
          <span class="popular-name">${it.ref.name}</span>
          <span class="popular-price">${it.priceLabel}</span>
        </div>
      </article>`
      )
      .join('');

    $$('.popular-card', track).forEach((el) => {
      el.addEventListener('click', () => {
        const it = items[Number(el.dataset.popIdx)];
        if (it.type === 'pizza') openPizzaModal(it.ref.id);
        else openDodsterModal(it.ref.id);
      });
    });
  }

  /* -------------------- RENDER MENU GRIDS -------------------- */
  function renderPizzas() {
    const grid = $('#pizzasGrid');
    const filtered = DIABLO_DATA.pizzas.filter(
      (p) => state.pizzaFilter === 'all' || p.categories.includes(state.pizzaFilter)
    );

    const halvesCard =
      state.pizzaFilter === 'all'
        ? `
      <article class="product-card" data-action="halves">
        <div class="product-card-top">
          <div class="product-img-wrap">
            <span class="product-tag tag-builder">Конструктор</span>
            <div class="product-split-thumb">
              <img src="assets/images/pizza-diablo.webp" alt="" class="split-half-left" />
              <img src="assets/images/pizza-cheese.webp" alt="" class="split-half-right" />
              <span class="split-seam"></span>
            </div>
          </div>
          <div class="product-mobile-body">
            <h3 class="product-title">Пицца из половинок</h3>
            <p class="product-desc">Два вкуса в одной пицце 30 или 35 см на традиционном или тонком тесте</p>
            <div class="product-card-bottom">
              <div class="product-price-wrap"><span class="product-price">от 699 ₽</span></div>
              <button type="button" class="btn-dodo-soft">Собрать</button>
            </div>
          </div>
        </div>
      </article>`
        : '';

    grid.innerHTML =
      halvesCard +
      filtered
        .map(
          (p) => `
      <article class="product-card" data-pizza-id="${p.id}">
        <div class="product-card-top">
          <div class="product-img-wrap">
            ${p.tag ? `<span class="product-tag ${p.tag.cls}">${p.tag.label}</span>` : ''}
            <img src="${p.img}" alt="${p.name}" loading="lazy" />
          </div>
          <div class="product-mobile-body">
            <h3 class="product-title">${p.name}</h3>
            <p class="product-desc">${p.desc}</p>
            <div class="product-card-bottom">
              <div class="product-price-wrap"><span class="product-price">от ${formatPrice(p.prices[25])}</span></div>
              <button type="button" class="btn-dodo-soft">от ${formatPrice(p.prices[25])}</button>
            </div>
          </div>
        </div>
      </article>`
        )
        .join('');

    syncProductButtonLabels();

    $$('.product-card', grid).forEach((card) => {
      card.addEventListener('click', () => {
        if (card.dataset.action === 'halves') openHalvesModal();
        else openPizzaModal(card.dataset.pizzaId);
      });
    });
  }

  function renderDodstersGrid() {
    const grid = $('#dodstersGrid');
    grid.innerHTML = DIABLO_DATA.dodstersMenu
      .map(
        (item) => `
      <article class="product-card" data-dodster-id="${item.id}">
        <div class="product-card-top">
          <div class="product-img-wrap">
            ${item.tag ? `<span class="product-tag ${item.tag.cls}">${item.tag.label}</span>` : ''}
            <img src="${item.img}" alt="${item.name}" loading="lazy" />
          </div>
          <div class="product-mobile-body">
            <h3 class="product-title">${item.name}</h3>
            <p class="product-desc">${item.desc}</p>
            <div class="product-card-bottom">
              <div class="product-price-wrap"><span class="product-price">${formatPrice(item.basePrice)}</span></div>
              <button type="button" class="btn-dodo-soft">${window.innerWidth <= 680 ? formatPrice(item.basePrice) : 'Выбрать'}</button>
            </div>
          </div>
        </div>
      </article>`
      )
      .join('');

    $$('.product-card', grid).forEach((card) => {
      card.addEventListener('click', () => openDodsterModal(card.dataset.dodsterId));
    });
  }

  function syncProductButtonLabels() {
    const isMobile = window.innerWidth <= 680;
    $$('#pizzasGrid .product-card[data-pizza-id]').forEach((card) => {
      const p = DIABLO_DATA.pizzas.find((x) => x.id === card.dataset.pizzaId);
      const btn = card.querySelector('.btn-dodo-soft');
      if (p && btn) btn.textContent = isMobile ? `от ${formatPrice(p.prices[25])}` : 'Выбрать';
    });
    $$('#dodstersGrid .product-card[data-dodster-id]').forEach((card) => {
      const d = DIABLO_DATA.dodstersMenu.find((x) => x.id === card.dataset.dodsterId);
      const btn = card.querySelector('.btn-dodo-soft');
      if (d && btn) btn.textContent = isMobile ? formatPrice(d.basePrice) : 'Выбрать';
    });
  }

  function renderSliceLines(svgEl, slicesCount) {
    if (!svgEl) return;
    const cuts = slicesCount / 2; // 6->3 lines, 8->4 lines, 10->5 lines
    const lines = [];
    for (let i = 0; i < cuts; i++) {
      const angle = (i * Math.PI) / cuts;
      const dx = Math.cos(angle) * 94;
      const dy = Math.sin(angle) * 94;
      lines.push(
        `<line x1="${(100 - dx).toFixed(1)}" y1="${(100 - dy).toFixed(1)}" x2="${(100 + dx).toFixed(1)}" y2="${(100 + dy).toFixed(1)}" stroke="rgba(255,255,255,0.75)" stroke-width="1.35" stroke-dasharray="3 3"/>`
      );
    }
    svgEl.innerHTML = lines.join('');
  }

  /* ==================== 1. PIZZA CONFIGURATOR ==================== */
  function openPizzaModal(pizzaId) {
    const pizza = DIABLO_DATA.pizzas.find((p) => p.id === pizzaId);
    if (!pizza) return;

    state.pizzaCfg = {
      pizza,
      size: 30,
      dough: 'traditional',
      bjuMode: '100g',
      removed: new Set(),
      addons: new Set()
    };

    $('#pizzaModalTitle').textContent = pizza.name;
    $('#pizzaModalDesc').textContent = pizza.desc;
    $('#pizzaMobileTopName').textContent = pizza.name;

    renderPizzaConfigUI();
    openModal($('#pizzaModal'));
  }

  function calcPizzaPriceAndWeight() {
    const { pizza, size, dough, addons } = state.pizzaCfg;
    let price = pizza.prices[size];
    let weight = pizza.weights[size];
    if (dough === 'thin') weight = Math.round(weight * 0.84);

    addons.forEach((id) => {
      const top = DIABLO_DATA.pizzaToppings.find((t) => t.id === id);
      if (top) {
        const mult = size === 35 ? 1.15 : size === 25 ? 0.85 : 1;
        price += Math.round((top.price * mult) / 5) * 5;
        weight += top.isBorder ? 95 : 35;
      }
    });
    return { price, weight };
  }

  function getPizzaSizeImg(pizza, size, dough) {
    const base = pizza.img.replace(/\.webp$/, '');
    if (dough === 'thin') {
      const thinSize = size === 35 ? 35 : 30;
      return `${base}-${thinSize}-thin.webp`;
    }
    return `${base}-${size}.webp`;
  }

  function renderPizzaConfigUI() {
    const cfg = state.pizzaCfg;
    const { pizza, size, dough, bjuMode, removed, addons } = cfg;

    if (size === 25 && dough === 'thin') cfg.dough = 'traditional';
    if (cfg.dough === 'thin' && addons.has('cheese-border')) addons.delete('cheese-border');

    const activeDough = cfg.dough;
    const slices = DIABLO_DATA.slicesBySize[size] || 8;
    const { price, weight } = calcPizzaPriceAndWeight();

    // Model swap: Dedicated per-size (25/30/35) & Traditional vs Thin-Crust upscaled asset
    const img = $('#pizzaModalImg');
    const targetSrc = getPizzaSizeImg(pizza, size, activeDough);
    if (img.getAttribute('src') !== targetSrc) {
      img.src = targetSrc;
      img.alt = pizza.name;
    }
    img.className = `pizza-stage-img size-${size} dough-${activeDough}`;

    const sliceSvg = $('#pizzaSliceLines');
    renderSliceLines(sliceSvg, slices);
    sliceSvg.setAttribute('class', `pizza-slice-overlay size-${size} dough-${activeDough}`);

    // Cheese border halo
    const halo = $('#pizzaCheeseHalo');
    const hasCheeseBorder = activeDough === 'traditional' && addons.has('cheese-border');
    halo.className = `pizza-cheese-halo size-${size} ${hasCheeseBorder ? 'active' : ''}`;

    // Clean non-overlapping summary + added topping pills BELOW the concentric rings!
    const selectedAddons = Array.from(addons)
      .map((id) => DIABLO_DATA.pizzaToppings.find((t) => t.id === id))
      .filter(Boolean);

    const pills = [
      `<span class="stage-pill">${size} см · ${slices} кусочков · ${activeDough === 'thin' ? 'тонкое' : 'традиционное'}</span>`
    ];
    if (activeDough === 'thin') pills.push(`<span class="stage-pill accent">Без широкого бортика</span>`);
    selectedAddons.forEach((t) => {
      pills.push(
        `<button type="button" class="stage-pill removable-addon" data-stage-remove="${t.id}" title="Убрать добавку">
          <span class="stage-pill-dot" style="background:${t.color}"></span>
          <span>+ ${t.name}</span>
          <span style="opacity:.55">×</span>
        </button>`
      );
    });
    if (removed.size > 0) pills.push(`<span class="stage-pill">Убрано: ${removed.size}</span>`);

    const stagePillsEl = $('#pizzaStagePills');
    stagePillsEl.innerHTML = pills.join('');
    $$('[data-stage-remove]', stagePillsEl).forEach((b) =>
      b.addEventListener('click', () => {
        cfg.addons.delete(b.dataset.stageRemove);
        renderPizzaConfigUI();
      })
    );

    const doughText = activeDough === 'thin' ? 'тонкое тесто' : 'традиционное тесто';
    $('#pizzaModalMeta').textContent = `${size} см, ${slices} кусочков, ${doughText}, ${weight} г`;
    $('#pizzaSlicesLabel').textContent = `${slices} кусочков`;
    $('#pizzaMobileTopSize').textContent = `${size} см · ${slices} кус.`;

    // Removable ingredients
    $('#pizzaRemovableList').innerHTML = pizza.baseIngredients
      .map((ing) => {
        if (!ing.removable) {
          return `<span class="ing-chip" style="cursor:default;opacity:.7">${ing.name}</span>`;
        }
        const isRem = removed.has(ing.name);
        return `
          <button type="button" class="ing-chip ${isRem ? 'removed' : ''}" data-toggle-ing="${ing.name}">
            <span>${ing.name}</span>
            <span class="ing-chip-x">${isRem ? '+' : '×'}</span>
          </button>`;
      })
      .join('');

    $$('[data-toggle-ing]', $('#pizzaRemovableList')).forEach((btn) => {
      btn.addEventListener('click', () => {
        const name = btn.dataset.toggleIng;
        if (cfg.removed.has(name)) cfg.removed.delete(name);
        else cfg.removed.add(name);
        renderPizzaConfigUI();
      });
    });

    // Size segmented control
    const sizeCtrl = $('#pizzaSizeControl');
    $$('.segmented-btn', sizeCtrl).forEach((b) => b.classList.toggle('active', Number(b.dataset.size) === size));
    updateSegmentedThumb(sizeCtrl);

    // Dough pills
    const doughCtrl = $('#pizzaDoughControl');
    const thinBtn = doughCtrl.querySelector('[data-dough="thin"]');
    thinBtn.disabled = size === 25;
    $$('.dough-pill', doughCtrl).forEach((b) => b.classList.toggle('active', b.dataset.dough === activeDough));
    $('#pizzaDoughNote').textContent =
      size === 25 ? 'Тонкое от 30 см' : activeDough === 'thin' ? 'Узкий хрустящий край' : 'Пышный бортик';

    // Addons grid
    $('#pizzaAddonsCount').textContent = addons.size ? `Выбрано: ${addons.size}` : '';
    const addonsGrid = $('#pizzaAddonsGrid');
    addonsGrid.innerHTML = DIABLO_DATA.pizzaToppings
      .map((t) => {
        const isSel = addons.has(t.id);
        const disabled = t.isBorder && activeDough === 'thin';
        const mult = size === 35 ? 1.15 : size === 25 ? 0.85 : 1;
        const tPrice = Math.round((t.price * mult) / 5) * 5;
        return `
          <button type="button" class="addon-card ${isSel ? 'selected' : ''}" data-addon-id="${t.id}" ${disabled ? 'disabled title="Доступно на традиционном тесте"' : ''}>
            <span class="addon-check" aria-hidden="true">
              <svg width="11" height="11" viewBox="0 0 24 24" fill="none"><path d="M5 13l4 4L19 7" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>
            </span>
            <span class="addon-media-wrap">${renderToppingVisual(t)}</span>
            <span class="addon-name">${t.name}</span>
            <span class="addon-price">${formatPrice(tPrice)}</span>
          </button>`;
      })
      .join('');

    $$('.addon-card', addonsGrid).forEach((btn) => {
      btn.addEventListener('click', () => {
        if (btn.disabled) return;
        const id = btn.dataset.addonId;
        if (cfg.addons.has(id)) cfg.addons.delete(id);
        else cfg.addons.add(id);
        renderPizzaConfigUI();
      });
    });

    // BJU card
    const multBju = bjuMode === 'whole' ? weight / 100 : 1;
    const kcal = (pizza.kcalPer100 * multBju).toFixed(bjuMode === 'whole' ? 0 : 1);
    const prot = (pizza.protein * multBju).toFixed(1);
    const fat = (pizza.fat * multBju).toFixed(1);
    const carbs = (pizza.carbs * multBju).toFixed(1);

    $$('.bju-pill', $('#pizzaBjuToggle')).forEach((b) => b.classList.toggle('active', b.dataset.bju === bjuMode));
    $('#pizzaBjuMetrics').innerHTML = `
      <div class="bju-metric"><strong>${kcal}</strong><span>ккал</span></div>
      <div class="bju-metric"><strong>${prot}</strong><span>белки</span></div>
      <div class="bju-metric"><strong>${fat}</strong><span>жиры</span></div>
      <div class="bju-metric"><strong>${carbs}</strong><span>углеводы</span></div>
    `;
    $('#pizzaBjuWeight').textContent = `${weight} г · ${slices} кусочков · ${doughText}`;

    const isMobile = window.innerWidth <= 680;
    $('#pizzaAddCartBtn').textContent = isMobile ? `+ ${formatPrice(price)}` : `+ ${formatPrice(price)} · В корзину`;
  }

  /* ==================== 2. HALF & HALF PIZZA BUILDER ==================== */
  function openHalvesModal() {
    renderHalvesUI();
    openModal($('#halvesModal'));
  }

  function renderHalvesUI() {
    const { leftId, rightId, activeSide, size, dough } = state.halvesCfg;
    const leftPizza = DIABLO_DATA.pizzas.find((p) => p.id === leftId);
    const rightPizza = DIABLO_DATA.pizzas.find((p) => p.id === rightId);

    $('#halfLeftName').textContent = leftPizza.name;
    $('#halfRightName').textContent = rightPizza.name;
    $('#halfSlotLeft').classList.toggle('active', activeSide === 'left');
    $('#halfSlotRight').classList.toggle('active', activeSide === 'right');

    $('#halvesLeftImg').src = getPizzaSizeImg(leftPizza, size, dough);
    $('#halvesRightImg').src = getPizzaSizeImg(rightPizza, size, dough);
    $('#halvesDiscWrap').className = `halves-disc-wrap size-${size} dough-${dough}`;

    const sideCtrl = $('#halvesSidePicker');
    $$('.segmented-btn', sideCtrl).forEach((b) => b.classList.toggle('active', b.dataset.side === activeSide));
    updateSegmentedThumb(sideCtrl);

    const sizeCtrl = $('#halvesSizeControl');
    $$('.segmented-btn', sizeCtrl).forEach((b) => b.classList.toggle('active', Number(b.dataset.size) === size));
    updateSegmentedThumb(sizeCtrl);

    const doughCtrl = $('#halvesDoughControl');
    $$('.segmented-btn', doughCtrl).forEach((b) => b.classList.toggle('active', b.dataset.dough === dough));
    updateSegmentedThumb(doughCtrl);

    const slices = DIABLO_DATA.slicesBySize[size] || 10;
    $('#halvesModalMeta').textContent = `${size} см, ${slices} кусочков · выберите два вкуса и тесто`;
    const price = Math.round((leftPizza.prices[size] + rightPizza.prices[size]) / 2) + 30;
    $('#halvesAddCartBtn').textContent = `+ ${formatPrice(price)} · В корзину`;

    const grid = $('#halvesOptionsGrid');
    grid.innerHTML = DIABLO_DATA.pizzas
      .map((p) => {
        const isLeft = p.id === leftId;
        const isRight = p.id === rightId;
        const isSel = (activeSide === 'left' && isLeft) || (activeSide === 'right' && isRight);
        let badge = '';
        if (isLeft && isRight) badge = '<span class="half-badge-side">Обе</span>';
        else if (isLeft) badge = '<span class="half-badge-side">Левая</span>';
        else if (isRight) badge = '<span class="half-badge-side" style="background:#18181F">Правая</span>';

        return `
          <button type="button" class="half-option-card ${isSel ? 'selected' : ''}" data-half-pizza="${p.id}">
            ${badge}
            <img src="${dough === 'thin' ? p.imgThin : p.img}" alt="${p.name}" />
            <span class="half-option-name">${p.name}</span>
            <span class="half-option-price">${formatPrice(Math.round(p.prices[size] / 2))} / ½</span>
          </button>`;
      })
      .join('');

    $$('.half-option-card', grid).forEach((btn) => {
      btn.addEventListener('click', () => {
        if (state.halvesCfg.activeSide === 'left') {
          state.halvesCfg.leftId = btn.dataset.halfPizza;
          state.halvesCfg.activeSide = 'right';
        } else {
          state.halvesCfg.rightId = btn.dataset.halfPizza;
        }
        renderHalvesUI();
      });
    });
  }

  /* ==================== 3. DODSTER MODAL (FIXED BASE + ADDONS ONLY) ==================== */
  function openDodsterModal(itemId) {
    const item = DIABLO_DATA.dodstersMenu.find((x) => x.id === itemId) || DIABLO_DATA.dodstersMenu[0];
    state.dodsterCfg = {
      baseItem: item,
      bjuMode: 'whole',
      addons: new Set()
    };

    $('#dodsterModalTitle').textContent = item.name;
    $('#dodsterModalDesc').textContent = item.desc;
    $('#dodsterDesktopDesc').textContent = item.desc;
    $('#dodsterMobileTopName').textContent = item.name;
    $('#dodsterMobileTopSize').textContent = 'Стандарт';
    $('#dodsterModalImg').src = item.img;
    $('#dodsterModalImg').alt = item.name;
    $('#dodsterMobileHeroImg').src = item.heroImg || item.img;

    renderDodsterUI();
    openModal($('#dodsterModal'));
  }

  function calcDodsterTotals() {
    const cfg = state.dodsterCfg;
    const item = cfg.baseItem;
    let price = item.basePrice;
    let weight = item.weight;

    cfg.addons.forEach((aid) => {
      const a = DIABLO_DATA.pizzaToppings.find((t) => t.id === aid);
      if (a) {
        price += Math.round((a.price * 0.7) / 5) * 5;
        weight += 25;
      }
    });

    return { price, weight };
  }

  function renderDodsterUI() {
    const cfg = state.dodsterCfg;
    const item = cfg.baseItem;
    const { price, weight } = calcDodsterTotals();

    $('#dodsterModalMeta').textContent = `Стандарт · ${weight} г`;

    // Stage pills below image on desktop
    const selectedAddons = Array.from(cfg.addons)
      .map((id) => DIABLO_DATA.pizzaToppings.find((t) => t.id === id))
      .filter(Boolean);

    const pills = [`<span class="stage-pill">Стандарт · ${weight} г</span>`];
    selectedAddons.forEach((t) => {
      pills.push(
        `<button type="button" class="stage-pill removable-addon" data-d-stage-remove="${t.id}">
          <span class="stage-pill-dot" style="background:${t.color}"></span>
          <span>+ ${t.name}</span>
          <span style="opacity:.55">×</span>
        </button>`
      );
    });
    const pillsEl = $('#dodsterStagePills');
    pillsEl.innerHTML = pills.join('');
    $$('[data-d-stage-remove]', pillsEl).forEach((b) =>
      b.addEventListener('click', () => {
        cfg.addons.delete(b.dataset.dStageRemove);
        renderDodsterUI();
      })
    );

    $('#dodsterAddonsCount').textContent = cfg.addons.size ? `Выбрано: ${cfg.addons.size}` : '';
    const dodsterToppings = DIABLO_DATA.dodsterAddonIds
      .map((id) => DIABLO_DATA.pizzaToppings.find((t) => t.id === id))
      .filter(Boolean);

    $('#dodsterAddonsGrid').innerHTML = dodsterToppings
      .map((t) => {
        const isSel = cfg.addons.has(t.id);
        const aPrice = Math.round((t.price * 0.7) / 5) * 5;
        return `
          <button type="button" class="addon-card ${isSel ? 'selected' : ''}" data-d-addon="${t.id}">
            <span class="addon-check" aria-hidden="true">
              <svg width="11" height="11" viewBox="0 0 24 24" fill="none"><path d="M5 13l4 4L19 7" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>
            </span>
            <span class="addon-media-wrap">${renderToppingVisual(t)}</span>
            <span class="addon-name">${t.name}</span>
            <span class="addon-price">${formatPrice(aPrice)}</span>
          </button>`;
      })
      .join('');

    $$('[data-d-addon]').forEach((b) =>
      b.addEventListener('click', () => {
        const id = b.dataset.dAddon;
        if (cfg.addons.has(id)) cfg.addons.delete(id);
        else cfg.addons.add(id);
        renderDodsterUI();
      })
    );

    // Dodster BJU card
    const mult = cfg.bjuMode === 'whole' ? weight / 100 : 1;
    $$('.bju-pill', $('#dodsterBjuToggle')).forEach((b) => b.classList.toggle('active', b.dataset.dbju === cfg.bjuMode));
    $('#dodsterBjuMetrics').innerHTML = `
      <div class="bju-metric"><strong>${(item.kcalPer100 * mult).toFixed(1)}</strong><span>ккал</span></div>
      <div class="bju-metric"><strong>${(item.protein * mult).toFixed(1)}</strong><span>белки</span></div>
      <div class="bju-metric"><strong>${(item.fat * mult).toFixed(1)}</strong><span>жиры</span></div>
      <div class="bju-metric"><strong>${(item.carbs * mult).toFixed(1)}</strong><span>углеводы</span></div>
    `;
    $('#dodsterBjuWeight').textContent = `${weight} г · стандарт`;

    const isMobile = window.innerWidth <= 680;
    $('#dodsterAddCartBtn').textContent = isMobile ? `+ ${formatPrice(price)}` : `+ ${formatPrice(price)} · В корзину`;
  }

  /* ==================== CART ENGINE ==================== */
  function addToCart(item) {
    const existing = state.cart.find((c) => c.key === item.key);
    if (existing) existing.qty += 1;
    else state.cart.push({ ...item, qty: 1 });
    saveCart();
    renderCartUI();
    showToast(`Добавлено: ${item.name}`);
  }

  function updateQty(key, delta) {
    const idx = state.cart.findIndex((c) => c.key === key);
    if (idx < 0) return;
    state.cart[idx].qty += delta;
    if (state.cart[idx].qty <= 0) state.cart.splice(idx, 1);
    saveCart();
    renderCartUI();
  }

  function calcCartTotals() {
    const count = state.cart.reduce((s, x) => s + x.qty, 0);
    const subtotal = state.cart.reduce((s, x) => s + x.price * x.qty, 0);
    const promo = state.promoCode ? DIABLO_DATA.promoCodes[state.promoCode] : null;
    const discount = promo ? Math.round(subtotal * promo.discount) : 0;
    const total = Math.max(0, subtotal - discount);
    return { count, subtotal, discount, total, promo };
  }

  function pluralItems(n) {
    const m10 = n % 10;
    const m100 = n % 100;
    if (m10 === 1 && m100 !== 11) return `${n} товар`;
    if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return `${n} товара`;
    return `${n} товаров`;
  }

  function renderCartUI() {
    const { count, subtotal, discount, total, promo } = calcCartTotals();

    $('#navCartCount').textContent = count;
    $('#navCartCount').hidden = count === 0;
    $('#navCartDivider').hidden = count === 0;

    $('#mobileCartFloat').hidden = count === 0;
    $('#mobileCartFloatCount').textContent = count;
    $('#mobileCartFloatTotal').textContent = formatPrice(total);
    $('#mobileTabCartBadge').textContent = count;
    $('#mobileTabCartBadge').hidden = count === 0;

    const body = $('#cartBody');
    const footer = $('#cartFooter');

    if (count === 0) {
      $('#cartHeaderTitle').textContent = 'Корзина';
      $('#cartHeaderSub').textContent = 'Выберите пиццу или додстер';
      footer.hidden = true;
      body.innerHTML = `
        <div class="cart-empty">
          <div class="cart-empty-icon">
            <svg width="34" height="34" viewBox="0 0 24 24" fill="none"><path d="M12 3L3 20l9-2 9 2-9-17z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><circle cx="12" cy="12" r="1.4" fill="currentColor"/></svg>
          </div>
          <h4>Корзина пуста</h4>
          <p>Добавьте пиццу или соберите додстер из меню.</p>
          <button type="button" class="btn-dodo-primary" id="cartEmptyGoMenu">Открыть меню</button>
        </div>`;
      $('#cartEmptyGoMenu').addEventListener('click', closeAllModals);
      return;
    }

    $('#cartHeaderTitle').textContent = `${pluralItems(count)} на ${formatPrice(total)}`;
    $('#cartHeaderSub').textContent = 'Доставка ~30 мин';
    footer.hidden = false;

    const upsells = DIABLO_DATA.dodstersMenu.slice(0, 2);

    body.innerHTML =
      state.cart
        .map(
          (item) => `
      <div class="cart-item">
        <div class="cart-item-top">
          <img class="cart-item-img" src="${item.img}" alt="${item.name}" />
          <div class="cart-item-info">
            <h4 class="cart-item-name">${item.name}</h4>
            <p class="cart-item-details">${item.details}</p>
          </div>
          <button type="button" class="cart-item-remove" data-remove-key="${item.key}" aria-label="Удалить">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>
          </button>
        </div>
        <div class="cart-item-bottom">
          <span class="cart-item-price">${formatPrice(item.price * item.qty)}</span>
          <div class="qty-stepper">
            <button type="button" data-qty-dec="${item.key}" aria-label="Меньше">−</button>
            <span>${item.qty}</span>
            <button type="button" data-qty-inc="${item.key}" aria-label="Больше">+</button>
          </div>
        </div>
      </div>`
        )
        .join('') +
      `
      <div class="cart-upsell">
        <h5>Добавить додстер?</h5>
        <div class="upsell-track">
          ${upsells
            .map(
              (u) => `
            <div class="upsell-card" data-upsell-id="${u.id}">
              <img src="${u.img}" alt="${u.name}" />
              <div>
                <strong>${u.name}</strong>
                <span>+ ${formatPrice(u.basePrice)}</span>
              </div>
            </div>`
            )
            .join('')}
        </div>
      </div>`;

    $$('[data-qty-dec]', body).forEach((b) => b.addEventListener('click', () => updateQty(b.dataset.qtyDec, -1)));
    $$('[data-qty-inc]', body).forEach((b) => b.addEventListener('click', () => updateQty(b.dataset.qtyInc, 1)));
    $$('[data-remove-key]', body).forEach((b) => b.addEventListener('click', () => updateQty(b.dataset.removeKey, -999)));
    $$('[data-upsell-id]', body).forEach((el) =>
      el.addEventListener('click', () => {
        const u = upsells.find((x) => x.id === el.dataset.upsellId);
        if (u) addToCart({ key: `upsell_${u.id}`, name: u.name, details: 'Стандарт · из печи', img: u.img, price: u.basePrice });
      })
    );

    $('#summaryItemsLabel').textContent = pluralItems(count);
    $('#summarySubtotal').textContent = formatPrice(subtotal);
    $('#summaryDiscountRow').hidden = discount === 0;
    $('#summaryDiscount').textContent = `−${formatPrice(discount)}`;
    $('#summaryTotal').textContent = formatPrice(total);

    const promoApplied = $('#promoApplied');
    if (promo) {
      promoApplied.hidden = false;
      promoApplied.innerHTML = `<span>${promo.label}</span><button type="button" id="clearPromoBtn" style="font-size:12px;text-decoration:underline">Убрать</button>`;
      $('#clearPromoBtn').addEventListener('click', () => {
        state.promoCode = null;
        renderCartUI();
      });
    } else {
      promoApplied.hidden = true;
    }
  }

  function applyPromo(codeRaw) {
    const code = (codeRaw || '').trim().toUpperCase();
    if (DIABLO_DATA.promoCodes[code]) {
      state.promoCode = code;
      $('#promoInput').value = '';
      renderCartUI();
      showToast(`Промокод ${code} применён`);
    } else {
      showToast('Промокод не найден. Попробуйте DIABLO20');
    }
  }

  /* ==================== ORDER TRACKER ==================== */
  function startOrderCheckout() {
    const { total } = calcCartTotals();
    const orderNum = 400 + Math.floor(Math.random() * 550);

    state.cart = [];
    state.promoCode = null;
    saveCart();
    renderCartUI();
    closeAllModals();

    $('#orderNumberPill').textContent = `Заказ #${orderNum} · ${formatPrice(total)}`;
    const steps = $$('.tracker-step', $('#orderTracker'));
    steps.forEach((s, i) => {
      s.classList.remove('done', 'active');
      if (i === 0) s.classList.add('active');
    });

    openModal($('#orderModal'));

    [1, 2, 3].forEach((stepIdx) => {
      const t = setTimeout(() => {
        steps.forEach((s, i) => {
          s.classList.toggle('done', i < stepIdx);
          s.classList.toggle('active', i === stepIdx);
        });
      }, stepIdx * 2800);
      state.trackerTimers.push(t);
    });
  }

  /* ==================== EVENTS & INIT ==================== */
  function bindEvents() {
    const stickyNav = $('#stickyNav');
    const sections = ['pizzas', 'builders', 'dodsters']
      .map((id) => document.getElementById(id))
      .filter(Boolean);

    let scrollRaf = false;
    window.addEventListener(
      'scroll',
      () => {
        if (scrollRaf) return;
        scrollRaf = true;
        requestAnimationFrame(() => {
          stickyNav.classList.toggle('scrolled', window.scrollY > 64);
          const y = window.scrollY + 140;
          let current = 'pizzas';
          sections.forEach((sec) => {
            if (sec.offsetTop <= y) current = sec.id;
          });
          $$('.nav-link').forEach((a) => a.classList.toggle('active', a.dataset.section === current));
          scrollRaf = false;
        });
      },
      { passive: true }
    );

    window.addEventListener('resize', () => {
      syncProductButtonLabels();
      refreshAllThumbs();
    });

    bindMobileHeroBlur($('#pizzaModalDialog'));
    bindMobileHeroBlur($('#dodsterModalDialog'));

    // Smooth scroll directly into Liquid Glass ingredients overlay when tapping 'Изменить состав'
    $('#pizzaEditIngredientsBtn').addEventListener('click', () => {
      const dlg = $('#pizzaModalDialog');
      const anchor = $('#pizzaIngredientsAnchor');
      if (dlg && anchor) {
        const targetY = Math.max(240, anchor.offsetTop - 72);
        dlg.scrollTo({ top: targetY, behavior: 'smooth' });
      }
    });
    $('#dodsterEditIngredientsBtn').addEventListener('click', () => {
      const dlg = $('#dodsterModalDialog');
      const anchor = $('#dodsterIngredientsAnchor');
      if (dlg && anchor) {
        const targetY = Math.max(240, anchor.offsetTop - 72);
        dlg.scrollTo({ top: targetY, behavior: 'smooth' });
      }
    });

    $$('#pizzaFilters .filter-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        $$('#pizzaFilters .filter-pill').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        state.pizzaFilter = btn.dataset.filter;
        renderPizzas();
      });
    });

    $$('.mobile-delivery-toggle .segmented-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const parent = btn.closest('.segmented-control');
        $$('.segmented-btn', parent).forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        updateSegmentedThumb(parent);
        $('#mobileAddressLabel').textContent =
          btn.dataset.mode === 'pickup'
            ? 'Пиццерия на Тверской, 18 · ~15 мин'
            : 'ул. Большая Никитская, 24 · ~30 мин';
      });
    });

    $('#openHalvesHero').addEventListener('click', openHalvesModal);
    $('#openDodsterHero').addEventListener('click', () => openDodsterModal('dodster-spicy'));
    $$('[data-open-halves]').forEach((a) =>
      a.addEventListener('click', (e) => {
        e.preventDefault();
        openHalvesModal();
      })
    );

    $('#tabHalvesBtn').addEventListener('click', openHalvesModal);
    $('#tabDodsterBtn').addEventListener('click', () => openDodsterModal('dodster-spicy'));
    $('#tabCartBtn').addEventListener('click', () => openModal($('#cartDrawer')));
    $('#mobileCartPillBtn').addEventListener('click', () => openModal($('#cartDrawer')));

    $('#openCartBtn').addEventListener('click', () => openModal($('#cartDrawer')));
    $('#closeCartBtn').addEventListener('click', closeAllModals);
    $('#promoHeaderBtn').addEventListener('click', () => {
      applyPromo('DIABLO20');
      openModal($('#cartDrawer'));
    });
    $('#cityBtn').addEventListener('click', () => showToast('Город доставки: Москва'));
    $('#mobileAddressBtn').addEventListener('click', () => showToast('Адрес доставки: ул. Большая Никитская, 24'));

    // Pizza Configurator controls
    $$('#pizzaSizeControl .segmented-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.pizzaCfg.size = Number(btn.dataset.size);
        renderPizzaConfigUI();
      });
    });
    $$('#pizzaDoughControl .dough-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (btn.disabled) return;
        state.pizzaCfg.dough = btn.dataset.dough;
        renderPizzaConfigUI();
      });
    });
    $$('#pizzaBjuToggle .bju-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.pizzaCfg.bjuMode = btn.dataset.bju;
        renderPizzaConfigUI();
      });
    });
    $('#pizzaAddCartBtn').addEventListener('click', () => {
      const { pizza, size, dough, removed, addons } = state.pizzaCfg;
      const { price } = calcPizzaPriceAndWeight();
      const parts = [`${size} см, ${dough === 'thin' ? 'тонкое' : 'традиционное'} тесто`];
      if (addons.size) {
        const names = Array.from(addons).map((id) => DIABLO_DATA.pizzaToppings.find((t) => t.id === id)?.name);
        parts.push(`+ ${names.join(', ')}`);
      }
      if (removed.size) parts.push(`без: ${Array.from(removed).join(', ')}`);
      addToCart({
        key: `pizza_${pizza.id}_${size}_${dough}_${Array.from(addons).sort().join(',')}_${Array.from(removed).sort().join(',')}`,
        name: pizza.name,
        details: parts.join(' · '),
        img: dough === 'thin' ? pizza.imgThin : pizza.img,
        price
      });
      closeAllModals();
    });

    // Half & Half Controls
    $('#halfSlotLeft').addEventListener('click', () => { state.halvesCfg.activeSide = 'left'; renderHalvesUI(); });
    $('#halfSlotRight').addEventListener('click', () => { state.halvesCfg.activeSide = 'right'; renderHalvesUI(); });
    $$('#halvesSidePicker .segmented-btn').forEach((b) => b.addEventListener('click', () => { state.halvesCfg.activeSide = b.dataset.side; renderHalvesUI(); }));
    $$('#halvesSizeControl .segmented-btn').forEach((b) => b.addEventListener('click', () => { state.halvesCfg.size = Number(b.dataset.size); renderHalvesUI(); }));
    $$('#halvesDoughControl .segmented-btn').forEach((b) => b.addEventListener('click', () => { state.halvesCfg.dough = b.dataset.dough; renderHalvesUI(); }));
    $('#halvesAddCartBtn').addEventListener('click', () => {
      const { leftId, rightId, size, dough } = state.halvesCfg;
      const l = DIABLO_DATA.pizzas.find((p) => p.id === leftId);
      const r = DIABLO_DATA.pizzas.find((p) => p.id === rightId);
      const price = Math.round((l.prices[size] + r.prices[size]) / 2) + 30;
      addToCart({
        key: `halves_${leftId}_${rightId}_${size}_${dough}`,
        name: `${l.name} + ${r.name}`,
        details: `Половинки ${size} см · ${dough === 'thin' ? 'тонкое' : 'традиционное'} тесто`,
        img: dough === 'thin' ? l.imgThin : l.img,
        price
      });
      closeAllModals();
    });

    // Dodster Modal Controls
    $$('#dodsterBjuToggle .bju-pill').forEach((b) =>
      b.addEventListener('click', () => {
        state.dodsterCfg.bjuMode = b.dataset.dbju;
        renderDodsterUI();
      })
    );
    $('#dodsterAddCartBtn').addEventListener('click', () => {
      const cfg = state.dodsterCfg;
      const { price } = calcDodsterTotals();
      const parts = ['Стандарт'];
      if (cfg.addons.size) {
        parts.push('+ ' + Array.from(cfg.addons).map((id) => DIABLO_DATA.pizzaToppings.find((t) => t.id === id)?.name).join(', '));
      }
      addToCart({
        key: `dod_${cfg.baseItem.id}_${Array.from(cfg.addons).sort().join(',')}`,
        name: cfg.baseItem.name,
        details: parts.join(' · '),
        img: cfg.baseItem.img,
        price
      });
      closeAllModals();
    });

    // Stories
    $('#storyPrevBtn').addEventListener('click', () => { if (state.storyIndex > 0) openStory(state.storyIndex - 1); });
    $('#storyNextBtn').addEventListener('click', () => {
      if (state.storyIndex + 1 < DIABLO_DATA.stories.length) openStory(state.storyIndex + 1);
      else closeAllModals();
    });
    $('#storyCtaBtn').addEventListener('click', () => {
      const st = DIABLO_DATA.stories[state.storyIndex];
      closeAllModals();
      if (!st) return;
      if (st.action.type === 'pizza') openPizzaModal(st.action.id);
      else if (st.action.type === 'halves') openHalvesModal();
      else if (st.action.type === 'dodster') openDodsterModal(st.action.id);
      else if (st.action.type === 'promo') { applyPromo(st.action.code); openModal($('#cartDrawer')); }
    });

    $('#applyPromoBtn').addEventListener('click', () => applyPromo($('#promoInput').value));
    $('#promoInput').addEventListener('keydown', (e) => { if (e.key === 'Enter') applyPromo($('#promoInput').value); });
    $('#checkoutBtn').addEventListener('click', startOrderCheckout);

    $$('[data-close-modal]').forEach((b) => b.addEventListener('click', closeAllModals));
    $$('.modal-backdrop, .drawer-backdrop').forEach((bd) => {
      bd.addEventListener('click', (e) => { if (e.target === bd) closeAllModals(); });
    });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeAllModals(); });
  }

  function init() {
    renderStories();
    renderPopular();
    renderPizzas();
    renderDodstersGrid();
    renderCartUI();
    bindEvents();
    initGlassSheen();
    requestAnimationFrame(refreshAllThumbs);
  }

  document.addEventListener('DOMContentLoaded', init);
})();
