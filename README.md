# Генератор постеров с QR-кодами

Веб-приложение для создания печатных постеров с QR-кодами для мероприятий в РФ. Без CDN, без Puppeteer — только npm-пакеты и локальные шрифты.

## Возможности

- Генерация PDF постеров (A4 / A3, книжная / альбомная ориентация)
- 5 стилей оформления: Классический, Современный, Минимализм, Дерзкий, В рамке
- Логотип в центре QR-кода (коррекция ошибок H)
- Предпросмотр в браузере (PNG через Canvas на сервере)
- Пакетная генерация (до 10 постеров → PDF или ZIP)
- Шаблоны мероприятий: конференция, свадьба, вечеринка, вебинар, акция
- История генераций в localStorage
- Проверка читаемости QR через камеру (html5-qrcode)
- Инструкция для типографии (скачивается вместе с PDF)

## Требования

- Node.js 18+
- npm
- Для Ubuntu/Debian VPS: `libvips` для sharp (обработка логотипов)

```bash
sudo apt-get update
sudo apt-get install -y build-essential libcairo2-dev libpango1.0-dev libjpeg-dev libgif-dev librsvg2-dev libvips-dev
```

## Быстрый старт

```bash
# Установка зависимостей
npm install

# Шрифты с кириллицей для PDF (обязательно для русского текста)
npm run fonts:download

# Разработка (сервер :3000 + Vite :5173)
npm run dev

# Сборка клиента
npm run build

# Продакшен
npm start
```

Откройте http://localhost:5173 (разработка) или http://localhost:3000 (после сборки).

## Структура проекта

```
qr-poster-generator/
├── server.js              # Express API
├── pdfGenerator.js        # PDF через pdfkit
├── qrGenerator.js         # QR через qrcode + canvas
├── previewGenerator.js    # PNG-превью
├── stylePresets.js        # 5 стилей
├── colorPresets.js        # Цветовые пресеты
├── fonts/                 # WOFF/TTF для PDF (кириллица)
├── client/                # React (Vite)
└── deploy/                # nginx + PM2
```

## API

| Метод | Путь | Описание |
|-------|------|----------|
| POST | `/api/generate-poster` | PDF постера (multipart/form-data) |
| POST | `/api/preview` | PNG превью (800px) |
| GET | `/api/styles` | Список стилей |
| POST | `/api/logo/validate` | Валидация логотипа |
| POST | `/api/generate-batch` | Пакетная генерация (PDF/ZIP) |
| GET | `/api/print-instructions` | Текст для типографии |

Лимит: 10 запросов в минуту с одного IP.

## Деплой на VPS

Минимум **512 MB RAM**. Рекомендуется 1 GB.

```bash
# На сервере
git clone <repo> /var/www/qr-poster-generator
cd /var/www/qr-poster-generator
npm install
npm run fonts:download
npm run build

# PM2
npm install -g pm2
pm2 start deploy/ecosystem.config.js
pm2 save

# nginx — скопировать deploy/nginx.conf
sudo cp deploy/nginx.conf /etc/nginx/sites-available/qr-poster
sudo ln -s /etc/nginx/sites-available/qr-poster /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx
```

## Как использовать

### Конференция
1. Вставьте ссылку на регистрацию
2. Выберите шаблон «Конференция»
3. Загрузите логотип компании
4. Сгенерируйте PDF и отдайте в типографию

### Свадьба (QR на фото)
1. Ссылка на Google Photos / Яндекс.Диск
2. Шаблон «Свадьба», стиль «В рамке», золотой акцент
3. Логотип — монограмма в центре QR

### Акция в магазине
1. Ссылка на промо-страницу
2. Шаблон «Акция», стиль «Минимализм»
3. A4, QR 60% — крупно и читаемо

## Частые вопросы

**Почему QR не читается?**
- Увеличьте размер QR (ползунок 50–70%)
- Уберите логотип из центра QR или уменьшите его
- Используйте тёмный QR на светлом фоне (стиль «Классический»)
- Минимальный размер на печати: 25×25 мм

**Какой цвет лучше для QR?**
- Чёрный на белом — самый надёжный
- Для вечеринок — стиль «Дерзкий» (белый QR на цветном фоне), но проверьте камерой

**Можно ли печатать на домашнем принтере?**
- Да. Выберите «без полей», качество 300 dpi. Для массовой печати лучше типография.

**Почему нет CDN?**
- Приложение рассчитано на работу в РФ без внешних CDN. Все шрифты — локально через @fontsource.

## Лицензия

MIT
