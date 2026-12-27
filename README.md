# Могилянка: семестр виживання

Текстовий квест про першокурсника НаУКМА взимку 2026–2027: пари в Староакадемічному корпусі, САЗ, що падає опівночі, дедлайни, Харьок, Поділ, тривоги, графіки відключень, безкоштовне метро і сесія.

Гра написана на чистому HTML/CSS/JS, без залежностей і збірки. Прогрес зберігається в `localStorage` браузера.

## Файли

- `index.html` — сторінка
- `style.css` — стилі
- `game.js` — рушій і весь контент (локації, події, тексти)

**Грати:** https://nachtjagdgeschwader.github.io/mohylanka-quest/

## Як викласти на GitHub Pages

1. Створи новий репозиторій на GitHub (наприклад, `mohylanka-quest`).
2. Завантаж у корінь репозиторію три файли: `index.html`, `style.css`, `game.js` (кнопка **Add file → Upload files**).
3. Відкрий **Settings → Pages**.
4. У **Build and deployment** вибери **Source: Deploy from a branch**, гілку `main` і папку `/ (root)`, натисни **Save**.
5. За хвилину-дві гра буде доступна за адресою `https://<твій-логін>.github.io/mohylanka-quest/`.

Якщо назвеш репозиторій `<твій-логін>.github.io`, гра відкриватиметься прямо на `https://<твій-логін>.github.io/`.

Локально можна просто відкрити `index.html` у браузері.

## Механіка коротко

- 2 тижні навчання + 3 дні сесії (дні 15–17), три курси: «Академічне письмо», профільний курс факультету і вибірковий із САЗу.
- Бали за семестр (до 60): присутність на лекціях, відповіді на семінарах, письмове завдання з дедлайном. Менше 20 — недопуск.
- Іспит (до 40) залежить від знань, енергії й нервів. Разом ≥ 60 — курс зараховано (шкала A–F).
- Стати: енергія, ситість, нерви, заряд, репутація, гроші.
- Зони: Поділ (корпус, бібліотека з генератором, їдальня, двір, Контрактова) і лівий берег (гуртожиток, супермаркет, пункт незламності), між ними 50 хв метро. Проїзд безкоштовний (як у Києві з 21.12.2026 до 15.04.2027).
- Повітряні тривоги (в день іспиту переносять його початок, у метро станції працюють як укриття), відключення світла на лівому березі по 8–14 год на добу кількома блоками плюс аварійні, комендантська година 01:00–05:00, метро до опівночі.
- Реалії станом на зиму 2026–2027. Якщо щось зміниться (наприклад, повернуть оплату проїзду), правки — у `travelActions()`, `setupDay()` і `checks()`.
- Випадкові події, студорганізації, робота бариста, благодійний концерт, вибори до СК, кілька фіналів і досягнення.

## Як додати свій контент

У `game.js`:

- **Нова випадкова подія:** додай об’єкт у масив `RAND` (умова `cond` і вага `w`) та опис у `EV.<id>` з полями `title`, `text` і `choices`.
- **Нова дія в локації:** функція `locActions()`, блок `if (L === '<локація>')`.
- **Нова локація:** об’єкт `LOC` + її id у `LOC_ORDER`.
- **Курси:** `GENERAL`, `FACULTIES[...].major`, `ELECTIVES`. Розклад — `SCHEDULE`.
- **Рід гравця:** у текстах використовуй `g('зробив', 'зробила')`.

Неофіційна фанатська гра. Усі персонажі вигадані.

## Фото

Фото локацій узяті з [Wikimedia Commons](https://commons.wikimedia.org/) за вільними ліцензіями й підвантажуються прямо звідти. Автор і ліцензія підписані на кожному фото в грі.

| Локація | Файл | Автор | Ліцензія |
|---|---|---|---|
| Корпус 1 | [Kyiv-Mohyla Academy old academic building 2020.jpg](https://commons.wikimedia.org/wiki/File:Kyiv-Mohyla_Academy_old_academic_building_2020.jpg) | Anntinomy | CC BY-SA 4.0 |
| Бібліотека | [Harvard Library of Early Ukrainian Literature in NaUKMA library.jpg](https://commons.wikimedia.org/wiki/File:Harvard_Library_of_Early_Ukrainian_Literature_in_NaUKMA_library.jpg) | Anntinomy | CC BY-SA 4.0 |
| Їдальня | [Комплекс споруд Києво-Могилянської академії 01.jpg](https://commons.wikimedia.org/wiki/File:Комплекс_споруд_Києво-Могилянської_академії_01.jpg) | Сарапулов | CC BY-SA 4.0 |
| Двір | [Holy spirit church sundial kyiv 2022.jpg](https://commons.wikimedia.org/wiki/File:Holy_spirit_church_sundial_kyiv_2022.jpg) | Anntinomy | CC BY-SA 4.0 |
| Контрактова | [Kontractova square, Kyiv, Ukraine.jpg](https://commons.wikimedia.org/wiki/File:Kontractova_square,_Kyiv,_Ukraine.jpg) | Maksym Kozlenko | CC BY-SA 4.0 |
| Харьок | [Харківське шосе, 17а.jpg](https://commons.wikimedia.org/wiki/File:Харківське_шосе,_17а.jpg) | Artemco | CC BY-SA 4.0 |
| Супермаркет | [Супермаркет «Сильпо» в ТРЦ Rivermall в Киеве.jpg](https://commons.wikimedia.org/wiki/File:Супермаркет_«Сильпо»_в_ТРЦ_Rivermall_в_Киеве.jpg) | AnatolyPm | CC BY-SA 4.0 |
| Пункт незламності | [Пункт Незламності.jpg](https://commons.wikimedia.org/wiki/File:Пункт_Незламності.jpg) | Bertran d Born | CC0 |
| Метро | [Kontraktova Ploscha Metro Station Kiev 01.jpg](https://commons.wikimedia.org/wiki/File:Kontraktova_Ploscha_Metro_Station_Kiev_01.jpg) | AMY | CC BY-SA 3.0 |

Фото для гуртожитку, їдальні й супермаркету ілюстративні: на них не саме ці місця, а поруч або схожі.
