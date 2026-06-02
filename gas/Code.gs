/**
 * TechStore — Google Apps Script Backend
 *
 * ═══════════════════════════════════════════════════════════════════
 * НАСТРОЙКА SCRIPT PROPERTIES (обязательно перед setupSheets)
 * ═══════════════════════════════════════════════════════════════════
 *
 * Apps Script → Project Settings (шестерёнка) → Script Properties → Add script property
 *
 * ВАЖНО: в колонку «Property» пишите ИМЯ свойства, в «Value» — ЗНАЧЕНИЕ.
 *        Не путайте их местами!
 *
 * ┌─────────────────────┬──────────────────────────────────────────────────────────┐
 * │ Property (имя)      │ Value (значение)                                         │
 * ├─────────────────────┼──────────────────────────────────────────────────────────┤
 * │ SPREADSHEET_ID      │ ID таблицы из URL: .../spreadsheets/d/ЭТОТ_ID/edit       │
 * │ TELEGRAM_BOT_TOKEN  │ токен от @BotFather (необязательно до первого заказа)    │
 * │ TELEGRAM_CHAT_ID    │ ваш chat_id, напр. 123456789 (необязательно)             │
 * │ ADMIN_KEY           │ ключ админ-панели, напр. admin123                        │
 * └─────────────────────┴──────────────────────────────────────────────────────────┘
 *
 * Пример URL таблицы:
 *   https://docs.google.com/spreadsheets/d/1abcDEFghijklmnopQRSTuvwxyz1234567890/edit
 *   SPREADSHEET_ID = 1abcDEFghijklmnopQRSTuvwxyz1234567890
 *
 * Быстрая настройка (альтернатива UI):
 *   1. Откройте configureOnce(), вставьте ID таблицы
 *   2. Run → configureOnce
 *   3. Run → setupSheets
 *
 * Проверка настроек:
 *   Run → auditScriptProperties() — покажет, какие свойства заданы
 *
 * Деплой Web App:
 *   Deploy → New deployment → Web app
 *   Execute as: Me | Who has access: Anyone
 *   URL вида .../exec вставьте в js/config.js → API_URL
 *
 * Листы в таблице:
 *   Products — id, name, price, description, image, category, stock, active
 *   заказы   — id, name, phone, products, total, createdAT
 */

/** Имена ключей в Script Properties — только эти строки передаются в getProperty() */
var SCRIPT_PROPERTY_KEYS = {
  SPREADSHEET_ID: 'SPREADSHEET_ID',
  TELEGRAM_BOT_TOKEN: 'TELEGRAM_BOT_TOKEN',
  TELEGRAM_CHAT_ID: 'TELEGRAM_CHAT_ID',
  ADMIN_KEY: 'ADMIN_KEY',
};

const SHEETS = {
  PRODUCTS: 'Products',
  ORDERS: 'заказы',
};

const PRODUCT_HEADERS = ['id', 'name', 'price', 'description', 'image', 'category', 'stock', 'active'];
const ORDER_HEADERS = ['id', 'name', 'phone', 'products', 'total', 'createdAT'];

/**
 * Читает одно свойство из Script Properties по имени ключа (не по значению!).
 * @param {string} propertyKey — имя свойства, напр. SCRIPT_PROPERTY_KEYS.SPREADSHEET_ID
 * @return {string}
 */
function readScriptProperty_(propertyKey) {
  var value = PropertiesService.getScriptProperties().getProperty(propertyKey);
  return value ? String(value).trim() : '';
}

/**
 * Возвращает конфигурацию из Script Properties.
 * Ключи: SPREADSHEET_ID, TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID, ADMIN_KEY
 */
function getConfig() {
  return {
    spreadsheetId: readScriptProperty_(SCRIPT_PROPERTY_KEYS.SPREADSHEET_ID),
    telegramToken: readScriptProperty_(SCRIPT_PROPERTY_KEYS.TELEGRAM_BOT_TOKEN),
    telegramChatId: readScriptProperty_(SCRIPT_PROPERTY_KEYS.TELEGRAM_CHAT_ID),
    adminKey: readScriptProperty_(SCRIPT_PROPERTY_KEYS.ADMIN_KEY) || 'admin123',
  };
}

/**
 * Открывает Google Таблицу по SPREADSHEET_ID из Script Properties.
 */
