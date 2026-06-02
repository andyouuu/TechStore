# TechStore — Интернет-магазин электроники

Современный интернет-магазин в стиле Apple Store с каталогом товаров, корзиной, оформлением заказов, интеграцией Google Sheets и уведомлениями в Telegram.

## Стек

- **Frontend:** HTML, CSS, JavaScript
- **Backend:** Google Apps Script + Google Sheets
- **Уведомления:** Telegram Bot API
- **Хостинг:** GitHub Pages

## Структура проекта

```
├── index.html          # Главная — каталог товаров
├── cart.html           # Корзина и оформление заказа
├── admin.html          # Админ-панель
├── css/styles.css      # Стили
├── js/
│   ├── config.js       # Настройки (API URL, ключ админа)
│   ├── api.js          # Запросы к Google Apps Script
│   ├── cart.js         # Логика корзины (localStorage)
│   ├── products.js     # Отображение каталога
│   ├── checkout.js     # Оформление заказа
│   └── admin.js        # Админ-панель
└── gas/Code.gs         # Google Apps Script backend
```

## Быстрый старт (локально)

1. Откройте `index.html` в браузере или запустите локальный сервер:

```bash
cd ~/Projects/tech-electronics-store
python3 -m http.server 8080
```

2. Откройте http://localhost:8080

Без настройки API сайт работает с демо-данными (6 товаров). Заказы через API не отправляются до настройки backend.

---

## Настройка Google Sheets + Apps Script

### 1. Создайте Google Таблицу

1. Перейдите на [Google Sheets](https://sheets.google.com)
2. Создайте новую таблицу
3. Скопируйте ID из URL: `https://docs.google.com/spreadsheets/d/ВАШ_ID/edit`

### 2. Настройте Apps Script

1. Откройте [script.google.com](https://script.google.com) → **New project**
2. Вставьте код из `gas/Code.gs`
3. **Project Settings → Script Properties**, добавьте:

| Свойство | Значение |
|----------|----------|
| `SPREADSHEET_ID` | ID вашей таблицы |
| `TELEGRAM_BOT_TOKEN` | Токен бота от [@BotFather](https://t.me/BotFather) |
| `TELEGRAM_CHAT_ID` | ID чата (получите через [@userinfobot](https://t.me/userinfobot)) |
| `ADMIN_KEY` | Ключ админа (например `admin123`) |

4. Запустите функцию **`setupSheets()`** — создаст листы `Products` и `заказы` с начальными товарами
5. **Deploy → New deployment → Web app**
   - Execute as: **Me**
   - Who has access: **Anyone**
6. Скопируйте URL (оканчивается на `/exec`)

### 3. Настройте frontend

В файле `js/config.js`:

```javascript
const CONFIG = {
  API_URL: 'https://script.google.com/macros/s/ВАШ_ID/exec',
  ADMIN_KEY: 'admin123',
  CART_KEY: 'tech_store_cart',
};
```

---

## Деплой на GitHub Pages

1. Создайте репозиторий на GitHub
2. Загрузите проект:

```bash
git remote add origin https://github.com/USERNAME/tech-electronics-store.git
git add .
git commit -m "Initial commit: TechStore electronics shop"
git push -u origin main
```

3. **Settings → Pages → Source:** Deploy from branch `main`, folder `/ (root)`
4. Сайт будет доступен по адресу: `https://USERNAME.github.io/tech-electronics-store/`

---

## Функциональность

### Каталог
- 6 товаров с фото, ценой, описанием
- Кнопка «Добавить в корзину»
- Данные загружаются из Google Sheets через API

### Корзина
- Счётчик товаров в иконке
- Изменение количества (+ / −)
- Удаление при количестве 0
- Итоговая сумма

### Оформление заказа
- Поля: имя, телефон
- Запись в лист `заказы` (id, name, phone, products, total, createdAT)
- Уведомление в Telegram
- Очистка корзины + сообщение об успехе + редирект на главную

### Админ-панель (`admin.html`)
- Авторизация по ключу
- Просмотр и редактирование товаров
- Добавление новых товаров

---

## Telegram-уведомление

При новом заказе бот отправляет:

```
🛒 Новый заказ
Имя: ...
Телефон: ...
Товары: ...
Сумма: ...
```
