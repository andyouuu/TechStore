const Cart = {
  get() {
    try {
      const data = localStorage.getItem(CONFIG.CART_KEY);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  },

  save(items) {
    localStorage.setItem(CONFIG.CART_KEY, JSON.stringify(items));
    this.updateBadge();
    document.dispatchEvent(new CustomEvent('cart:updated'));
  },

  add(product, quantity = 1) {
    const items = this.get();
    const existing = items.find((item) => String(item.id) === String(product.id));

    if (existing) {
      existing.quantity += quantity;
    } else {
      items.push({
        id: product.id,
        name: product.name,
        price: Number(product.price),
        image: product.image,
        quantity,
      });
    }

    this.save(items);
    return items;
  },

  remove(productId) {
    const items = this.get().filter((item) => String(item.id) !== String(productId));
    this.save(items);
    return items;
  },

  updateQuantity(productId, delta) {
    const items = this.get();
    const item = items.find((i) => String(i.id) === String(productId));

    if (!item) return items;

    item.quantity += delta;

    if (item.quantity <= 0) {
      return this.remove(productId);
    }

    this.save(items);
    return items;
  },

  setQuantity(productId, quantity) {
    if (quantity <= 0) {
      return this.remove(productId);
    }

    const items = this.get();
    const item = items.find((i) => String(i.id) === String(productId));

    if (item) {
      item.quantity = quantity;
      this.save(items);
    }

    return items;
  },

  clear() {
    localStorage.removeItem(CONFIG.CART_KEY);
    this.updateBadge();
    document.dispatchEvent(new CustomEvent('cart:updated'));
  },

  getQuantity(productId) {
    const item = this.get().find((i) => String(i.id) === String(productId));
    return item ? item.quantity : 0;
  },

  getTotalCount() {
    return this.get().reduce((sum, item) => sum + item.quantity, 0);
  },

  getTotalPrice() {
    return this.get().reduce((sum, item) => sum + item.price * item.quantity, 0);
  },

  updateBadge() {
    const badge = document.querySelector('.cart-badge');
    if (badge) {
      const count = this.getTotalCount();
      badge.textContent = count;
      badge.dataset.count = count;
    }
  },

  formatPrice(price) {
    return new Intl.NumberFormat('ru-RU', {
      style: 'currency',
      currency: 'RUB',
      maximumFractionDigits: 0,
    }).format(price);
  },
};

document.addEventListener('DOMContentLoaded', () => {
  Cart.updateBadge();
});
