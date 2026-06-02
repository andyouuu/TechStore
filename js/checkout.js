document.addEventListener('DOMContentLoaded', () => {
  renderCart();
  bindCheckout();
});

function renderCart() {
  const container = document.getElementById('cart-content');
  const items = Cart.get();

  if (!items.length) {
    container.innerHTML = `
      <div class="cart-empty">
        <div class="cart-empty__icon">🛒</div>
        <h2 class="cart-empty__title">Корзина пуста</h2>
        <p class="cart-empty__text">Добавьте товары из каталога</p>
        <a href="index.html" class="btn btn--primary btn--lg">Перейти в каталог</a>
      </div>
    `;
    return;
  }

  const itemsHtml = items
    .map(
      (item) => `
    <div class="cart-item" data-id="${escapeHtml(item.id)}">
      <img class="cart-item__image" src="${escapeHtml(item.image)}" alt="${escapeHtml(item.name)}">
      <div class="cart-item__info">
        <div class="cart-item__name">${escapeHtml(item.name)}</div>
        <div class="cart-item__price">${Cart.formatPrice(item.price)} за шт.</div>
      </div>
      <div class="cart-item__actions">
        <div class="qty-control">
          <button class="qty-control__btn qty-minus" aria-label="Уменьшить">−</button>
          <span class="qty-control__value">${item.quantity}</span>
          <button class="qty-control__btn qty-plus" aria-label="Увеличить">+</button>
        </div>
        <button class="btn btn--danger remove-btn">Удалить</button>
      </div>
      <div class="cart-item__total">${Cart.formatPrice(item.price * item.quantity)}</div>
    </div>
  `
    )
    .join('');

  const total = Cart.getTotalPrice();
  const count = Cart.getTotalCount();

  container.innerHTML = `
    <div class="cart-layout">
      <div class="cart-items">${itemsHtml}</div>
      <aside class="cart-summary">
        <h2 class="cart-summary__title">Итого</h2>
        <div class="cart-summary__row">
          <span>Товаров</span>
          <span>${count} шт.</span>
        </div>
        <div class="cart-summary__total">
          <span>Сумма</span>
          <span id="cart-total">${Cart.formatPrice(total)}</span>
        </div>
        <form class="checkout-form" id="checkout-form">
          <div class="form-group">
            <label for="customer-name">Имя</label>
            <input type="text" id="customer-name" name="name" placeholder="Ваше имя" required>
            <span class="form-error" id="name-error"></span>
          </div>
          <div class="form-group">
            <label for="customer-phone">Телефон</label>
            <input type="tel" id="customer-phone" name="phone" placeholder="+7 (999) 123-45-67" required>
            <span class="form-error" id="phone-error"></span>
          </div>
          <button type="submit" class="btn btn--primary btn--lg" id="checkout-btn" style="width:100%">
            Оформить заказ
          </button>
        </form>
      </aside>
    </div>
  `;

  bindCartEvents();
}

function bindCartEvents() {
  document.querySelectorAll('.cart-item').forEach((el) => {
    const id = el.dataset.id;

    el.querySelector('.qty-minus').addEventListener('click', () => {
      Cart.updateQuantity(id, -1);
      renderCart();
    });

    el.querySelector('.qty-plus').addEventListener('click', () => {
      Cart.updateQuantity(id, 1);
      renderCart();
    });

    el.querySelector('.remove-btn').addEventListener('click', () => {
      Cart.remove(id);
      renderCart();
    });
  });
}

function bindCheckout() {
  document.addEventListener('submit', async (e) => {
    if (e.target.id !== 'checkout-form') return;
    e.preventDefault();

    const nameInput = document.getElementById('customer-name');
    const phoneInput = document.getElementById('customer-phone');
    const nameError = document.getElementById('name-error');
    const phoneError = document.getElementById('phone-error');
    const submitBtn = document.getElementById('checkout-btn');

    nameError.textContent = '';
    phoneError.textContent = '';
    nameInput.classList.remove('error');
    phoneInput.classList.remove('error');

    const name = nameInput.value.trim();
    const phone = phoneInput.value.trim();

    let valid = true;

    if (name.length < 2) {
      nameError.textContent = 'Введите имя (минимум 2 символа)';
      nameInput.classList.add('error');
      valid = false;
    }

    const phoneClean = phone.replace(/\D/g, '');
    if (phoneClean.length < 10) {
      phoneError.textContent = 'Введите корректный номер телефона';
      phoneInput.classList.add('error');
      valid = false;
    }

    if (!valid) return;

    const items = Cart.get();
    if (!items.length) return;

    submitBtn.disabled = true;
    submitBtn.textContent = 'Оформление...';

    const order = {
      name,
      phone,
      products: items.map((i) => `${i.name} x${i.quantity}`).join(', '),
      total: Cart.getTotalPrice(),
    };

    try {
      const result = await API.createOrder(order);

      if (result.success) {
        Cart.clear();
        window.location.href = 'success.html';
      } else {
        throw new Error(result.error || 'Ошибка оформления заказа');
      }
    } catch (err) {
      showToast(err.message || 'Не удалось оформить заказ', 'error');
      submitBtn.disabled = false;
      submitBtn.textContent = 'Оформить заказ';
    }
  });
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str ?? '';
  return div.innerHTML;
}
