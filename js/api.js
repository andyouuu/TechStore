const API = {
  async request(action, params = {}, method = 'GET') {
    if (CONFIG.API_URL === 'YOUR_GAS_WEB_APP_URL') {
      throw new Error('Настройте API_URL в js/config.js');
    }

    const url = new URL(CONFIG.API_URL);

    if (method === 'GET') {
      url.searchParams.set('action', action);
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          url.searchParams.set(key, typeof value === 'object' ? JSON.stringify(value) : value);
        }
      });

      const response = await fetch(url.toString());
      if (!response.ok) throw new Error('Ошибка сети');
      return response.json();
    }

    const response = await fetch(CONFIG.API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ action, ...params }),
    });

    if (!response.ok) throw new Error('Ошибка сети');
    return response.json();
  },

  getProducts() {
    return this.request('getProducts');
  },

  createOrder(order) {
    return this.request('createOrder', order, 'POST');
  },

  getProductsAdmin(adminKey) {
    return this.request('getProductsAdmin', { adminKey });
  },

  updateProduct(adminKey, product) {
    return this.request('updateProduct', { adminKey, product }, 'POST');
  },

  createProduct(adminKey, product) {
    return this.request('createProduct', { adminKey, product }, 'POST');
  },

  deleteProduct(adminKey, id) {
    return this.request('deleteProduct', { adminKey, id }, 'POST');
  },
};

const FALLBACK_PRODUCTS = [
  {
    id: '1',
    name: 'iPhone 15 Pro',
    price: 119990,
    description: 'Титановый корпус, чип A17 Pro, камера 48 Мп с зумом 5x. ProMotion 120 Гц.',
    image: PRODUCT_IMAGES['1'].image,
    imageBg: 'phones',
    imageType: 'photo',
    category: 'Смартфоны',
    stock: 15,
    active: true,
  },
  {
    id: '2',
    name: 'AirPods Pro',
    price: 24990,
    description: 'Активное шумоподавление, пространственное аудио, адаптивная прозрачность.',
    image: PRODUCT_IMAGES['2'].image,
    imageBg: 'audio',
    imageType: 'photo',
    category: 'Аудио',
    stock: 30,
    active: true,
  },
  {
    id: '3',
    name: 'Apple Watch Series 9',
    price: 44990,
    description: 'Retina-дисплей Always-On, датчики здоровья, GPS + Cellular.',
    image: PRODUCT_IMAGES['3'].image,
    imageBg: 'watch',
    imageType: 'photo',
    category: 'Часы',
    stock: 20,
    active: true,
  },
  {
    id: '4',
    name: 'MacBook Air 15"',
    price: 149990,
    description: 'Чип M3, 15-дюймовый Liquid Retina, до 18 часов автономной работы.',
    image: PRODUCT_IMAGES['4'].image,
    imageBg: 'laptop',
    imageType: 'photo',
    category: 'Ноутбуки',
    stock: 10,
    active: true,
  },
  {
    id: '5',
    name: 'iPad Air',
    price: 69990,
    description: 'Чип M1, 10.9" Liquid Retina, поддержка Apple Pencil 2.',
    image: PRODUCT_IMAGES['5'].image,
    imageBg: 'tablet',
    imageType: 'photo',
    category: 'Планшеты',
    stock: 18,
    active: true,
  },
  {
    id: '6',
    name: 'Samsung Galaxy S25',
    price: 89990,
    description: 'Snapdragon 8 Elite, камера 200 Мп, Galaxy AI, AMOLED 120 Гц.',
    image: PRODUCT_IMAGES['6'].image,
    imageBg: 'phones',
    imageType: 'photo',
    category: 'Смартфоны',
    stock: 12,
    active: true,
  },
];

async function loadProducts(useFallback = true) {
  try {
    const result = await API.getProducts();
    if (result.success && result.products?.length) {
      return normalizeProducts(result.products);
    }
  } catch (e) {
    console.warn('API недоступен, используются локальные данные:', e.message);
  }

  if (useFallback) return FALLBACK_PRODUCTS;
  throw new Error('Не удалось загрузить товары');
}

