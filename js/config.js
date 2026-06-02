const CONFIG = {
  /**
   * URL опубликованного Google Apps Script Web App.
   *
   * Замените YOUR_GAS_WEB_APP_URL на реальный адрес после деплоя:
   *   Apps Script → Deploy → New deployment → Web app
   *   Execute as: Me | Who has access: Anyone
   *
   * URL должен заканчиваться на /exec, например:
   *   https://script.google.com/macros/s/AKfycbx.../exec
   */
  API_URL: 'https://script.google.com/macros/s/AKfycbw9nSQGNuK_FMU2QidTOPhkTeohXIX4AoAGYMbJpNHLL8yFWesUOVdh6EQXicgWKylT8Q/exec',

  /** Должен совпадать с ADMIN_KEY в Script Properties (Apps Script) */
  ADMIN_KEY: 'admin123',

  /** Ключ localStorage для корзины — менять не обязательно */
  CART_KEY: 'tech_store_cart',
};