function getSpreadsheet() {
  var config = getConfig();

  if (!config.spreadsheetId) {
    throw new Error(
      'SPREADSHEET_ID не настроен в Script Properties.\n\n' +
      'Как исправить:\n' +
      '1. Создайте таблицу на https://sheets.google.com\n' +
      '2. Скопируйте ID из URL: .../spreadsheets/d/ЭТОТ_ID/edit\n' +
      '3. Project Settings → Script Properties → Add script property\n' +
      '   Property (имя): SPREADSHEET_ID\n' +
      '   Value (значение): ваш ID таблицы\n' +
      '   ⚠ Property — это слово SPREADSHEET_ID, а не сам ID!\n' +
      '4. Или запустите configureOnce() с ID внутри функции\n' +
      '5. Затем Run → setupSheets()\n\n' +
      'Диагностика: Run → auditScriptProperties()'
    );
  }

  try {
    return SpreadsheetApp.openById(config.spreadsheetId);
  } catch (err) {
    throw new Error(
      'Не удалось открыть таблицу по SPREADSHEET_ID="' + config.spreadsheetId + '".\n' +
      'Проверьте, что ID скопирован полностью и у вас есть доступ к таблице.\n' +
      'Ошибка: ' + err.message
    );
  }
}

/**
 * Диагностика Script Properties — запустите из редактора Apps Script.
 * Показывает, какие свойства заданы (значения токенов частично скрыты).
 */
function auditScriptProperties() {
  var props = PropertiesService.getScriptProperties().getProperties();
  var keys = SCRIPT_PROPERTY_KEYS;
  var report = [];

  Object.keys(keys).forEach(function (label) {
    var keyName = keys[label];
    var raw = props[keyName];
    var status;
    var preview = '';

    if (!raw) {
      status = '❌ не задано';
    } else {
      status = '✅ задано';
      if (keyName === SCRIPT_PROPERTY_KEYS.TELEGRAM_BOT_TOKEN) {
        preview = ' (***' + raw.slice(-6) + ')';
      } else {
        preview = ' (' + raw + ')';
      }
    }

    report.push(keyName + ': ' + status + preview);
  });

  var wrongKeys = Object.keys(props).filter(function (k) {
    return !Object.keys(keys).some(function (label) { return keys[label] === k; });
  });

  if (wrongKeys.length) {
    report.push('');
    report.push('⚠ Лишние/ошибочные Property (возможно, ID/token указан как имя свойства):');
    wrongKeys.forEach(function (k) {
      report.push('  - "' + k + '"');
    });
  }

  var text = report.join('\n');
  Logger.log(text);
  return text;
}

/**
 * Быстрая настройка Script Properties — запустите один раз.
 *
 * 1. Вставьте ID таблицы в переменную SPREADSHEET_ID ниже (это Value, не Property!)
 * 2. Run → configureOnce
 * 3. Run → auditScriptProperties — проверка
 * 4. Run → setupSheets — создание листов
 */
function configureOnce() {
  // ── ЗНАЧЕНИЯ (Value) — вставьте свои данные сюда ──
  var SPREADSHEET_ID = 'ВСТАВЬТЕ_ID_СЮДА';
  var TELEGRAM_BOT_TOKEN = '';
  var TELEGRAM_CHAT_ID = '';
  var ADMIN_KEY = 'admin123';

  if (SPREADSHEET_ID === 'ВСТАВЬТЕ_ID_СЮДА' || !SPREADSHEET_ID) {
    throw new Error(
      'Замените ВСТАВЬТЕ_ID_СЮДА на реальный ID Google Таблицы в функции configureOnce()'
    );
  }

  // ── ИМЕНА свойств (Property) — не менять ──
  var toSave = {};
  toSave[SCRIPT_PROPERTY_KEYS.SPREADSHEET_ID] = SPREADSHEET_ID;
  toSave[SCRIPT_PROPERTY_KEYS.ADMIN_KEY] = ADMIN_KEY;

  if (TELEGRAM_BOT_TOKEN) {
    toSave[SCRIPT_PROPERTY_KEYS.TELEGRAM_BOT_TOKEN] = TELEGRAM_BOT_TOKEN;
  }
  if (TELEGRAM_CHAT_ID) {
    toSave[SCRIPT_PROPERTY_KEYS.TELEGRAM_CHAT_ID] = TELEGRAM_CHAT_ID;
  }

  PropertiesService.getScriptProperties().setProperties(toSave);

  Logger.log('Script Properties сохранены. Запустите auditScriptProperties(), затем setupSheets().');
}

