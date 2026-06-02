# Папка изображений TechStore

Папка называется **`images`** (с буквой **s** в конце), не `image`.

## Структура

```
images/
├── banner-hero.jpg      — баннер на главной
└── products/
    ├── iphone.jpg
    ├── samsung.jpg
    ├── airpods.jpg
    ├── watch.jpg
    ├── macbook.jpg
    └── ipad.jpg
```

## Важно для GitHub Pages

Эту папку нужно **загрузить в репозиторий** вместе с остальными файлами:

```bash
git add images/
git commit -m "Add product images"
git push
```

Без папки `images/` фото товаров на сайте не отображаются.

## Пути в админ-панели

В поле «Изображение» указывайте путь от корня сайта, например:

`images/products/iphone.jpg`
