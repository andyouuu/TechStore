document.addEventListener('DOMContentLoaded', async () => {
  const params = new URLSearchParams(window.location.search);
  const productId = params.get('id');
  const container = document.getElementById('product-page');
  const loading = document.getElementById('product-loading');

  if (!productId) {
    window.location.href = 'index.html';
    return;
  }

  try {
    const products = await loadProducts();
    const product = products.find((p) => String(p.id) === String(productId));

    if (!product) {
      container.innerHTML = `
        <div class="product-not-found">
          <h2>Товар не найден</h2>
          <a href="index.html" class="btn btn--primary btn--lg">Вернуться в каталог</a>
        </div>
      `;
      loading.style.display = 'none';
      return;
    }

    loading.style.display = 'none';
    renderProductPage(product, container);
    document.title = `${product.name} — TechStore`;
  } catch (err) {
    loading.style.display = 'none';
    container.innerHTML = `<div class="error-message">${err.message}</div>`;
  }
});

function renderProductPage(product, container) {
  const gallery = getProductGallery(product);
  const thumbsHtml = gallery
    .map(
      (item, i) => `
    <button type="button" class="product-gallery__thumb${i === 0 ? ' active' : ''}" data-index="${i}" aria-label="Фото ${i + 1}">
      <img src="${escapeHtml(item.src)}" alt="">
    </button>
  `
    )
    .join('');

  container.innerHTML = `
    <nav class="breadcrumb">
      <a href="index.html">Каталог</a>
      <span>/</span>
      <span>${escapeHtml(product.displayCategory || product.category)}</span>
      <span>/</span>
      <span>${escapeHtml(product.name)}</span>
    </nav>

    <div class="product-detail">
      <div class="product-detail__gallery">
        <div class="product-gallery__main" data-bg="${escapeHtml(product.imageBg || 'default')}">
          <img
            id="product-main-image"
            class="product-gallery__main-img"
            src="${escapeHtml(gallery[0].src)}"
            alt="${escapeHtml(product.name)}"
            style="object-position: ${gallery[0].position}"
          >
        </div>
        <div class="product-gallery__thumbs">${thumbsHtml}</div>
      </div>

      <div class="product-detail__info">
        <span class="product-detail__category">${escapeHtml(product.displayCategory || product.category)}</span>
        <h1 class="product-detail__title">${escapeHtml(product.name)}</h1>
        <div class="product-detail__price">${Cart.formatPrice(product.price)}</div>
        <p class="product-detail__description">${escapeHtml(product.fullDescription || product.description)}</p>
        <div class="product-detail__cart" id="product-cart-action"></div>
      </div>
    </div>
  `;

  container._product = product;
  bindProductGallery(container, gallery);
  updateProductPageCart(container, product);
}

function bindProductGallery(container, gallery) {
  const mainImg = container.querySelector('#product-main-image');
  const thumbs = container.querySelectorAll('.product-gallery__thumb');

  thumbs.forEach((thumb) => {
    thumb.addEventListener('click', () => {
      const index = Number(thumb.dataset.index);
      const item = gallery[index];
      if (!item) return;

      mainImg.src = item.src;
      mainImg.style.objectPosition = item.position;
      thumbs.forEach((t) => t.classList.remove('active'));
      thumb.classList.add('active');
      mainImg.style.opacity = '0';
      requestAnimationFrame(() => {
        mainImg.style.opacity = '1';
      });
    });
  });
}

function updateProductPageCart(container, product) {
  const actionEl = container.querySelector('#product-cart-action');
  const mainImg = container.querySelector('#product-main-image');
  const quantity = Cart.getQuantity(product.id);

  if (quantity === 0) {
    actionEl.innerHTML = `
      <button type="button" class="btn btn--primary btn--lg product-detail__add-btn">
        Добавить в корзину
      </button>
    `;
    actionEl.querySelector('button').addEventListener('click', () => {
      Cart.add({ ...product, image: mainImg.src, imageBg: product.imageBg });
      showToast(`${product.name} добавлен в корзину`);
      updateProductPageCart(container, product);
    });
    return;
  }

  actionEl.innerHTML = `
    <div class="product-detail__qty">
      <span class="product-detail__qty-label">В корзине:</span>
      <div class="qty-control qty-control--card qty-control--lg">
        <button type="button" class="qty-control__btn qty-minus" aria-label="Уменьшить">−</button>
        <span class="qty-control__value">${quantity}</span>
        <button type="button" class="qty-control__btn qty-plus" aria-label="Увеличить">+</button>
      </div>
    </div>
  `;

  actionEl.querySelector('.qty-minus').addEventListener('click', () => {
    Cart.updateQuantity(product.id, -1);
    updateProductPageCart(container, product);
  });

  actionEl.querySelector('.qty-plus').addEventListener('click', () => {
    Cart.updateQuantity(product.id, 1);
    updateProductPageCart(container, product);
  });
}

document.addEventListener('cart:updated', () => {
  const container = document.getElementById('product-page');
  if (container?._product) {
    updateProductPageCart(container, container._product);
  }
});

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str ?? '';
  return div.innerHTML;
}
