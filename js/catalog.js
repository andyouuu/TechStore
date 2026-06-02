const Catalog = {
  allProducts: [],
  filteredProducts: [],

  init(products) {
    this.allProducts = products;
    this.filteredProducts = [...products];
    this.bindControls();
    this.render();
  },

  bindControls() {
    const searchInput = document.getElementById('catalog-search');
    const categoryFilter = document.getElementById('catalog-category');
    const sortSelect = document.getElementById('catalog-sort');

    searchInput?.addEventListener('input', () => this.applyFilters());
    categoryFilter?.addEventListener('change', () => this.applyFilters());
    sortSelect?.addEventListener('change', () => this.applyFilters());
  },

  applyFilters() {
    const query = (document.getElementById('catalog-search')?.value || '').trim().toLowerCase();
    const category = document.getElementById('catalog-category')?.value || 'all';
    const sort = document.getElementById('catalog-sort')?.value || 'default';

    let result = [...this.allProducts];

    if (query) {
      result = result.filter((p) => p.name.toLowerCase().includes(query));
    }

    if (category !== 'all') {
      result = result.filter((p) => p.filterCategory === category);
    }

    switch (sort) {
      case 'price-asc':
        result.sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        result.sort((a, b) => b.price - a.price);
        break;
      case 'name':
        result.sort((a, b) => a.name.localeCompare(b.name, 'ru'));
        break;
      default:
        result.sort((a, b) => Number(a.id) - Number(b.id));
    }

    this.filteredProducts = result;
    this.render();
  },

  render() {
    const grid = document.getElementById('products-grid');
    const emptyEl = document.getElementById('catalog-empty');
    if (!grid) return;

    grid.innerHTML = '';

    if (!this.filteredProducts.length) {
      if (emptyEl) emptyEl.style.display = 'block';
      return;
    }

    if (emptyEl) emptyEl.style.display = 'none';

    this.filteredProducts.forEach((product) => {
      grid.appendChild(renderProductCard(product));
    });
  },
};
