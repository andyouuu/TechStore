const REVIEWS = [
  {
    name: 'Алексей Морозов',
    avatar: 'https://ui-avatars.com/api/?name=Alexey+Morozov&background=e8e8ed&color=1d1d1f&size=128',
    date: '12 мая 2026',
    text: 'Заказал iPhone 15 Pro — доставили за два дня, упаковка оригинальная, всё работает идеально. Очень доволен сервисом TechStore.',
    rating: 5,
  },
  {
    name: 'Мария Козлова',
    avatar: 'https://ui-avatars.com/api/?name=Maria+Kozlova&background=dbeafe&color=1d1d1f&size=128',
    date: '3 мая 2026',
    text: 'Брала MacBook Air для работы. Консультанты помогли с выбором, оформление заняло пару минут. Ноутбук мощный и тихий.',
    rating: 5,
  },
  {
    name: 'Дмитрий Волков',
    avatar: 'https://ui-avatars.com/api/?name=Dmitry+Volkov&background=f3e8ff&color=1d1d1f&size=128',
    date: '28 апреля 2026',
    text: 'AirPods Pro — лучшие наушники, что у меня были. Шумоподавление на высоте, звук чистый. Рекомендую этот магазин.',
    rating: 5,
  },
  {
    name: 'Елена Соколова',
    avatar: 'https://ui-avatars.com/api/?name=Elena+Sokolova&background=ffe4e6&color=1d1d1f&size=128',
    date: '19 апреля 2026',
    text: 'Покупала Apple Watch для мужа. Красиво упаковано, гарантия официальная. Муж в восторге от дизайна и функций.',
    rating: 5,
  },
  {
    name: 'Игорь Петров',
    avatar: 'https://ui-avatars.com/api/?name=Igor+Petrov&background=e0f2fe&color=1d1d1f&size=128',
    date: '8 апреля 2026',
    text: 'Samsung Galaxy S25 превзошёл ожидания — камера невероятная, экран яркий. Заказ оформили быстро, без лишних вопросов.',
    rating: 5,
  },
  {
    name: 'Анна Белова',
    avatar: 'https://ui-avatars.com/api/?name=Anna+Belova&background=dcfce7&color=1d1d1f&size=128',
    date: '1 апреля 2026',
    text: 'iPad Air для учёбы — отличный выбор. Доставка по России сработала чётко, товар пришёл в идеальном состоянии.',
    rating: 5,
  },
];

function renderStars(rating) {
  return '★'.repeat(rating) + '☆'.repeat(5 - rating);
}

function renderReviews() {
  const container = document.getElementById('reviews-grid');
  if (!container) return;

  container.innerHTML = REVIEWS.map(
    (review) => `
    <article class="review-card">
      <div class="review-card__header">
        <img class="review-card__avatar" src="${review.avatar}" alt="${review.name}" loading="lazy">
        <div>
          <div class="review-card__name">${review.name}</div>
          <div class="review-card__date">${review.date}</div>
        </div>
      </div>
      <div class="review-card__stars" aria-label="Рейтинг ${review.rating} из 5">${renderStars(review.rating)}</div>
      <p class="review-card__text">${review.text}</p>
    </article>
  `
  ).join('');
}

document.addEventListener('DOMContentLoaded', renderReviews);
