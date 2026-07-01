export const PAGE_SIZES = {
  a4: { label: 'A4', width: 210, height: 297, desc: 'Стандарт' },
  a3: { label: 'A3', width: 297, height: 420, desc: 'Крупный' },
};

export const STYLES = [
  { id: 'classic', name: 'Классический' },
  { id: 'modern', name: 'Современный' },
  { id: 'minimal', name: 'Минимализм' },
  { id: 'bold', name: 'Дерзкий' },
  { id: 'frame', name: 'В рамке' },
];

export const COLOR_PRESETS = [
  { id: 'corporate-blue', name: 'Корпоративный синий', hex: '#1a365d' },
  { id: 'energetic-orange', name: 'Энергичный оранжевый', hex: '#e85d04' },
  { id: 'eco-green', name: 'Эко-зелёный', hex: '#2d6a4f' },
  { id: 'elegant-burgundy', name: 'Элегантный бордовый', hex: '#800020' },
  { id: 'tech-purple', name: 'Техно-фиолетовый', hex: '#6b21a8' },
  { id: 'wedding-gold', name: 'Свадебный золотой', hex: '#b8860b' },
];

export const EVENT_TEMPLATES = [
  {
    id: 'conference',
    name: 'Конференция',
    title: 'Отсканируйте для участия',
    subtitle: 'Конференция TechDay 2026',
    style: 'classic',
    primaryColor: '#1a365d',
    qrSizePercent: 50,
  },
  {
    id: 'wedding',
    name: 'Свадьба',
    title: 'Наши фотографии',
    subtitle: 'Сканируйте QR — сохраните воспоминания',
    style: 'frame',
    primaryColor: '#b8860b',
    qrSizePercent: 45,
  },
  {
    id: 'party',
    name: 'Вечеринка',
    title: 'JOIN THE PARTY',
    subtitle: 'Сканируй — попадаешь в плейлист',
    style: 'bold',
    primaryColor: '#6b21a8',
    backgroundColor: '#6b21a8',
    qrSizePercent: 55,
  },
  {
    id: 'webinar',
    name: 'Вебинар',
    title: 'Подключиться к вебинару',
    subtitle: 'Ссылка действует во время трансляции',
    style: 'modern',
    primaryColor: '#2d6a4f',
    qrSizePercent: 50,
  },
  {
    id: 'promo',
    name: 'Акция в магазине',
    title: 'Скидка по QR',
    subtitle: 'Отсканируйте и получите промокод',
    style: 'minimal',
    primaryColor: '#e85d04',
    qrSizePercent: 60,
  },
];

export const DEFAULT_POSTER = {
  url: '',
  size: 'a4',
  orientation: 'portrait',
  title: '',
  subtitle: '',
  style: 'classic',
  primaryColor: '#1a365d',
  backgroundColor: '#ffffff',
  logoPosition: 'top',
  logoInQR: true,
  qrSizePercent: 50,
  logoFile: null,
  logoPreview: null,
  activeTemplateId: null,
};

export const HISTORY_KEY = 'qr-poster-history';
export const MAX_HISTORY = 10;
