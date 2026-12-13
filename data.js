/* =========================================================
   ДИАБЛО — CATALOG, MODELS & STUDIO TOPPING ICONS
   ========================================================= */

const DIABLO_DATA = {
  slicesBySize: { 25: 6, 30: 8, 35: 10 },

  pizzas: [
    {
      id: 'meat-mix',
      name: 'Мясной микс',
      desc: 'Пряная говядина, пепперони, бекон, свиная шейка, моцарелла и томатный соус',
      img: 'assets/images/pizza-meat-mix.webp',
      imgThin: 'assets/images/pizza-meat-mix-thin.webp',
      tag: { label: 'Хит', cls: 'tag-hit' },
      categories: ['meat'],
      prices: { 25: 549, 30: 849, 35: 1099 },
      weights: { 25: 470, 30: 690, 35: 840 },
      kcalPer100: 298.0,
      protein: 11.5,
      fat: 15.5,
      carbs: 28.1,
      baseIngredients: [
        { name: 'пряная говядина', removable: true },
        { name: 'пепперони', removable: false },
        { name: 'бекон', removable: true },
        { name: 'свиная шейка', removable: true },
        { name: 'моцарелла', removable: false },
        { name: 'томатный соус', removable: false }
      ]
    },
    {
      id: 'diablo',
      name: 'Диабло',
      desc: 'Острая чоризо, халапеньо, соус барбекю, сладкий перец, красный лук, моцарелла',
      img: 'assets/images/pizza-diablo.webp',
      imgThin: 'assets/images/pizza-diablo-thin.webp',
      tag: { label: 'Острая', cls: 'tag-spicy' },
      categories: ['spicy', 'meat'],
      prices: { 25: 519, 30: 779, 35: 959 },
      weights: { 25: 460, 30: 680, 35: 910 },
      kcalPer100: 281.0,
      protein: 11.9,
      fat: 12.3,
      carbs: 30.2,
      baseIngredients: [
        { name: 'острая чоризо', removable: false },
        { name: 'халапеньо', removable: true },
        { name: 'соус барбекю', removable: true },
        { name: 'сладкий перец', removable: true },
        { name: 'красный лук', removable: true },
        { name: 'моцарелла', removable: false }
      ]
    },
    {
      id: 'pepperoni-fresh',
      name: 'Пепперони Фреш',
      desc: 'Пикантная пепперони, моцарелла, свежие томаты, томатный соус',
      img: 'assets/images/pizza-pepperoni.webp',
      imgThin: 'assets/images/pizza-pepperoni-thin.webp',
      tag: { label: 'Хит', cls: 'tag-hit' },
      categories: ['meat'],
      prices: { 25: 449, 30: 679, 35: 849 },
      weights: { 25: 430, 30: 620, 35: 840 },
      kcalPer100: 274.0,
      protein: 11.4,
      fat: 11.2,
      carbs: 31.8,
      baseIngredients: [
        { name: 'пепперони', removable: false },
        { name: 'моцарелла', removable: false },
        { name: 'томаты', removable: true },
        { name: 'томатный соус', removable: false },
        { name: 'итальянские травы', removable: true }
      ]
    },
    {
      id: 'cheese',
      name: 'Четыре сыра',
      desc: 'Блю чиз, чеддер, пармезан, моцарелла, сливочный соус альфредо',
      img: 'assets/images/pizza-cheese.webp',
      imgThin: 'assets/images/pizza-cheese-thin.webp',
      tag: null,
      categories: ['cheese'],
      prices: { 25: 469, 30: 719, 35: 889 },
      weights: { 25: 410, 30: 590, 35: 790 },
      kcalPer100: 289.0,
      protein: 12.8,
      fat: 13.4,
      carbs: 29.5,
      baseIngredients: [
        { name: 'моцарелла', removable: false },
        { name: 'чеддер и пармезан', removable: true },
        { name: 'блю чиз', removable: true },
        { name: 'соус альфредо', removable: false },
        { name: 'базилик', removable: true }
      ]
    },
    {
      id: 'bbq-chicken',
      name: 'Цыплёнок Барбекю',
      desc: 'Цыплёнок, бекон, соус барбекю, красный лук, моцарелла, томатный соус',
      img: 'assets/images/pizza-bbq.webp',
      imgThin: 'assets/images/pizza-bbq-thin.webp',
      tag: null,
      categories: ['meat'],
      prices: { 25: 499, 30: 749, 35: 929 },
      weights: { 25: 450, 30: 660, 35: 890 },
      kcalPer100: 268.0,
      protein: 12.1,
      fat: 10.6,
      carbs: 30.9,
      baseIngredients: [
        { name: 'цыплёнок', removable: false },
        { name: 'бекон', removable: true },
        { name: 'соус барбекю', removable: true },
        { name: 'красный лук', removable: true },
        { name: 'моцарелла', removable: false },
        { name: 'томатный соус', removable: false }
      ]
    },
    {
      id: 'carbonara',
      name: 'Карбонара',
      desc: 'Бекон, чеддер и пармезан, моцарелла, томаты черри, красный лук, чеснок, соус альфредо',
      img: 'assets/images/pizza-carbonara.webp',
      imgThin: 'assets/images/pizza-carbonara-thin.webp',
      tag: null,
      categories: ['meat', 'cheese'],
      prices: { 25: 489, 30: 739, 35: 919 },
      weights: { 25: 440, 30: 640, 35: 860 },
      kcalPer100: 294.0,
      protein: 11.7,
      fat: 14.1,
      carbs: 29.8,
      baseIngredients: [
        { name: 'бекон', removable: false },
        { name: 'чеддер и пармезан', removable: true },
        { name: 'томаты черри', removable: true },
        { name: 'красный лук', removable: true },
        { name: 'чеснок', removable: true },
        { name: 'соус альфредо', removable: false }
      ]
    },
    {
      id: 'pesto',
      name: 'Песто',
      desc: 'Цыплёнок, соус песто, кубики брынзы, томаты черри, моцарелла, сливочный соус',
      img: 'assets/images/pizza-pesto.webp',
      imgThin: 'assets/images/pizza-pesto-thin.webp',
      tag: { label: 'Новинка', cls: 'tag-new' },
      categories: ['cheese'],
      prices: { 25: 509, 30: 769, 35: 949 },
      weights: { 25: 445, 30: 650, 35: 875 },
      kcalPer100: 263.0,
      protein: 12.4,
      fat: 11.1,
      carbs: 28.4,
      baseIngredients: [
        { name: 'цыплёнок', removable: false },
        { name: 'соус песто', removable: false },
        { name: 'брынза', removable: true },
        { name: 'томаты черри', removable: true },
        { name: 'моцарелла', removable: false }
      ]
    }
  ],

  pizzaToppings: [
    { id: 'mozzarella', name: 'Сливочная моцарелла', price: 119, color: '#FDE68A', photo: 'assets/images/topping-mozzarella.webp' },
    { id: 'cheddar', name: 'Чеддер и пармезан', price: 109, color: '#F59E0B', photo: 'assets/images/topping-cheddar.webp' },
    { id: 'jalapeno', name: 'Халапеньо', price: 79, color: '#16A34A', photo: 'assets/images/topping-jalapeno.webp' },
    { id: 'pepperoni', name: 'Пепперони', price: 99, color: '#DC2626', photo: 'assets/images/topping-pepperoni.webp' },
    { id: 'mushrooms', name: 'Шампиньоны', price: 79, color: '#A8A29E', photo: 'assets/images/topping-mushrooms.webp' },
    { id: 'cherry', name: 'Томаты', price: 79, color: '#EF4444', photo: 'assets/images/topping-tomatoes.webp' },
    { id: 'red-onion', name: 'Красный лук', price: 59, color: '#9333EA', photo: 'assets/images/topping-red-onion.webp' },
    { id: 'pickles', name: 'Маринованные огурцы', price: 69, color: '#22C55E', photo: 'assets/images/topping-pickles.webp' },
    { id: 'brynza', name: 'Брынза', price: 89, color: '#CBD5E1', photo: 'assets/images/topping-brynza.webp' },
    { id: 'cheese-border', name: 'Сырный бортик', price: 189, color: '#F59E0B', isBorder: true, photo: 'assets/images/topping-cheese-border.webp' },
    { id: 'bacon', name: 'Бекон', price: 99, color: '#B91C1C', photo: 'assets/images/topping-bacon.webp' },
    { id: 'bbq-drizzle', name: 'Соус барбекю', price: 59, color: '#78350F', photo: 'assets/images/topping-bbq.webp' }
  ],

  dodstersMenu: [
    {
      id: 'dodster-spicy',
      name: 'Острая шаурма',
      desc: 'Острый цыплёнок, халапеньо, томаты, моцарелла и соус барбекю',
      img: 'assets/images/dodster-spicy.webp',
      heroImg: 'assets/images/dodster-spicy-hero.webp',
      tag: { label: 'Острая', cls: 'tag-spicy' },
      basePrice: 239,
      weight: 190,
      kcalPer100: 198.0,
      protein: 10.5,
      fat: 7.5,
      carbs: 22.8
    },
    {
      id: 'dodster-classic',
      name: 'Классическая шаурма',
      desc: 'Цыплёнок, томаты, моцарелла и соус ранч',
      img: 'assets/images/dodster-classic.webp',
      heroImg: 'assets/images/dodster-classic-hero.webp',
      tag: { label: 'Хит', cls: 'tag-hit' },
      basePrice: 229,
      weight: 190,
      kcalPer100: 192.0,
      protein: 10.2,
      fat: 7.1,
      carbs: 22.4
    }
  ],

  dodsterAddonIds: ['mozzarella', 'cheddar', 'jalapeno', 'pepperoni', 'mushrooms', 'cherry', 'red-onion', 'pickles', 'brynza'],

  stories: [
    {
      id: 'st-meat',
      badge: 'Хит',
      title: 'Мясной микс 4 вкуса',
      desc: 'Говядина, пепперони, бекон и свиная шейка в одной пицце.',
      bg: 'assets/images/pizza-meat-mix.webp',
      cta: 'Выбрать размер',
      action: { type: 'pizza', id: 'meat-mix' }
    },
    {
      id: 'st-thin',
      badge: 'Тесто',
      title: 'Тонкое или традиционное',
      desc: 'На тонком тесте нет широкого бортика — начинка идёт почти до края.',
      bg: 'assets/images/story-kitchen.webp',
      cta: 'Попробовать в конструкторе',
      action: { type: 'pizza', id: 'diablo' }
    },
    {
      id: 'st-halves',
      badge: '30 / 35 см',
      title: 'Пицца из половинок',
      desc: 'Соедините два вкуса в одной пицце и сравните оба варианта теста.',
      bg: 'assets/images/pizza-pesto.webp',
      cta: 'Собрать половинки',
      action: { type: 'halves' }
    },
    {
      id: 'st-dodster',
      badge: 'Из печи',
      title: 'Острая шаурма',
      desc: 'Острый цыплёнок, халапеньо, томаты, моцарелла и соус барбекю.',
      bg: 'assets/images/dodster-spicy-hero.webp',
      cta: 'Выбрать шаурму',
      action: { type: 'dodster', id: 'dodster-spicy' }
    }
  ],

  promoCodes: {
    DIABLO20: { discount: 0.2, label: 'Скидка 20% по промокоду DIABLO20' },
    KORKA20: { discount: 0.2, label: 'Скидка 20% по промокоду KORKA20' },
    DODO20: { discount: 0.2, label: 'Скидка 20% по промокоду DODO20' }
  }
};