function showToast(message, type = 'default') {
  let toast = document.querySelector('.toast');

  if (!toast) {
    toast = document.createElement('div');
    toast.className = 'toast';
    document.body.appendChild(toast);
  }

  toast.textContent = message;
  toast.className = `toast${type === 'success' ? ' toast--success' : ''}`;

  requestAnimationFrame(() => toast.classList.add('show'));

  setTimeout(() => toast.classList.remove('show'), 3000);
}

function renderProductCard(product) {
  const visuals = resolveProductVisuals(product);
  const imageSrc = visuals.image || product.image;
  const imageBg = product.imageBg || visuals.bg;
  const imageType = product.imageType || visuals.type;

  const card = document.createElement('article');
  card.className = 'product-card';
  card.dataset.bg = imageBg;
  card.dataset.imageType = imageType;
  card.dataset.productId = String(product.id);
  card.innerHTML = `
    <a href="product.html?id=${encodeURIComponent(product.id)}" class="product-card__link">
      <div class="product-card__image-wrap">
        <div class="product-card__image-glow"></div>
        <img
          class="product-card__image"
          src="${escapeHtml(imageSrc)}"
          alt="${escapeHtml(product.name)}"
          loading="lazy"
          data-fallback="${escapeHtml(visuals.image)}"
        >
      </div>
    </a>
    <div class="product-card__body">
      <span class="product-card__category">${escapeHtml(product.displayCategory || product.category || '')}</span>
      <h3 class="product-card__name">
        <a href="product.html?id=${encodeURIComponent(product.id)}">${escapeHtml(product.name)}</a>
      </h3>
      <p class="product-card__description">${escapeHtml(product.description)}</p>
      <div class="product-card__footer">
        <div class="product-card__price">
          ${Cart.formatPrice(product.price)}
        </div>
        <div class="product-card__cart-action"></div>
      </div>
    </div>
  `;

  const img = card.querySelector('.product-card__image');
  img.addEventListener('error', () => {
    const fallback = img.dataset.fallback;
    if (fallback && img.src !== fallback) {
      img.src = fallback;
    }
  });

  card._product = { ...product, imageBg };
  updateCardCartAction(card);

  return card;
}

function updateCardCartAction(card) {
  const product = card._product;
  const container = card.querySelector('.product-card__cart-action');
  if (!product || !container) return;

  const img = card.querySelector('.product-card__image');
  const quantity = Cart.getQuantity(product.id);

  if (quantity === 0) {
    container.innerHTML = `
      <button type="button" class="btn btn--primary add-to-cart-btn">
        Добавить в корзину
      </button>
    `;

    container.querySelector('.add-to-cart-btn').addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      Cart.add({ ...product, image: img.src, imageBg: product.imageBg });
      showToast(`${product.name} добавлен в корзину`);
    });
    return;
  }

  container.innerHTML = `
    <div class="qty-control qty-control--card">
      <button type="button" class="qty-control__btn qty-minus" aria-label="Уменьшить">−</button>
      <span class="qty-control__value">${quantity}</span>
      <button type="button" class="qty-control__btn qty-plus" aria-label="Увеличить">+</button>
    </div>
  `;

  container.querySelector('.qty-minus').addEventListener('click', (e) => {
    e.stopPropagation();
    Cart.updateQuantity(product.id, -1);
  });

  container.querySelector('.qty-plus').addEventListener('click', (e) => {
    e.stopPropagation();
    Cart.updateQuantity(product.id, 1);
  });
}

function refreshAllProductCards() {
  document.querySelectorAll('.product-card[data-product-id]').forEach((card) => {
    updateCardCartAction(card);
  });
}

document.addEventListener('cart:updated', refreshAllProductCards);

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str ?? '';
  return div.innerHTML;
}
