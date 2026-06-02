let adminKey = sessionStorage.getItem('adminKey') || '';
let products = [];
let panelInitialized = false;

document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('login-form').addEventListener('submit', (e) => {
    e.preventDefault();
    adminKey = document.getElementById('admin-key').value.trim();
    sessionStorage.setItem('adminKey', adminKey);
    showAdminPanel();
  });

  if (adminKey) {
    showAdminPanel();
  } else {
    showLogin();
  }
});

function showLogin() {
  document.getElementById('admin-login').style.display = 'block';
  document.getElementById('admin-panel').style.display = 'none';
}

async function showAdminPanel() {
  document.getElementById('admin-login').style.display = 'none';
  document.getElementById('admin-panel').style.display = 'block';

  if (!panelInitialized) {
    panelInitialized = true;

    document.getElementById('logout-btn').addEventListener('click', () => {
      sessionStorage.removeItem('adminKey');
      window.location.reload();
    });

    document.getElementById('add-product-btn').addEventListener('click', () => {
      openProductModal();
    });

    document.getElementById('modal-close')?.addEventListener('click', () => {
      document.getElementById('product-modal').classList.remove('show');
    });

    document.getElementById('product-modal')?.addEventListener('click', (e) => {
      if (e.target.id === 'product-modal') {
        e.target.classList.remove('show');
      }
    });

    initAdminImageField();
  }

  await loadAdminProducts();
}

async function loadAdminProducts() {
  const tbody = document.getElementById('admin-tbody');
  const loading = document.getElementById('admin-loading');
  const errorEl = document.getElementById('admin-error');

  loading.style.display = 'block';
  errorEl.style.display = 'none';
  tbody.innerHTML = '';

  try {
    const result = await API.getProductsAdmin(adminKey);

    if (!result.success) {
      if (result.error === 'Unauthorized') {
        sessionStorage.removeItem('adminKey');
        showLogin();
        return;
      }
      throw new Error(result.error || 'Ошибка загрузки');
    }

    products = normalizeProducts(result.products || []);
    loading.style.display = 'none';
    renderAdminTable();
  } catch (err) {
    loading.style.display = 'none';

    if (CONFIG.API_URL === 'YOUR_GAS_WEB_APP_URL') {
      products = normalizeProducts(await loadProducts());
      renderAdminTable();
      errorEl.textContent = 'API не настроен — показаны демо-данные (редактирование недоступно)';
      errorEl.style.display = 'block';
    } else {
      errorEl.textContent = err.message;
      errorEl.style.display = 'block';
    }
  }
}

function renderAdminTable() {
  const tbody = document.getElementById('admin-tbody');

  tbody.innerHTML = products
    .map(
      (p) => `
    <tr data-id="${escapeHtml(p.id)}">
      <td><img class="admin-table__img" src="${escapeHtml(p.image)}" alt=""></td>
      <td>${escapeHtml(p.id)}</td>
      <td>${escapeHtml(p.name)}</td>
      <td>${Cart.formatPrice(p.price)}</td>
      <td>${escapeHtml(p.category || '')}</td>
      <td>${p.stock ?? '—'}</td>
      <td>
        <span class="status-badge ${p.active !== false ? 'status-badge--active' : 'status-badge--inactive'}">
          ${p.active !== false ? 'Активен' : 'Неактивен'}
        </span>
      </td>
      <td>
        <button type="button" class="btn btn--secondary edit-btn">Изменить</button>
      </td>
    </tr>
  `
    )
    .join('');

  tbody.querySelectorAll('.edit-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.closest('tr').dataset.id;
      const product = products.find((p) => String(p.id) === String(id));
      if (product) {
        openProductModal(product);
      }
    });
  });
}

function initAdminImageField() {
  const preset = document.getElementById('image-preset');
  const input = document.getElementById('product-image-input');

  preset?.addEventListener('change', () => {
    if (preset.value) {
      input.value = preset.value;
      updateImagePreview(input.value);
    }
  });

  input?.addEventListener('input', () => {
    updateImagePreview(input.value);
    syncImagePreset(input.value);
  });
}

function syncImagePreset(imagePath) {
  const preset = document.getElementById('image-preset');
  if (!preset) return;

  const match = Array.from(preset.options).find((opt) => opt.value === imagePath);
  preset.value = match ? imagePath : '';
}

function updateImagePreview(imagePath) {
  const preview = document.getElementById('image-preview');
  if (!preview) return;

  const path = imagePath.trim();
  if (!path) {
    preview.hidden = true;
    preview.removeAttribute('src');
    return;
  }

  preview.src = path;
  preview.hidden = false;
  preview.onerror = () => {
    preview.hidden = true;
  };
}

function openProductModal(product = null) {
  const modal = document.getElementById('product-modal');
  const form = document.getElementById('product-form');
  const title = document.getElementById('modal-title');

  title.textContent = product ? 'Редактировать товар' : 'Новый товар';

  const imagePath = product?.image || '';

  form.querySelector('[name="id"]').value = product?.id != null ? String(product.id) : '';
  form.querySelector('[name="name"]').value = product?.name || '';
  form.querySelector('[name="price"]').value = product?.price ?? '';
  form.querySelector('[name="description"]').value = product?.description || '';
  form.querySelector('[name="image"]').value = imagePath;
  form.querySelector('[name="category"]').value = product?.category || 'Смартфоны';
  form.querySelector('[name="stock"]').value = product?.stock ?? '';
  form.querySelector('[name="active"]').checked = product?.active !== false;

  syncImagePreset(imagePath);
  updateImagePreview(imagePath);

  modal.classList.add('show');

  form.onsubmit = async (e) => {
    e.preventDefault();

    const data = {
      id: form.querySelector('[name="id"]').value.trim(),
      name: form.querySelector('[name="name"]').value.trim(),
      price: Number(form.querySelector('[name="price"]').value),
      description: form.querySelector('[name="description"]').value.trim(),
      image: form.querySelector('[name="image"]').value.trim(),
      category: form.querySelector('[name="category"]').value.trim(),
      stock: Number(form.querySelector('[name="stock"]').value) || 0,
      active: form.querySelector('[name="active"]').checked,
    };

    if (!data.name || !data.price) return;

    try {
      const isNew = !product;
      const result = isNew
        ? await API.createProduct(adminKey, data)
        : await API.updateProduct(adminKey, data);

      if (result.success) {
        modal.classList.remove('show');
        await loadAdminProducts();
        showToast(isNew ? 'Товар создан' : 'Товар обновлён', 'success');
      } else {
        throw new Error(result.error);
      }
    } catch (err) {
      showToast(err.message || 'Ошибка сохранения');
    }
  };
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str ?? '';
  return div.innerHTML;
}