function renderToppingVisual(t) {
  if (t.photo) {
    return `<img class="addon-photo" src="${t.photo}" alt="${t.name}" loading="lazy" />`;
  }
  const svgs = {
    'cheese-border': `
      <svg class="addon-art" viewBox="0 0 80 64" fill="none">
        <ellipse cx="40" cy="54" rx="28" ry="6" fill="rgba(18,16,24,0.1)"/>
        <path d="M12 42C14 23 26 14 40 14C54 14 66 23 68 42C68 47 63 50 58 49C53 48 50 42 40 42C30 42 27 48 22 49C17 50 12 47 12 42Z" fill="url(#cbCrust)"/>
        <path d="M18 40C20 27 29 20 40 20C51 20 60 27 62 40" stroke="url(#cbCheese)" stroke-width="7" stroke-linecap="round"/>
        <circle cx="29" cy="29" r="2.2" fill="#FFFBEB"/><circle cx="49" cy="27" r="2" fill="#FFFBEB"/>
        <defs>
          <linearGradient id="cbCrust" x1="12" y1="14" x2="68" y2="50" gradientUnits="userSpaceOnUse"><stop stop-color="#F2B863"/><stop offset="1" stop-color="#C97C28"/></linearGradient>
          <linearGradient id="cbCheese" x1="18" y1="20" x2="62" y2="40" gradientUnits="userSpaceOnUse"><stop stop-color="#FDE047"/><stop offset="1" stop-color="#F59E0B"/></linearGradient>
        </defs>
      </svg>`,
    'bacon': `
      <svg class="addon-art" viewBox="0 0 80 64" fill="none">
        <ellipse cx="40" cy="54" rx="28" ry="6" fill="rgba(18,16,24,0.1)"/>
        <path d="M12 36C22 28 32 42 42 34C52 26 60 36 68 30L66 44C58 50 50 40 40 48C30 56 20 42 10 50L12 36Z" fill="#991B1B"/>
        <path d="M12 40C22 32 32 46 42 38C52 30 60 40 68 34" stroke="#FECACA" stroke-width="3.2" stroke-linecap="round"/>
        <path d="M16 20C26 12 36 26 46 18C56 10 62 20 69 16L67 28C60 32 54 22 44 30C34 38 24 24 14 32L16 20Z" fill="#B91C1C"/>
        <path d="M16 24C26 16 36 30 46 22C56 14 62 24 68 20" stroke="#FEE2E2" stroke-width="3" stroke-linecap="round"/>
      </svg>`,
    'bbq': `
      <svg class="addon-art" viewBox="0 0 80 64" fill="none">
        <ellipse cx="40" cy="54" rx="24" ry="5" fill="rgba(18,16,24,0.1)"/>
        <path d="M18 40C18 32 28 24 40 24C52 24 62 32 62 40C62 47 52 51 40 51C28 51 18 47 18 40Z" fill="url(#bbqGrad)"/>
        <path d="M27 36C31 31 39 30 47 32" stroke="rgba(255,255,255,0.38)" stroke-width="3.2" stroke-linecap="round"/>
        <defs><radialGradient id="bbqGrad" cx="0.38" cy="0.32" r="0.72"><stop stop-color="#9A3412"/><stop offset="1" stop-color="#451A03"/></radialGradient></defs>
      </svg>`
  };
  return svgs[t.art] || svgs['cheese-border'];
}