function jsonResponse(data) {
  return ContentService.createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}

function doGet(e) {
  try {
    const action = e.parameter.action;

    switch (action) {
      case 'getProducts':
        return jsonResponse({ success: true, products: getActiveProducts() });

      case 'getProductsAdmin':
        if (!checkAdminKey(e.parameter.adminKey)) {
          return jsonResponse({ success: false, error: 'Unauthorized' });
        }
        return jsonResponse({ success: true, products: getAllProducts() });

      default:
        return jsonResponse({ success: false, error: 'Unknown action' });
    }
  } catch (err) {
    return jsonResponse({ success: false, error: err.message });
  }
}

function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);
    const action = data.action;

    switch (action) {
      case 'createOrder':
        return jsonResponse(createOrder(data));

      case 'updateProduct':
        if (!checkAdminKey(data.adminKey)) {
          return jsonResponse({ success: false, error: 'Unauthorized' });
        }
        return jsonResponse(updateProduct(data.product));

      case 'createProduct':
        if (!checkAdminKey(data.adminKey)) {
          return jsonResponse({ success: false, error: 'Unauthorized' });
        }
        return jsonResponse(createProduct(data.product));

      case 'deleteProduct':
        if (!checkAdminKey(data.adminKey)) {
          return jsonResponse({ success: false, error: 'Unauthorized' });
        }
        return jsonResponse(deleteProduct(data.id));

      default:
        return jsonResponse({ success: false, error: 'Unknown action' });
    }
  } catch (err) {
    return jsonResponse({ success: false, error: err.message });
  }
}

function checkAdminKey(key) {
  return key === getConfig().adminKey;
}

function getSheet(name) {
  const ss = getSpreadsheet();
  const sheet = ss.getSheetByName(name);
  if (!sheet) throw new Error('Лист "' + name + '" не найден. Запустите setupSheets()');
  return sheet;
}

function sheetToObjects(sheet) {
  const data = sheet.getDataRange().getValues();
  if (data.length < 2) return [];

  const headers = data[0].map(String);
  return data.slice(1).filter((row) => row[0] !== '').map((row) => {
    const obj = {};
    headers.forEach((h, i) => {
      obj[h] = row[i];
    });
    if (obj.price !== undefined) obj.price = Number(obj.price);
    if (obj.stock !== undefined) obj.stock = Number(obj.stock);
    if (obj.active !== undefined) {
      obj.active = obj.active === true || obj.active === 'TRUE' || obj.active === 1 || obj.active === '1';
    }
    return obj;
  });
}

function getActiveProducts() {
  return getAllProducts().filter((p) => p.active !== false);
}

function getAllProducts() {
  return sheetToObjects(getSheet(SHEETS.PRODUCTS));
}

function createOrder(data) {
  const { name, phone, products, total } = data;

  if (!name || !phone || !products) {
    return { success: false, error: 'Заполните все поля' };
  }

  const sheet = getSheet(SHEETS.ORDERS);
  const id = Utilities.getUuid();
  const createdAT = new Date().toISOString();

  sheet.appendRow([id, name, phone, products, total, createdAT]);

  sendTelegramNotification({ name, phone, products, total });

  return { success: true, orderId: id };
}

function sendTelegramNotification(order) {
  const config = getConfig();
  if (!config.telegramToken || !config.telegramChatId) return;

  const message =
    '🛒 Новый заказ\n' +
    'Имя: ' + order.name + '\n' +
    'Телефон: ' + order.phone + '\n' +
    'Товары: ' + order.products + '\n' +
    'Сумма: ' + formatPrice(order.total);

  const url = 'https://api.telegram.org/bot' + config.telegramToken + '/sendMessage';

  UrlFetchApp.fetch(url, {
    method: 'post',
    contentType: 'application/json',
    payload: JSON.stringify({
      chat_id: config.telegramChatId,
      text: message,
    }),
    muteHttpExceptions: true,
  });
}

