document.addEventListener('DOMContentLoaded', async () => {
  const loading = document.getElementById('loading');
  const errorEl = document.getElementById('error');

  try {
    const products = await loadProducts();
    loading.style.display = 'none';

    if (!products.length) {
      errorEl.textContent = 'Товары не найдены';
      errorEl.style.display = 'block';
      return;
    }

    Catalog.init(products);
  } catch (err) {
    loading.style.display = 'none';
    errorEl.textContent = err.message;
    errorEl.style.display = 'block';
  }
});
