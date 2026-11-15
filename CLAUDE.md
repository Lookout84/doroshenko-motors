# Бренд

Назва: Doroshenko Motors. Логотип: текст великими літерами Barlow Condensed 700,
30px (mobile 24px), letter-spacing .02em; «Doroshenko» білим, «Motors» кольором
accent. Metadata title template: "%s | Doroshenko Motors".

# Дизайн-токени (занеси в tailwind theme)

Кольори:

- ink #0F1113 (темний фон шапки/hero, основний текст), ink-2 #16191C (темні секції),
  ink-3 #1C1F23 (плейсхолдер відео на темному), line-dark #23272B, line-dark-2 #2C3136
- paper #F4F3F0 (фон сторінки), card #FFFFFF, line #E2E0DB, field-border #D4D1CB,
  placeholder #E9E7E2
- muted #5B6168 (на світлому), muted-dark #A8ADB3 (на темному), muted-sold #6B7076
- accent #FF5A1F; текст і іконки НА ньому завжди ink (не білий). Помаранчевий
  НІКОЛИ не використовуй як колір тексту на світлому фоні (контраст).
- success #1E7B45 («В наявності»), warning #9A5B00 («Резерв»), danger #8A2B2B («Продано»)
  Шрифти (next/font/google, subsets latin + cyrillic):
- Barlow Condensed 600/700 для заголовків, цін-акцентів, логотипу, УСІ ВЕЛИКИМИ
  літерами (uppercase)
- Inter 400/500/600 для решти тексту
  Розміри (desktop → mobile): h1 hero 80px/line-height .95 → 44px;
  h1 сторінки каталогу 56 → 40; h1 картки товару 52 → 36;
  h2 секцій 44 → 32; ціна на картці товару 48 → 34; код двигуна на картці 28-30px;
  текст 15-18px; допоміжний 13-14px (мінімум 12px).
  Форма: радіуси 4px (кнопки, поля), 6px (картки), 8px (великі панелі),
  рамки 1px, БЕЗ тіней (виняток: нижня шторка мобільних фільтрів).
  Контейнер: max-width 1240px, бічні відступи 32px (mobile 16px).
  Вертикальні відступи секцій desktop 72-88px, mobile ≈ 55% від них.
  Мінімальна зона дотику 44px. Іконки: inline SVG (stroke 1.6, round caps), без емодзі.

# Правила

TypeScript strict, без any. Коментарі й README українською, імена англійською.
Не додавай залежностей без потреби (дозволено: zod, react-hook-form, lucide-react,
Playwright).