function formatPrice(price) {
  return Number(price).toLocaleString('ru-RU') + ' ₽';
}

function updateProduct(product) {
  const sheet = getSheet(SHEETS.PRODUCTS);
  const data = sheet.getDataRange().getValues();
  const headers = data[0].map(String);

  let rowIndex = -1;
  for (let i = 1; i < data.length; i++) {
    if (String(data[i][0]) === String(product.id)) {
      rowIndex = i + 1;
      break;
    }
  }

  if (rowIndex === -1) {
    return { success: false, error: 'Товар не найден' };
  }

  headers.forEach((h, col) => {
    if (product[h] !== undefined) {
      sheet.getRange(rowIndex, col + 1).setValue(product[h]);
    }
  });

  return { success: true };
}

function createProduct(product) {
  const sheet = getSheet(SHEETS.PRODUCTS);
  const id = product.id || Utilities.getUuid().slice(0, 8);

  sheet.appendRow([
    id,
    product.name,
    product.price,
    product.description || '',
    product.image || '',
    product.category || '',
    product.stock || 0,
    product.active !== false,
  ]);

  return { success: true, id };
}

function deleteProduct(id) {
  const sheet = getSheet(SHEETS.PRODUCTS);
  const data = sheet.getDataRange().getValues();

  for (let i = 1; i < data.length; i++) {
    if (String(data[i][0]) === String(id)) {
      sheet.getRange(i + 1, 8).setValue(false);
      return { success: true };
    }
  }

  return { success: false, error: 'Товар не найден' };
}

/**
 * Запустите эту функцию один раз из редактора Apps Script.
 * Создаёт листы Products и заказы с заголовками и демо-товарами.
 */
function setupSheets() {
  var ss = getSpreadsheet();

  // ── Лист Products ──
  var productsSheet = ss.getSheetByName(SHEETS.PRODUCTS);
  if (!productsSheet) {
    productsSheet = ss.insertSheet(SHEETS.PRODUCTS);
  }
  productsSheet.clear();
  productsSheet.getRange(1, 1, 1, PRODUCT_HEADERS.length).setValues([PRODUCT_HEADERS]);

  var sampleProducts = [
    ['1', 'iPhone 15 Pro', 119990, 'Титановый корпус, чип A17 Pro, камера 48 Мп с зумом 5x. ProMotion 120 Гц.', 'images/products/iphone.jpg', 'Смартфоны', 15, true],
    ['2', 'AirPods Pro', 24990, 'Активное шумоподавление, пространственное аудио, адаптивная прозрачность.', 'images/products/airpods.jpg', 'Аудио', 30, true],
    ['3', 'Apple Watch Series 9', 44990, 'Retina-дисплей Always-On, датчики здоровья, GPS + Cellular.', 'images/products/watch.jpg', 'Часы', 20, true],
    ['4', 'MacBook Air 15"', 149990, 'Чип M3, 15-дюймовый Liquid Retina, до 18 часов автономной работы.', 'images/products/macbook.jpg', 'Ноутбуки', 10, true],
    ['5', 'iPad Air', 69990, 'Чип M1, 10.9" Liquid Retina, поддержка Apple Pencil 2.', 'images/products/ipad.jpg', 'Планшеты', 18, true],
    ['6', 'Samsung Galaxy S25', 89990, 'Snapdragon 8 Elite, камера 200 Мп, Galaxy AI, AMOLED 120 Гц.', 'images/products/samsung.jpg', 'Смартфоны', 12, true],
  ];

  productsSheet
    .getRange(2, 1, sampleProducts.length, PRODUCT_HEADERS.length)
    .setValues(sampleProducts);

  // ── Лист заказы ──
  var ordersSheet = ss.getSheetByName(SHEETS.ORDERS);
  if (!ordersSheet) {
    ordersSheet = ss.insertSheet(SHEETS.ORDERS);
  }
  ordersSheet.clear();
  ordersSheet.getRange(1, 1, 1, ORDER_HEADERS.length).setValues([ORDER_HEADERS]);

  Logger.log('Готово: лист "' + SHEETS.PRODUCTS + '" (' + PRODUCT_HEADERS.join(', ') + ')');
  Logger.log('Готово: лист "' + SHEETS.ORDERS + '" (' + ORDER_HEADERS.join(', ') + ')');
}
