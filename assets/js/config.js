/* Paneform settings. Requests from every form go to the Telegram bot t.me/paneform732_bot. */
const STORE = {
  name: 'Paneform',
  whatsapp: '',
  // Ник в Telegram без @ — появится кнопка «Написать в Telegram». Пусто — кнопки нет.
  tgUser: 'paneform',
  email: '',
  // Заявки уходят на свой сервер-посредник (Cloudflare Worker), а он пересылает их в Telegram.
  // Ключа бота на сайте нет. Вставьте сюда адрес воркера, например 'https://paneform-forms.<имя>.workers.dev'
  formEndpoint: '',
  // Чат на сайте: true — виден всем. Для проверки откройте любую страницу с ?chat=on (выключить: ?chat=off)
  chat: { enabled: true },
  // Пока сервера нет, заявки идут напрямую в Telegram (ключ виден в коде — заменить на воркер, когда будут клиенты)
  telegram: { bot: 'NGpyRU15WTl3NWpRajZDM2pQYVY3UUI4UzY1SkFUUGxFQUE6MzA2Mzg5OTcyOQ==', chat: '5448288818' },
  threads: 'https://www.threads.net/@paneform',
  instagram: 'https://www.instagram.com/paneform'
};

/* Тарифы портала в рублях: m — в месяц, q — раз в 3 месяца, y — раз в год. Оплата картой или через СБП после заявки. */
const PORTAL = {
  ai: { name: 'ИИ-ассистент', m: 1990, q: 5970, y: 19900 },
  plans: {
    start:  { name: 'Старт', dealers: 'до 25 клиентов',  m: 4900, q: 14700, y: 49000 },
    growth: { name: 'Рост',  dealers: 'до 100 клиентов', m: 9900, q: 29700, y: 99000 }
  }
};

/* Отзывы клиентов — только настоящие , дословно.
   Пример записи: { name: 'Daniel R.', country: 'United States', stars: 5, text: '…', project: 'Dealer portal', page: 'b2b', date: 'Oct 2026' }
   page: 'b2b' | 'saas' | 'sites' | 'all' — на какой странице показывать.
   rating и count — ваша реальная оценка и число отзывов; пока null, блок показывает заглушки. */
const REVIEWS = {
  source: 'Paneform',
  profile: '',
  rating: null,
  count: null,
  items: []
};
