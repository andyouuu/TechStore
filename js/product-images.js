const PRODUCT_IMAGES = {
  '1': {
    image: 'images/products/iphone.jpg',
    bg: 'phones',
    type: 'photo',
    filterCategory: 'smartphones',
    displayCategory: 'Смартфоны',
    gallery: [
      { src: 'images/products/iphone.jpg', position: 'center center' },
      { src: 'images/products/iphone.jpg', position: 'top center' },
      { src: 'images/products/samsung.jpg', position: 'center center' },
      { src: 'images/products/iphone.jpg', position: 'bottom center' },
    ],
    fullDescription:
      'iPhone 15 Pro — флагман с титановым корпусом и чипом A17 Pro. Камера 48 Мп с оптическим зумом 5x, дисплей ProMotion 120 Гц и поддержка USB-C. Идеален для съёмки, игр и повседневных задач.',
  },
  '2': {
    image: 'images/products/airpods.jpg',
    bg: 'audio',
    type: 'photo',
    filterCategory: 'headphones',
    displayCategory: 'Наушники',
    gallery: [
      { src: 'images/products/airpods.jpg', position: 'center center' },
      { src: 'images/products/airpods.jpg', position: 'left center' },
      { src: 'images/products/airpods.jpg', position: 'right center' },
      { src: 'images/products/airpods.jpg', position: 'top center' },
    ],
    fullDescription:
      'AirPods Pro с активным шумоподавлением нового поколения, пространственным аудио и адаптивной прозрачностью. Комфортная посадка, до 6 часов прослушивания и магнитный кейс MagSafe.',
  },
  '3': {
    image: 'images/products/watch.jpg',
    bg: 'watch',
    type: 'photo',
    filterCategory: 'watches',
    displayCategory: 'Умные часы',
    gallery: [
      { src: 'images/products/watch.jpg', position: 'center center' },
      { src: 'images/products/watch.jpg', position: 'top center' },
      { src: 'images/products/watch.jpg', position: 'bottom center' },
      { src: 'images/products/watch.jpg', position: 'center left' },
    ],
    fullDescription:
      'Apple Watch Series 9 с дисплеем Retina Always-On, датчиками здоровья и GPS + Cellular. Отслеживание пульса, ECG, автономность до 18 часов и полная интеграция с экосистемой Apple.',
  },
  '4': {
    image: 'images/products/macbook.jpg',
    bg: 'laptop',
    type: 'photo',
    filterCategory: 'laptops',
    displayCategory: 'Ноутбуки',
    gallery: [
      { src: 'images/products/macbook.jpg', position: 'center center' },
      { src: 'images/products/macbook.jpg', position: 'top center' },
      { src: 'images/products/ipad.jpg', position: 'center center' },
      { src: 'images/products/macbook.jpg', position: 'bottom center' },
    ],
    fullDescription:
      'MacBook Air 15" на чипе M3 — тонкий, лёгкий и мощный. Liquid Retina дисплей, до 18 часов автономной работы, бесшумное охлаждение и отличная производительность для работы и творчества.',
  },
  '5': {
    image: 'images/products/ipad.jpg',
    bg: 'tablet',
    type: 'photo',
    filterCategory: 'tablets',
    displayCategory: 'Планшеты',
    gallery: [
      { src: 'images/products/ipad.jpg', position: 'center center' },
      { src: 'images/products/ipad.jpg', position: 'top center' },
      { src: 'images/products/ipad.jpg', position: 'bottom center' },
      { src: 'images/products/macbook.jpg', position: 'center center' },
    ],
    fullDescription:
      'iPad Air с чипом M1, дисплеем Liquid Retina 10.9" и поддержкой Apple Pencil 2. Универсальный планшет для учёбы, работы, рисования и развлечений.',
  },
  '6': {
    image: 'images/products/samsung.jpg',
    bg: 'phones',
    type: 'photo',
    filterCategory: 'smartphones',
    displayCategory: 'Смартфоны',
    gallery: [
      { src: 'images/products/samsung.jpg', position: 'center center' },
      { src: 'images/products/samsung.jpg', position: 'top center' },
      { src: 'images/products/iphone.jpg', position: 'center center' },
      { src: 'images/products/samsung.jpg', position: 'bottom center' },
    ],
    fullDescription:
      'Samsung Galaxy S25 — флагман с процессором Snapdragon 8 Elite, камерой 200 Мп и Galaxy AI. AMOLED 120 Гц, длительная работа от батареи и премиальный дизайн.',
  },
};

const PRODUCT_NAME_MAP = {
  'iphone 15 pro': '1',
  'airpods pro': '2',
  'apple watch series 9': '3',
  'apple watch': '3',
  'macbook air 15"': '4',
  'macbook air': '4',
  'ipad air': '5',
  'samsung galaxy s25': '6',
};

const CATEGORY_FILTER_MAP = {
  'Смартфоны': 'smartphones',
  'Ноутбуки': 'laptops',
  'Планшеты': 'tablets',
  'Аудио': 'headphones',
  'Наушники': 'headphones',
  'Часы': 'watches',
  'Умные часы': 'watches',
};

function resolveProductMeta(product) {
  const id = String(product.id || '');
  const byId = PRODUCT_IMAGES[id];
  const byName = PRODUCT_NAME_MAP[product.name?.toLowerCase?.().trim()];
  return byId || (byName ? PRODUCT_IMAGES[byName] : null);
}

function resolveProductVisuals(product) {
  const meta = resolveProductMeta(product);

  return {
    image: meta?.image || product.image || '',
    bg: meta?.bg || categoryToBg(product.category),
    type: meta?.type || 'photo',
    filterCategory: meta?.filterCategory || CATEGORY_FILTER_MAP[product.category] || 'all',
    displayCategory: meta?.displayCategory || product.category || '',
    gallery: meta?.gallery || [{ src: meta?.image || product.image, position: 'center center' }],
    fullDescription: meta?.fullDescription || product.description || '',
  };
}

function categoryToBg(category = '') {
  const map = {
    'Смартфоны': 'phones',
    'Аудио': 'audio',
    'Наушники': 'audio',
    'Часы': 'watch',
    'Умные часы': 'watch',
    'Ноутбуки': 'laptop',
    'Планшеты': 'tablet',
  };
  return map[category] || 'default';
}

function normalizeProducts(products) {
  return products.map((product) => {
    const visuals = resolveProductVisuals(product);
    return {
      ...product,
      image: visuals.image,
      imageBg: visuals.bg,
      imageType: visuals.type,
      filterCategory: visuals.filterCategory,
      displayCategory: visuals.displayCategory,
      gallery: visuals.gallery,
      fullDescription: visuals.fullDescription,
    };
  });
}

function getProductGallery(product) {
  const visuals = resolveProductVisuals(product);
  return visuals.gallery.length ? visuals.gallery : [{ src: visuals.image, position: 'center center' }];
}
