const COLOR_PRESETS = [
  { id: 'corporate-blue', name: 'Корпоративный синий', hex: '#1a365d' },
  { id: 'energetic-orange', name: 'Энергичный оранжевый', hex: '#e85d04' },
  { id: 'eco-green', name: 'Эко-зелёный', hex: '#2d6a4f' },
  { id: 'elegant-burgundy', name: 'Элегантный бордовый', hex: '#800020' },
  { id: 'tech-purple', name: 'Техно-фиолетовый', hex: '#6b21a8' },
  { id: 'wedding-gold', name: 'Свадебный золотой', hex: '#b8860b' },
];

const EVENT_TEMPLATES = [
  {
    id: 'conference',
    name: 'Конференция',
    title: 'Отсканируйте для участия',
    subtitle: 'Конференция TechDay 2026',
    style: 'classic',
    primaryColor: '#1a365d',
  },
  {
    id: 'wedding',
    name: 'Свадьба',
    title: 'Наши фотографии',
    subtitle: 'Сканируйте QR — сохраните воспоминания',
    style: 'frame',
    primaryColor: '#b8860b',
  },
  {
    id: 'party',
    name: 'Вечеринка',
    title: 'JOIN THE PARTY',
    subtitle: 'Сканируй — попадаешь в плейлист',
    style: 'bold',
    primaryColor: '#6b21a8',
  },
  {
    id: 'webinar',
    name: 'Вебинар',
    title: 'Подключиться к вебинару',
    subtitle: 'Ссылка действует во время трансляции',
    style: 'modern',
    primaryColor: '#2d6a4f',
  },
  {
    id: 'promo',
    name: 'Акция в магазине',
    title: 'Скидка по QR',
    subtitle: 'Отсканируйте и получите промокод',
    style: 'minimal',
    primaryColor: '#e85d04',
  },
];

module.exports = { COLOR_PRESETS, EVENT_TEMPLATES };
