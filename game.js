/* Могилянка: семестр виживання — текстовий квест.
   Чистий JS без залежностей. Хоститься як статичний сайт (GitHub Pages). */
(() => {
'use strict';

// ───────────────────────── утиліти ─────────────────────────
const SAVE_KEY = 'mohylanka-quest-v4';
const $ = (s) => document.querySelector(s);
const rnd = (a, b) => a + Math.random() * (b - a);
const ri = (a, b) => Math.floor(rnd(a, b + 1));
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const clamp = (v, a = 0, b = 100) => Math.max(a, Math.min(b, v));
const chance = (p) => Math.random() < p;
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const hhmm = (t) => {
  t = ((Math.round(t) % 1440) + 1440) % 1440;
  return String(Math.floor(t / 60)).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0');
};
const dur = (m) => (m >= 60 ? (m % 60 ? `${Math.floor(m / 60)} год ${m % 60} хв` : `${m / 60} год`) : `${m} хв`);
const DOW = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Нд'];
const DOW_FULL = ['понеділок', 'вівторок', 'середа', 'четвер', "п'ятниця", 'субота', 'неділя'];
const dow = (d) => (((d - 1) % 7) + 7) % 7;
// рід гравця: g('вступив', 'вступила')
const g = (m, f) => (S && S.sex === 'f' ? f : m);

// ───────────────────────── дані ─────────────────────────
const GENERAL = {
  id: 'acwrite', bld: 'k3', name: 'Академічне письмо', short: 'Акад. письмо', teacher: 'доцентка Литвин',
  task: 'есе на 2000 слів', diff: 0.95,
  topics: ['різницю між цитатою і плагіатом', 'чому «в рамках» — не аргумент', 'структуру есею: вступ, теза, біль, висновок', 'як шукати джерела, а не перший лінк у пошуковику'],
};

const FACULTIES = {
  fi: {
    dean: 'k1', short: 'ФІ', name: 'Факультет інформатики',
    blurb: 'Ти вже знаєш, що таке граф. Ще не знаєш, що таке сон.',
    bonusText: '+15 знань з профільного, +10 нервів',
    bonus: { majorKnow: 15, stress: 10 },
    major: { id: 'discrete', bld: 'k1', name: 'Дискретна математика', short: 'Дискретка', teacher: 'доцент Кривенко', task: 'домашка з теорії графів', diff: 1.2,
      topics: ['графи, дерева і чому твоє життя — не ейлерів цикл', 'булеві функції', 'комбінаторику: скількома способами можна запізнитися на пару', 'відношення еквівалентності'] },
    major2: { id: 'prog', bld: 'k1', name: 'Основи програмування', short: 'Програмування', teacher: 'викладач Бойко', task: 'консольна гра на Python', diff: 1.1,
      topics: ['цикли й умови', 'рекурсію (щоб зрозуміти рекурсію, треба зрозуміти рекурсію)', 'як не писати весь код в одному файлі', 'налагодження о третій ночі'] },
  },
  fen: {
    dean: 'k6', short: 'ФЕН', name: 'Факультет економічних наук',
    blurb: 'Альтернативну вартість цієї пари вже пораховано.',
    bonusText: '+800 грн стартового капіталу',
    bonus: { money: 800 },
    major: { id: 'micro', bld: 'k6', name: 'Мікроекономіка', short: 'Мікроекономіка', teacher: 'професорка Дяченко', task: 'кейс про ринок шаурми на Подолі', diff: 1.05,
      topics: ['попит і пропозицію на каву по 70', 'альтернативну вартість сну', 'еластичність маминого бюджету', 'ринкову рівновагу в черзі до їдальні'] },
    major2: { id: 'calc', bld: 'k6', name: 'Вища математика', short: 'Вишмат', teacher: 'доцентка Ковальчук', task: 'розрахункова робота з похідних', diff: 1.2,
      topics: ['границі', 'похідні й чому вони потрібні економістам', 'оптимізацію прибутку кав’ярні', 'інтеграли без паніки'] },
  },
  fgn: {
    dean: 'k1', short: 'ФГН', name: 'Факультет гуманітарних наук',
    blurb: 'Маєш три томи Сковороди і жодної ідеї, де будеш жити після випуску.',
    bonusText: '+10 репутації, −5 нервів',
    bonus: { rep: 10, stress: -5 },
    major: { id: 'littheory', bld: 'k3', name: 'Вступ до літературознавства', short: 'Літзнавство', teacher: 'доцент Савчук', task: 'аналіз вірша Сковороди', diff: 1.0,
      topics: ['мотив саду в бароко', 'ліричного героя і чому він знову страждає', 'інтертекстуальність у мемах', 'різницю між автором і оповідачем'] },
    major2: { id: 'oldlit', bld: 'k1', name: 'Давня українська література', short: 'Давня літ.', teacher: 'професорка Вдовиченко', task: 'есе про «Повість минулих літ»', diff: 1.05,
      topics: ['літописи', 'полемічну літературу', 'Києво-Могилянську колегію як літературний центр', 'бароко і Сковороду'] },
  },
  fsnst: {
    dean: 'k4', short: 'ФСНСТ', name: 'Факультет соціальних наук і соціальних технологій',
    blurb: 'Опитування в чаті курсу вже запущено. Відповіли троє.',
    bonusText: '+15 репутації',
    bonus: { rep: 15 },
    major: { id: 'socio', bld: 'k4', name: 'Вступ до соціології', short: 'Соціологія', teacher: 'доцентка Мельник', task: 'міні-дослідження «Чому в чаті всі мовчать»', diff: 1.0,
      topics: ['соціальні ролі на прикладі старости групи', 'репрезентативну вибірку (опитування в сторіз — не вона)', 'Дюркгейма й аномію в гуртожитку', 'якісні методи: інтерв’ю з сусідом'] },
    major2: { id: 'polit', bld: 'k4', name: 'Вступ до політології', short: 'Політологія', teacher: 'доцент Лисенко', task: 'аналітична записка про місцеве самоврядування', diff: 1.0,
      topics: ['політичні режими', 'громадянське суспільство', 'вибори та партії', 'політичну культуру'] },
  },
  fpvn: {
    dean: 'k4', short: 'ФПвН', name: 'Факультет правничих наук',
    blurb: 'Уже знаєш, що незнання закону не звільняє від відповідальності. А від пар?',
    bonusText: '+10 знань з профільного, +300 грн',
    bonus: { majorKnow: 10, money: 300 },
    major: { id: 'tdp', bld: 'k4', name: 'Теорія держави і права', short: 'ТДП', teacher: 'професор Гончар', task: 'реферат про верховенство права', diff: 1.1,
      topics: ['ознаки держави', 'джерела права', 'верховенство права vs «так склалося»', 'правосвідомість першокурсника'] },
    major2: { id: 'roman', bld: 'k9', name: 'Римське право', short: 'Римське право', teacher: 'професор Мазур', task: 'розв’язання казусів', diff: 1.1,
      topics: ['речове право', 'зобов’язання', 'спадкування по-римськи', 'чому юристи досі цитують латинською'] },
  },
  fprn: {
    dean: 'k2', short: 'ФПрН', name: 'Факультет природничих наук',
    blurb: 'Знаєш формулу кофеїну напам’ять. І це не випадково.',
    bonusText: '+10 знань з профільного, кава діє сильніше',
    bonus: { majorKnow: 10, chem: true },
    major: { id: 'chem', bld: 'k2', name: 'Загальна хімія', short: 'Хімія', teacher: 'доцентка Руденко', task: 'звіт з лабораторної', diff: 1.15,
      topics: ['будову атома', 'хімічні зв’язки (міцніші за твої зв’язки з одногрупниками)', 'окисно-відновні реакції', 'кофеїн як органічну сполуку і стиль життя'] },
    major2: { id: 'cellbio', bld: 'k2', name: 'Біологія клітини', short: 'Біологія клітини', teacher: 'доцент Гаврилюк', task: 'звіт з мікроскопії', diff: 1.1,
      topics: ['мембрани', 'мітохондрії — енергетичні станції клітини', 'поділ клітини', 'мікроскоп і терпіння'] },
  },
};

const ENGLISH = {
  id: 'eng', bld: 'k7', name: 'Англійська мова', short: 'Англійська', teacher: 'викладачка Мартинюк', task: 'презентація англійською', diff: 0.95,
  topics: ['academic vocabulary', 'як не казати «I am agree»', 'small talk без паніки', 'present perfect, якого не буває в українській'],
};

const ELECTIVES = [
  { id: 'latin', bld: 'k3', name: 'Латинська мова', short: 'Латина', teacher: 'викладач Гладун', task: 'переклад з Цицерона', diff: 1.15, pop: 1,
    topics: ['відмінювання, якого боялися навіть римляни', 'крилаті вислови для інстаграму', 'чому «alma mater» — це про тебе'] },
  { id: 'cinema', bld: 'k9', name: 'Історія українського кіно', short: 'Укр. кіно', teacher: 'доцент Остапчук', task: 'рецензія на фільм', diff: 0.85, pop: 5,
    topics: ['поетичне кіно', 'чому всі плачуть на «Тінях забутих предків»', 'монтаж як спосіб мислення'] },
  { id: 'logic', bld: 'k1', name: 'Логіка', short: 'Логіка', teacher: 'професор Бондар', task: 'задачі на силогізми', diff: 1.0, pop: 3,
    topics: ['силогізми', 'логічні хиби в коментарях', 'закон виключеного третього'] },
  { id: 'python', bld: 'k1', name: 'Python для всіх', short: 'Python', teacher: 'викладач Марко Ткач', task: 'бот для чату курсу', diff: 1.05, pop: 4,
    topics: ['змінні й цикли', 'чому відступи важливі (як і в житті)', 'функції та рекурсію'] },
  { id: 'psy', bld: 'k8', name: 'Психологія повсякдення', short: 'Психологія', teacher: 'доцентка Яворська', task: 'щоденник спостережень', diff: 0.9, pop: 5,
    topics: ['прокрастинацію як захисний механізм', 'синдром самозванця у першокурсників', 'стрес і копінг'] },
];

// Курси: 0 — Академічне письмо, 1 і 2 — профільні, 3 — англійська, 4 — вибірковий.
// Розклад: день тижня (0=Пн) → пари. s — початок (хвилини від 00:00), c — індекс курсу.
// Час пар — як у НаУКМА: 8:30, 10:00, 11:40, 13:30, 15:00.
const SCHEDULE = {
  0: [{ s: 600, c: 0, k: 'lec' }, { s: 700, c: 1, k: 'lec' }, { s: 810, c: 3, k: 'sem' }],
  1: [{ s: 600, c: 2, k: 'lec' }, { s: 810, c: 4, k: 'lec' }],
  2: [{ s: 600, c: 0, k: 'sem' }, { s: 700, c: 1, k: 'sem' }],
  3: [{ s: 700, c: 2, k: 'sem' }, { s: 900, c: 3, k: 'sem' }],
  4: [{ s: 600, c: 4, k: 'sem' }],
  5: [], 6: [],
};
const PAIR_LEN = 80;

// ── Календар весняного семестру НаУКМА 2026–2027 ──
// День 1 = понеділок, 18 січня 2027. 15 тижнів, з них 8–14 березня — тиждень самостійної роботи.
// Заліково-екзаменаційна сесія — 3–15 травня.
const START_MS = Date.UTC(2027, 0, 18);
const MONTHS_GEN = ['січня', 'лютого', 'березня', 'квітня', 'травня', 'червня', 'липня', 'серпня', 'вересня', 'жовтня', 'листопада', 'грудня'];
const dateOf = (d) => new Date(START_MS + (d - 1) * 86400000);
const dateStr = (d) => { const x = dateOf(d); return `${x.getUTCDate()} ${MONTHS_GEN[x.getUTCMonth()]}`; };
const monthOf = (d) => dateOf(d).getUTCMonth();
const domOf = (d) => dateOf(d).getUTCDate();
const weekOf = (d) => Math.max(1, Math.floor((d - 1) / 7) + 1);
const SELF_STUDY = [50, 56];      // 8–14 березня
const TEACHING_LAST = 103;        // п’ятниця, 30 квітня
const SESSION_START = 106;        // понеділок, 3 травня
const MIDTERM_WEEK = 7;           // 1–5 березня — контрольні
const EXAM_DAYS = { 107: 1, 109: 0, 113: 3, 115: 2, 117: 4 }; // 4, 6, 10, 12, 14 травня
const LAST_DAY = 117;
const DUE = [40, 82, 96, 68, 103]; // 26.02, 9.04, 23.04, 26.03, 30.04
const FREE_RIDE_LAST = 88;        // безкоштовний проїзд діє до 15 квітня включно
const FARE = 30;                  // разова поїздка з 15.07.2026
const SAZ_DAYS = [57, 68];        // запис на вибіркові 2027–2028: 15–26 березня
const MONEY_DAYS = [15, 43, 74, 104]; // 1 лютого, 1 березня, 1 квітня, 1 травня
const CONCERT_DAY = 26;           // п’ятниця, 12 лютого
const SK_DAY = 88;                // вибори до СК
const isSelfStudy = (d) => d >= SELF_STUDY[0] && d <= SELF_STUDY[1];
const isTeachingDay = (d) => d >= 1 && d <= TEACHING_LAST && !isSelfStudy(d) && dow(d) < 5;
const SPECIAL = {
  1: 'Перший день весняного семестру.',
  [CONCERT_DAY]: 'Сьогодні о 18:00 — благодійний концерт у великій залі Культурно-мистецького центру (вхід через двір Академії).',
  43: 'Тиждень контрольних! На першому семінарі з кожного курсу — контрольна.',
  [SELF_STUDY[0]]: 'Тиждень самостійної роботи: пар немає. Пропущені контрольні можна перескласти — у корпусі, де йде курс.',
  [SAZ_DAYS[0]]: 'Відкрився запис на вибіркові на наступний навчальний рік (до 26 березня).',
  [SK_DAY]: 'Вибори до Студентського колегіуму (16:00–19:00, двір).',
  [FREE_RIDE_LAST + 1]: 'Безкоштовний проїзд закінчився: метро знову платне.',
  [SESSION_START]: 'Почалася заліково-екзаменаційна сесія!',
};

const LOC = {
  dorm: {
    name: 'Гуртожиток «Харьок»', zone: 'left', open: [0, 1440],
    desc: [
      'Блок на п’ятому поверсі Харька. Пахне гречкою, пралкою і чиїмось дедлайном.',
      'Сусід Тарас читає конспект догори дриґом і стверджує, що так краще запам’ятовується.',
      'За вікном Харківське шосе. На кухні хтось уже третю годину «просто варить макарони».',
    ],
  },
  shop: {
    name: 'Супермаркет біля Харька', zone: 'left', open: [480, 1320],
    desc: [
      'Студенти з кошиками стратегічно аналізують знижки на локшину.',
      'Біля кас — ціла стіна енергетиків. Вона дивиться на тебе. Ти дивишся на неї.',
    ],
  },
  // Навчальні корпуси НаУКМА на Подолі. Хто де вчиться — за розподілом аудиторій університету (2026):
  // ФІ — корпус 1; ФГН — 3 і 1; ФПрН — 2 (лабораторії); ФЕН — 6; ФСНСТ — 4; ФПвН — 4 і 9;
  // англійська — 7; психологія (ФОЗ) — 8. Староакадемічний корпус для пар бакалаврів майже не використовують.
  k1: { building: true, num: 1, name: 'Корпус 1 (Новий академічний)', zone: 'podil', open: [480, 1200],
    desc: ['Новий академічний корпус з мозаїкою на фронтоні. Тут факультети інформатики й гуманітарних наук: у коридорі одночасно сперечаються про алгоритми і бароко.',
      'Біля розкладу юрба першокурсників намагається зрозуміти, що таке «кредити ЄКТС».'] },
  k2: { building: true, num: 2, name: 'Корпус 2 (Іллінська)', zone: 'podil', open: [480, 1200],
    desc: ['Корпус природничого факультету: лабораторії, мікроскопи, запах реактивів і білих халатів.',
      'У коридорі хтось обережно несе чашку Петрі так, ніби це святиня.'] },
  k3: { building: true, num: 3, name: 'Корпус 3 («Круглий»)', zone: 'podil', open: [480, 1200],
    desc: ['«Круглий» корпус із колонами на Контрактову площу. Тут більшість пар гуманітаріїв — і найкрасивіші сходи Академії.',
      'У коридорі хтось голосно шукає аудиторію, якої, здається, не існує.'] },
  k4: { building: true, num: 4, name: 'Корпус 4 (Іллінська, 9)', zone: 'podil', open: [480, 1200],
    desc: ['Корпус правників і соціологів. Тут же бізнес-школа, відділ роботи зі студентами й Американська бібліотека Китастого.',
      'Правники в піджаках сперечаються про казус, соціологи роздають анкети. Ти мовчки йдеш на пару.'] },
  k6: { building: true, num: 6, name: 'Корпус 6 (Волоська, 10)', zone: 'podil', open: [480, 1200],
    desc: ['Корпус економістів: у коридорі обговорюють інфляцію, курс гривні й чому кава знову подорожчала.',
      'На дошці оголошень — стажування в банках, кейс-чемпіонати й загублена рукавичка.'] },
  k7: { building: true, num: 7, name: 'Корпус 7 (Волоська, 12/4)', zone: 'podil', open: [480, 1200],
    desc: ['Корпус мовників: тут англійська і ресурсний центр, де всі плакати — англійською.',
      'Хтось у коридорі репетирує презентацію: «So, ehm… as you can see on this slide…»'] },
  k8: { building: true, num: 8, name: 'Корпус 8', zone: 'podil', open: [480, 1200],
    desc: ['Корпус трохи осторонь від інших: психологи, громадське здоров’я і спокійна тиша.'] },
  k9: { building: true, num: 9, name: 'Корпус 9', zone: 'podil', open: [480, 1200],
    desc: ['Старовинний корпус XVIII століття з товстими стінами: кінозал, підготовчі курси й аудиторії, де взимку завжди прохолодно.'] },
  library: {
    name: 'Бібліотека НаУКМА', zone: 'podil', open: [540, 1260],
    desc: [
      'Тиша, шелест сторінок, гул генератора й чиєсь приглушене «дедлайн о 23:59».',
      'Світло є, тепло є, старлінк є. Половина Харька, здається, переїхала сюди жити.',
      'На пуфі хтось спить, обійнявши том Сковороди. Ніхто не будить — це святе.',
      'Вайфай ловить, розетки є, світло є. Рай для спудея.',
    ],
  },
  canteen: {
    name: 'Їдальня', zone: 'podil', open: [540, 1020],
    desc: [
      'Черга рухається повільніше, ніж Moodle під час сесії.',
      'Пахне котлетами й надією. На столах — сліди тисячі розмов про дедлайни.',
    ],
  },
  yard: {
    name: 'Двір Академії', zone: 'podil', open: [420, 1320],
    desc: [
      'Сонячний годинник біля церкви Святого Духа натякає, що тобі вже давно треба бути деінде.',
      'Староакадемічний корпус, де колись училися гетьмани, стоїть на реставрації. Пари бакалаврів тут майже не бувають — тільки екскурсії й фото для інстаграму.',
      'Під деревами першокурсники обговорюють, хто що взяв на САЗі.',
      'Студорганізації роздають листівки зі швидкістю промоутерів на Хрещатику.',
    ],
  },
  punkt: {
    name: 'Пункт незламності біля Харька', zone: 'left', open: [0, 1440],
    desc: [
      'Намет ДСНС, гудіння генератора, термоси з чаєм, розетки-трійники. Тут заряджає телефон пів мікрорайону.',
      'Бабуся з котом у переносці, двоє айтівців із ноутбуками і ти. Чай гарячий, вайфай — через старлінк.',
    ],
  },
  kontrakt: {
    name: 'Контрактова площа', zone: 'podil', open: [0, 1440],
    desc: [
      'Самсон у фонтані, кав’ярні гудуть генераторами, а Сковорода на пам’ятнику дивиться трохи осудливо.',
      'Поділ живе: вуличний музикант грає щось інді, туристи фотографують Гостинний двір.',
      'Трамвай дзеленчить, голуби шантажують перехожих за крихти круасана.',
    ],
  },
};
// Фото локацій: Wikimedia Commons, вільні ліцензії. Вантажаться напряму з Commons.
// Погода за місяцем (0 — січень … 4 — травень)
const WEATHER = {
  out: ['Мороз щипає за щоки, під ногами сніг і реагенти.', 'Лютий: сірий сніг, ожеледиця і небо кольору бетону.', 'Сніг тане, Поділ у калюжах, але вже пахне весною.', 'Квітнуть абрикоси, люди п’ють каву просто на сходах.', 'Цвітуть каштани — отже, сесія.'],
  dorm: ['Батареї ледь теплі, тож увесь блок ходить у вовняних шкарпетках від бабусі.', 'Батареї ледь теплі, вікно в інеї.', 'Батареї ще гріють, хоча за вікном уже капає.', 'Вікно відчинене, з двору чути, як хтось грає у волейбол.', 'Тепло, комарі й конспекти.'],
};
function weatherLine(loc) {
  const m = Math.min(4, monthOf(Math.max(1, S.day)));
  if (loc === 'dorm') return WEATHER.dorm[m];
  if (['yard', 'kontrakt'].includes(loc)) return WEATHER.out[m];
  return '';
}

const CC_BY_SA_4 = ['CC BY-SA 4.0', 'https://creativecommons.org/licenses/by-sa/4.0/'];
const PHOTOS = {
  k1: { f: '!mohyla N1 01.JPG', a: 'Thez', l: CC_BY_SA_4, cap: 'Корпус 1 — новий академічний' },
  k3: { f: 'Academy in Kiev.JPG', a: 'Роман Днепр', l: ['CC BY-SA 3.0', 'https://creativecommons.org/licenses/by-sa/3.0/'], cap: 'Корпус 3 — «круглий»' },
  old: { f: 'Kyiv-Mohyla Academy old academic building 2020.jpg', a: 'Anntinomy', l: CC_BY_SA_4, cap: 'Староакадемічний корпус' },
  library: { f: 'Kyiv-Mohyla Academy reading hall.jpg', a: 'Anntinomy', l: CC_BY_SA_4, cap: 'Читальна зала бібліотеки НаУКМА' },
  canteen: { f: 'Комплекс споруд Києво-Могилянської академії 01.jpg', a: 'Сарапулов', l: CC_BY_SA_4, cap: 'Корпуси Академії' },
  yard: { f: 'Holy spirit church sundial kyiv 2022.jpg', a: 'Anntinomy', l: CC_BY_SA_4, cap: 'Церква Святого Духа і сонячний годинник' },
  kontrakt: { f: 'Kontractova square, Kyiv, Ukraine.jpg', a: 'Maksym Kozlenko', l: CC_BY_SA_4, cap: 'Поділ і Контрактова площа' },
  dorm: { f: 'Харківське шосе, 17а.jpg', a: 'Artemco', l: CC_BY_SA_4, cap: 'Харківське шосе' },
  shop: { f: 'Супермаркет «Сильпо» в ТРЦ Rivermall в Киеве.jpg', a: 'AnatolyPm', l: CC_BY_SA_4, cap: 'Супермаркет на лівому березі' },
  punkt: { f: 'Пункт Незламності.jpg', a: 'Bertran d Born', l: ['CC0', 'https://creativecommons.org/publicdomain/zero/1.0/'], cap: 'Пункт незламності' },
  metro: { f: 'Kontraktova Ploscha Metro Station Kiev 01.jpg', a: 'AMY', l: ['CC BY-SA 3.0', 'https://creativecommons.org/licenses/by-sa/3.0/'], cap: 'Станція «Контрактова площа»' },
};
const photoSrc = (f, w = 1280) => 'https://commons.wikimedia.org/wiki/Special:FilePath/' + encodeURIComponent(f) + '?width=' + w;
const photoPage = (f) => 'https://commons.wikimedia.org/wiki/File:' + encodeURIComponent(f.replace(/ /g, '_'));
let shownPhoto = null;
function renderPhoto(key) {
  const el = $('#photo');
  if (!el || shownPhoto === key) return;
  shownPhoto = key;
  const ph = PHOTOS[key];
  if (!ph) { el.innerHTML = ''; el.hidden = true; return; }
  el.hidden = false;
  el.innerHTML = `<img src="${photoSrc(ph.f)}" alt="${esc(ph.cap)}" decoding="async" onerror="if (this.parentNode) this.parentNode.hidden = true">
    <figcaption><span class="cap">${esc(ph.cap)}</span><span class="credit">Фото: <a href="${photoPage(ph.f)}" target="_blank" rel="noopener">${esc(ph.a)}</a>, <a href="${ph.l[1]}" target="_blank" rel="noopener">${ph.l[0]}</a>, Wikimedia Commons</span></figcaption>`;
}
const METRO_EVENTS = ['metrosleep', 'metrostop', 'curfew'];

const LOC_ORDER = ['library', 'canteen', 'yard', 'kontrakt', 'dorm', 'shop', 'punkt'];
const isBuilding = (loc) => !!(LOC[loc] && LOC[loc].building);
const bldOf = (c) => (c && c.bld) || 'k3';
const bldShort = (b) => `К${LOC[b].num}`;
const bldIn = (b) => `у корпусі ${LOC[b].num}`;
// корпуси, які треба гравцеві: де його пари + деканат
function myBuildings() {
  const set = new Set(S.courses.map(bldOf));
  set.add(FACULTIES[S.fac].dean);
  return [...set].sort((a, b) => LOC[a].num - LOC[b].num);
}

const ACH = {
  saz: 'Переможець САЗу',
  nextyear: 'План на наступний рік',
  midterms: 'Пережив тиждень контрольних',
  coffee: 'Кофеїновий спудей',
  library: 'Привид бібліотеки',
  donor: 'Донатер',
  barista: 'Бариста з Подолу',
  popular: 'Душа компанії',
  nightowl: 'Нічна сова',
  honest: 'Академічна доброчесність',
  allpairs: 'Ні пари без мене',
  cat: 'Котячий друг',
  concert: 'Свій серед своїх',
  sk: 'Голос студентства',
  survivor: 'Семестр пройдено',
};

// ───────────────────────── стан ─────────────────────────
let S = null;

function newState(name, facKey) {
  const fac = FACULTIES[facKey];
  const st = {
    v: 3, name, fac: facKey, day: 0, t: 20 * 60, loc: 'dorm', desc: LOC.dorm.desc[0], mode: 'balance',
    energy: 65, hunger: 60, stress: 20, battery: 70, rep: 10, money: 2000, food: 6,
    items: {}, pb: -1, courses: [], flags: {}, ach: {}, daily: {}, attended: {},
    cnt: { coffee: 0, pairs: 0, library: 0, donated: 0, shifts: 0, cat: 0 },
    queue: [], log: [], alertAt: null, alertDone: true, blackout: null, over: false,
  };
  st.courses.push(mkCourse(GENERAL, DUE[0]));
  st.courses.push(mkCourse(fac.major, DUE[1]));
  st.courses.push(mkCourse(fac.major2, DUE[2]));
  st.courses.push(mkCourse(ENGLISH, DUE[3]));
  const b = fac.bonus;
  if (b.majorKnow) st.courses[1].know += b.majorKnow;
  if (b.stress) st.stress += b.stress;
  if (b.money) st.money += b.money;
  if (b.rep) st.rep += b.rep;
  if (b.chem) st.flags.chem = true;
  return st;
}
function mkCourse(d, due) {
  return { id: d.id, bld: d.bld || 'k3', name: d.name, short: d.short, teacher: d.teacher, task: d.task, topics: d.topics, diff: d.diff,
    know: 0, pts: 0, mid: null, midMissed: false, tp: 0, prog: 0, done: false, failed: false, due, exam: null, missed: false, nodopusk: false, shp: false };
}
// Бали за семестр (до 60): участь на парах (до 25) + контрольна (до 15) + письмове завдання (до 20).
const partPts = (c) => Math.min(25, c.pts);
const semPts = (c) => Math.round(partPts(c) + (c.mid || 0) + (c.tp || 0));

function save() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(S)); } catch (e) { /* ігноруємо */ } }
function load() { try { const r = localStorage.getItem(SAVE_KEY); return r ? JSON.parse(r) : null; } catch (e) { return null; } }
function wipe() { try { localStorage.removeItem(SAVE_KEY); } catch (e) { /* ігноруємо */ } }

// ───────────────────────── лог ─────────────────────────
function log(html, cls = '') {
  if (S.auto && !['bad-key', 'info', 'good-key', 'auto'].includes(cls)) return;
  S.log.push({ h: html, c: cls.replace('-key', '') });
  if (S.log.length > 120) S.log.splice(0, S.log.length - 120);
}
// зміна статів із красивим підсумком
const STAT_NAMES = { energy: 'енергія', hunger: 'ситість', stress: 'нерви', battery: 'заряд', rep: 'репутація', money: 'грн' };
function fx(ch) {
  const parts = [];
  for (const k of Object.keys(ch)) {
    const v = Math.round(ch[k]);
    if (!v) continue;
    S[k] += v;
    parts.push(`${STAT_NAMES[k]} ${v > 0 ? '+' : ''}${v}`);
  }
  clampAll();
  return parts.length ? ` <span class="delta">(${parts.join(', ')})</span>` : '';
}
function clampAll() {
  for (const k of ['energy', 'hunger', 'stress', 'battery', 'rep']) S[k] = clamp(S[k]);
  if (S.money < 0) S.money = 0;
  S.courses.forEach((c) => { c.know = clamp(c.know); c.prog = clamp(c.prog); });
}

// ───────────────────────── час ─────────────────────────
function zone() { return LOC[S.loc].zone; }
function lightOn(loc = S.loc) {
  if (LOC[loc].zone === 'podil') return true;
  if (loc === 'punkt') return true; // генератор
  return !offWindow();
}
// поточне вікно відключення (або null)
function offWindow(t = S.t) {
  return (S.blackout || []).find(([a, b]) => t >= a && t < b) || null;
}
function nextOffWindow(t = S.t) {
  return (S.blackout || []).filter(([a, b]) => b > t).sort((x, y) => x[0] - y[0])[0] || null;
}
function isOpen(loc, t = S.t) { const [a, b] = LOC[loc].open; return t >= a && t < b; }
function eff() {
  let e = 1;
  if (S.energy < 15) e *= 0.4; else if (S.energy < 30) e *= 0.7;
  if (S.stress > 80) e *= 0.6; else if (S.stress > 60) e *= 0.85;
  if (S.hunger < 15) e *= 0.8;
  return e * rnd(0.85, 1.15);
}
function learn(c, base) {
  // спадна віддача: що більше знаєш, то важче рости
  const g = (base * eff() * Math.max(0.2, 1.15 - c.know / 100)) / c.diff;
  const before = c.know;
  c.know = clamp(c.know + g);
  return Math.round(c.know - before);
}

function advance(min, o = {}) {
  let left = Math.round(min);
  while (left > 0) {
    const st = Math.min(10, left);
    left -= st;
    const h = st / 60;
    S.t += st;
    if (o.sleep) {
      S.energy += 12 * h; S.hunger -= 2 * h; S.stress -= 2.5 * h; S.battery -= 0.8 * h;
    } else {
      S.energy -= (S.hunger <= 0 ? 9 : 5) * h; S.hunger -= 4.5 * h; S.battery -= 2.2 * h;
      if (S.hunger <= 0) S.stress += 3 * h;
      if (S.battery <= 0) S.stress += 1.5 * h;
    }
    clampAll();
    if (!S.alertDone && S.alertAt !== null && S.t >= S.alertAt) {
      S.alertDone = true;
      if (o.night) S.flags.nightAlert = true;
      else if (!o.noAlert && !S.over) {
        const d = ri(4, 11) * 10;
        // у день іспиту тривога зсуває початок іспиту
        const ci = EXAM_DAYS[S.day];
        if (ci !== undefined && S.courses[ci] && S.courses[ci].exam === null && S.t >= 420 && S.t < examEnd()) S.daily.examShift = (S.daily.examShift || 0) + d;
        pushEvent('alert', { dur: d, metro: !!S.flags.inMetro });
      }
    }
    if (S.t >= 1440) newDay();
  }
}

function setupDay() {
  S.alertAt = chance(0.6) ? ri(0, 143) * 10 : null;
  S.alertDone = S.alertAt === null;
  // Відключення на лівому березі. Січень–лютий: 8–14 год на добу кількома блоками (як узимку 2026–2027).
  // Далі — припущення гри: навесні енергосистемі легше, відключень менше.
  const m = monthOf(Math.max(1, S.day));
  const w = [];
  if (m <= 1) {
    let a = ri(0, 8) * 60;
    const n = chance(0.35) ? 3 : 2;
    for (let i = 0; i < n && a < 1380; i++) {
      const len = (n === 3 ? ri(3, 4) : ri(4, 6)) * 60 + (chance(0.5) ? 30 : 0);
      w.push([a, Math.min(1440, a + len)]);
      a += len + ri(3, 5) * 60;
    }
  } else {
    const p = m === 2 ? 0.7 : m === 3 ? 0.4 : 0.2;
    if (chance(p)) {
      let a = ri(6, 12) * 60;
      const n = m === 2 && chance(0.5) ? 2 : 1;
      for (let i = 0; i < n; i++) {
        const len = (m === 2 ? ri(3, 4) : ri(2, 3)) * 60;
        w.push([a, Math.min(1440, a + len)]);
        a += len + ri(4, 6) * 60;
      }
    }
  }
  S.blackout = w;
  S.daily = {};
}

function newDay() {
  const d = S.day;
  S.courses.forEach((c) => {
    if (c.due === d && !c.done && !c.failed) {
      c.failed = true; S.stress = clamp(S.stress + 15);
      log(`Опівночі згорів дедлайн: «${esc(c.task)}» (${esc(c.short)}). Moodle безжальний.`, 'bad-key');
    }
  });
  // пропущені контрольні
  if (weekOf(d) === MIDTERM_WEEK && dow(d) === 6) {
    S.courses.forEach((c) => { if (c.mid === null) { c.mid = 0; c.midMissed = true; log(`Контрольну з «${esc(c.short)}» ти пропустив${g('', 'ла')}. Перескласти можна в тиждень самостійної роботи.`, 'bad-key'); } });
  }
  S.t -= 1440; S.day += 1;
  S.rep = clamp(S.rep - 1); // про тих, кого не видно, забувають
  S.courses.forEach((c) => { c.know = Math.max(0, c.know - c.know * 0.006); }); // крива забування
  if (MONEY_DAYS.includes(S.day)) {
    S.money += 3500 - 900;
    log(`${dateStr(S.day)}: батьки переказали 3500 грн, з них 900 пішло на оплату гуртожитку.`, 'info');
  }
  if (S.day === FREE_RIDE_LAST + 1) log(`З 16 квітня проїзд знову платний: ${FARE} грн за поїздку в метро.`, 'info');
  for (const [ed, ci] of Object.entries(EXAM_DAYS)) {
    const c = S.courses[ci];
    if (+ed < S.day && c && c.exam === null) { c.exam = 0; c.missed = true; log(`Ти ${g('проґавив', 'проґавила')} іспит з «${esc(c.name)}».`, 'bad-key'); }
  }
  setupDay();
}

function brief() {
  const d = S.day;
  log(`${DOW_FULL[dow(d)][0].toUpperCase() + DOW_FULL[dow(d)].slice(1)}, ${dateStr(d)}${d >= SESSION_START ? ' · СЕСІЯ' : isSelfStudy(d) ? ' · тиждень самостійної роботи' : d <= TEACHING_LAST ? ` · тиждень ${weekOf(d)} з 15` : ''}`, 'day');
  if (SPECIAL[d]) log(SPECIAL[d], 'info');
  if (EXAM_DAYS[d + 1] !== undefined) log(`Завтра іспит: <b>${esc(S.courses[EXAM_DAYS[d + 1]].name)}</b>.`, 'info');
  if (S.flags.nightAlert) {
    S.flags.nightAlert = false;
    log(`Уночі була тривога. Ви з Тарасом і пледом сиділи в коридорі за правилом двох стін, поки не дали відбій.${fx({ energy: -15, stress: 5 })}`, S.auto ? 'sys' : 'info');
  }
  const ex = EXAM_DAYS[d];
  if (ex !== undefined) log(`Сьогодні іспит: <b>${esc(S.courses[ex].name)}</b>, о 10:00 ${bldIn(bldOf(S.courses[ex]))}. Не проспи!`, 'bad');
  if (isTeachingDay(d)) {
    const slots = todaySlots().filter((s) => S.courses[s.c]);
    log('Пари сьогодні: ' + slots.map((s) => `${hhmm(s.s)} ${esc(S.courses[s.c].short)} (${s.k === 'lec' ? 'лекція' : 'семінар'}, ${bldShort(bldOf(S.courses[s.c]))})`).join(', ') + '.', 'sys');
  } else if (d <= TEACHING_LAST && dow(d) >= 5) log('Вихідний. Пар немає, але дедлайни про це не знають.', 'sys');
  S.courses.forEach((c) => {
    if (!c.done && !c.failed && c.due >= d && c.due - d <= 3) {
      log(`Дедлайн: «${esc(c.task)}» (${esc(c.short)}) — ${c.due === d ? 'СЬОГОДНІ до 23:59' : c.due - d === 1 ? 'завтра' : `${dateStr(c.due)}`}. Готово ${Math.round(c.prog)}%.`, 'bad');
    }
  });
  if (S.blackout && S.blackout.length) log(`Графік відключень для Харька: ${S.blackout.map(([a, b]) => `${hhmm(a)}–${b >= 1440 ? '24:00' : hhmm(b)}`).join(', ')}. Без світла — ${Math.round(S.blackout.reduce((x, [a, b]) => x + b - a, 0) / 60)} год.`, 'sys');
}

// ───────────────────────── події ─────────────────────────
function pushEvent(id, p = {}, front = false) {
  p._v = p._v ?? Math.random();
  const e = { id, p };
  if (front) S.queue.unshift(e); else S.queue.push(e);
}
const queued = (id) => S.queue.some((e) => e.id === id);
const pv = (p, arr) => arr[Math.floor(p._v * arr.length) % arr.length];
const C = (i) => S.courses[i];

function sleepUntil(target) {
  // target — хвилини доби, коли прокинутися
  let m = target - S.t;
  if (m <= 0) m += 1440;
  advance(m, { sleep: true, night: true });
}

function tryAch(k) { if (!S.ach[k]) { S.ach[k] = true; log(`Досягнення: «${ACH[k]}»`, 'good'); } }

const EV = {};

EV.intro = {
  title: 'Неділя, 17 січня. Харьок. 20:00',
  text: () => `Зимові канікули позаду. Ти затягуєш на п’ятий поверх Харька сумку з маминими закрутками: ліфт стоїть, бо за графіком світла немає. Від метро сюди ти доїхав${g('', 'ла')} безкоштовно — турнікети досі вимкнені, і це найприємніша новина зими.<br><br>
    У блоці при ліхтарику сидить сусід Тарас — третьокурсник-біолог із чайником, що бачив три покоління спудеїв:<br>
    — О, з поверненням! Бачив${g('', 'ла')} розклад? Твій вибірковий накладається на англійську, тож доведеться переписатися. Корекція в САЗі відкривається опівночі. І падає теж опівночі. Проґавиш — сидітимеш на тому, що лишилося.<br>— І настройся: попереду п’ятнадцять тижнів, до 2 травня. Потім сесія.`,
  choices: () => [
    { label: 'Чекати опівночі з F5 напоготові', hint: 'енергія −, але є вибір', act: () => {
      log('Ти заварюєш чай, відкриваєш САЗ і чекаєш. 23:58. 23:59. Серце б’ється, як на НМТ.', 'sys');
      advance(240);
      const popular = ELECTIVES.filter((e) => e.pop >= 4);
      pushEvent('saz', { full: pick(popular).id }, true);
    } },
    { label: 'Ну його. Спати, запишусь зранку', hint: 'виспишся, але курс — що лишиться', act: () => {
      log('Ти лягаєш спати під бурмотіння Тараса «я попереджав».', 'sys');
      sleepUntil(450);
      const left = ELECTIVES.filter((e) => e.pop <= 3);
      const e = pick(left);
      S.courses.push(mkCourse(e, DUE[4]));
      log(`Зранку в САЗі лишилося одне вільне місце — <b>${esc(e.name)}</b>. Ну, принаймні не довелося вибирати.`, 'info');
      log('Тепер у тебе п’ять курсів. Розклад дня й найближчі дедлайни — на панелі статусу. Звичайні дні можна «прожити» автопілотом. Вперед, спудею!', 'sys');
      brief();
    } },
  ],
};

EV.saz = {
  title: 'САЗ. Понеділок, 00:00',
  text: (p) => `Сторінка вантажиться… вантажиться… <i>502 Bad Gateway</i>. F5. F5! Нарешті! Лічильники місць тануть на очах. На «${esc(ELECTIVES.find((e) => e.id === p.full).name)}» уже нуль. Обирай швидко:`,
  choices: (p) => ELECTIVES.map((e) => ({
    label: e.name, disabled: e.id === p.full,
    hint: e.id === p.full ? 'місць: 0' : `${e.teacher} · складність ${e.diff > 1.05 ? 'висока' : e.diff < 0.95 ? 'низька' : 'середня'}`,
    act: () => {
      S.courses.push(mkCourse(e, DUE[4]));
      tryAch('saz');
      log(`Записано: <b>${esc(e.name)}</b>! Тарас аплодує з-під ковдри. Тепер би поспати.${fx({ energy: -5, stress: -5 })}`, 'good');
    },
  })),
};

const NEXT_YEAR = [
  { n: 'Майнор «Цифрові медіа»', pop: 5 }, { n: 'Майнор «Публічна політика»', pop: 4 }, { n: 'Курс «Українська мова для академічних цілей»', pop: 2 },
  { n: 'Курс «Історія Києво-Могилянської академії»', pop: 3 }, { n: 'Курс «Data Science для гуманітаріїв»', pop: 5 }, { n: 'Курс «Етика війни»', pop: 4 },
];
EV.saznext = {
  title: 'САЗ: вибіркові на 2027–2028',
  text: () => `Запис на вибіркові на наступний навчальний рік. ${S.day <= SAZ_DAYS[0] + 2 ? 'Ти серед перших — місця ще є всюди.' : 'Ти не поспішав' + g('', 'ла') + ', тож популярні курси вже заповнені.'}`,
  choices: () => NEXT_YEAR.map((x) => {
    const full = S.day > SAZ_DAYS[0] + 2 && x.pop >= 4;
    return { label: x.n, disabled: full, hint: full ? 'місць: 0' : 'вільні місця є', act: () => {
      S.flags.nextYear = x.n; tryAch('nextyear');
      if (S.day <= SAZ_DAYS[0] + 2) tryAch('saz');
      log(`Записано на наступний рік: <b>${esc(x.n)}</b>.`, 'good-key');
    } };
  }).concat([{ label: 'Подумаю пізніше', act: () => log('Ти закриваєш САЗ. До 26 березня ще є час.', 'sys') }]),
};

EV.alert = {
  title: 'Повітряна тривога',
  text: (p) => examNote() + (p.metro
    ? `Тривога застала тебе в метро. Підземні станції працюють як укриття, тож ти виходиш на платформу й чекаєш відбою разом із сотнею людей, котиками в переносках і чиїмось самокатом.<br><span class="muted">Тривала приблизно ${dur(p.dur)}.</span>`
    : zone() === 'podil'
    ? `Застосунок верещить, у корпусах вмикається оповіщення. Усі спокійно спускаються в укриття — тут це вже рутина. Хтось несе каремат, хтось ноутбук, викладачка — термос.<br><span class="muted">Тривала приблизно ${dur(p.dur)}.</span>`
    : `Сирена над лівим берегом. Мешканці Харька спускаються в підвал: хтось у піжамі, хтось із каструлею борщу, бо «не пропадати ж».<br><span class="muted">Тривала приблизно ${dur(p.dur)}.</span>`),
  choices: (p) => [
    { label: 'Повторювати конспект', hint: '+знання', act: () => { const c = pick(S.courses); const g = learn(c, 2); advance(p.dur, { noAlert: true }); log(`В укритті ти повторюєш «${esc(c.short)}». Знання +${g}. Нарешті без відволікань — інтернету тут однаково нема.`); } },
    { label: 'Познайомитися з людьми', hint: '+репутація', act: () => { advance(p.dur, { noAlert: true }); log(`Ви з хлопцями з другого курсу граєте в «Мафію». Тебе вбили першим, зате тепер тебе всі знають.${fx({ rep: 4, stress: -4 })}`); } },
    { label: 'Подрімати на кареметі', hint: '+енергія', act: () => { advance(p.dur, { noAlert: true, sleep: true }); log('Ти засинаєш на кареметі під тихі розмови. Відбій тривоги будить тебе краще за будильник.', 'sys'); } },
    { label: 'Гортати новини', hint: 'нерви +', act: () => { advance(p.dur, { noAlert: true }); log(`Ти читаєш новини, поки зв’язок не зникає зовсім. Відбій. Видихаєш.${fx({ stress: 6, battery: -5 })}`); } },
  ],
};

EV.curfew = {
  title: 'Пора додому',
  text: () => (S.t >= 1430 || S.t < 300
    ? `Ти ${g('засидівся', 'засиділася')}! До комендантської години зовсім мало часу. Поділ порожній, ти біжиш до метро «Контрактова площа» так, як не ${g('бігав', 'бігала')} на жодну пару.`
    : 'Скоро опівніч. Комендантська о 01:00, метро от-от зачиниться. Поділ порожніє, кав’ярні гасять гірлянди від генераторів, останні спудеї біжать до «Контрактової площі». Тобі теж пора.'),
  choices: () => [
    { label: 'Мчати на метро до Харька', hint: S.day > FREE_RIDE_LAST ? `50 хв · ${FARE} грн` : '50 хв · безкоштовно', act: () => {
      const late = S.t >= 1430 || S.t < 300;
      if (S.day > FREE_RIDE_LAST) S.money = Math.max(0, S.money - FARE);
      advance(50); S.loc = 'dorm'; S.desc = pick(LOC.dorm.desc);
      log(`Встигаєш на одну з останніх електричок. У Харьку ти о ${hhmm(S.t)}.${late ? fx({ stress: 8, energy: -5 }) : ''}`, late ? 'bad' : 'sys');
    } },
  ],
};

EV.faint = {
  title: 'Світ хитається…',
  text: () => 'Енергія на нулі. Перед очима пливуть формули, кредити й обличчя доцента. Ти сідаєш «на хвилинку» — і відключаєшся.',
  choices: () => [
    { label: 'Отямитися', act: () => { advance(100, { sleep: true }); S.energy = Math.max(S.energy, 25); log(`Ти прокидаєшся о ${hhmm(S.t)}. Хтось дбайливо підклав тобі під голову рюкзак.${fx({ stress: 8, rep: -2 })}`, 'bad'); } },
  ],
};

EV.burnout = {
  title: 'Нерви на межі',
  text: () => 'Руки трусяться, думки бігають колами: дедлайни, гроші, новини, тривоги. Так далі не можна. Треба щось зробити для себе — це теж частина навчання.',
  choices: () => [
    { label: 'Подзвонити другу', hint: '1 год', act: () => { advance(60); log(`Ви говорите годину про все і ні про що. Стає легше.${fx({ stress: -35 })}`, 'good'); } },
    { label: 'Записатися до психологині університету', hint: '1,5 год, допомагає найбільше', act: () => { advance(90); log(`Психологиня вислуховує і дає кілька простих технік. Виявляється, просити допомоги — це нормально.${fx({ stress: -55 })}`, 'good'); } },
    { label: 'Лягти і дивитися в стелю', hint: '2 год', act: () => { advance(120, { sleep: true }); log(`Дві години ти просто лежиш. Стеля мовчить. Це заспокоює.${fx({ stress: -25 })}`, 'good'); } },
  ],
};

EV.passout = {
  title: '3:00 ночі',
  text: () => `Ти «на хвилинку ${g('закрив', 'закрила')} очі» над ноутбуком. На щоці — відбиток клавіші Enter, на екрані — сто рядків «ннннннн».`,
  choices: () => [
    { label: 'Ну… доброго ранку', act: () => {
      tryAch('nightowl');
      const examDay = EXAM_DAYS[S.day] !== undefined;
      sleepUntil(examDay ? 480 : 570);
      log(examDay ? `Ти прокидаєшся о ${hhmm(S.t)} від будильника «ІСПИТ!!!», який, на щастя, поставив ще вчора.` : `Ти прокидаєшся о ${hhmm(S.t)}. Будильник, вочевидь, теж проспав.`, 'bad');
      brief();
    } },
  ],
};

EV.seminar = {
  title: 'Семінар',
  text: (p) => { const c = C(p.c); return `${esc(c.teacher)} обводить аудиторію поглядом: «Отже, хто готовий розповісти про ${esc(pv(p, c.topics))}?» Аудиторія завмирає. Хтось дуже уважно вивчає стелю.<br><span class="muted">Твої знання з курсу: ${Math.round(c.know)}%.</span>`; },
  choices: (p) => {
    const c = C(p.c);
    return [
      { label: 'Підняти руку й відповісти', hint: 'чим більше знань, тим більше шансів', act: () => {
        const ok = chance(clamp(0.15 + c.know / 100 * 0.85 + (S.stress < 50 ? 0.05 : -0.1), 0, 0.97));
        if (ok) { c.pts += 2; learn(c, 1); log(`Ти відповідаєш чітко і впевнено. ${esc(c.teacher)} киває: «Чудово!» Бали +2.${fx({ rep: 1, stress: -3 })}`, 'good'); }
        else { c.pts += 0.5; log(`Ти починаєш упевнено, але десь на другому реченні губиш думку. Бали +0,5 за сміливість.${fx({ stress: 6 })}`, 'bad'); }
      } },
      { label: 'Сидіти тихо за ноутбуком', hint: 'мінімум ризику, мінімум балів', act: () => {
        if (chance(0.3)) {
          if (c.know > 40) { c.pts += 1.5; log('Тебе однаково викликають — але ти, на диво, щось знаєш. Бали +1,5.', 'good'); }
          else { log(`Тебе однаково викликають. Ти видаєш щось на кшталт «ну… це… складне питання». Бали +0.${fx({ stress: 8 })}`, 'bad'); }
        } else { c.pts += 0.5; log('Ти мімікруєш під парту. Бали +0,5 за присутність.', 'sys'); }
      } },
      { label: 'Блефувати цитатою Сковороди', hint: S.flags.org === 'debate' ? 'дебатний клуб допомагає' : 'ризиковано', act: () => {
        const ok = chance(0.25 + S.rep / 250 + (S.flags.org === 'debate' ? 0.25 : 0));
        if (ok) { c.pts += 1.5; log(`«Світ ловив мене, та не спіймав», — кажеш ти й плавно виводиш на тему. Викладач вражений. Бали +1,5.${fx({ rep: 3 })}`, 'good'); }
        else { log(`Ти цитуєш Сковороду. ${esc(c.teacher)} цитує його у відповідь, тільки довше й до теми. Бали +0.${fx({ stress: 10, rep: -2 })}`, 'bad'); }
      } },
    ];
  },
};

EV.exam = {
  title: 'Іспит',
  text: (p) => { const c = C(p.c); return `Аудиторія, тиша, запах кави і страху. ${esc(c.teacher)} роздає білети. У твоєму — питання про ${esc(c.topics[p.q % c.topics.length])}.<br><span class="muted">Знання: ${Math.round(c.know)}% · бали за семестр: ${semPts(c)}/60 · енергія ${Math.round(S.energy)} · нерви ${Math.round(S.stress)}</span>`; },
  choices: (p) => {
    const c = C(p.c);
    const base = () => c.know * 0.42 + ri(-4, 4) + (S.energy < 25 ? -6 : 0) + (S.stress > 75 ? -5 : 0);
    const res = (score, msg, cls) => {
      c.exam = clamp(Math.round(score), 0, 40);
      advance(120);
      const tot = semPts(c) + c.exam;
      log(`${msg} Іспит: <b>${c.exam}/40</b>. Разом: <b>${tot}</b> — ${grade(tot)}.`, tot >= 60 ? 'good' : 'bad');
    };
    const arr = [
      { label: 'Писати самостійно', hint: 'усе залежить від знань', act: () => res(base(), `Ти пишеш, закреслюєш, знову пишеш. Здаєш ${g('останнім', 'останньою')}.`, '') },
    ];
    if (c.shp) arr.push({ label: 'Дістати шпору', hint: 'ризик бути спійманим', act: () => {
      c.shp = false; S.flags.usedCrib = true;
      if (chance(0.3)) { log(`${esc(c.teacher)} мовчки простягає руку. У Могилянці з академічною доброчесністю не жартують.${fx({ stress: 25, rep: -8 })}`, 'bad'); res(0, 'Роботу анульовано.'); }
      else res(base() + 10, 'Шпора на місці, викладач дивиться у вікно. Пронесло.');
    } });
    arr.push({ label: 'Запропонувати викладачеві «подяку»', hint: 'дуже погана ідея', act: () => {
      log(`${esc(c.teacher)} дивиться на тебе так, що хочеться перевестися в інший всесвіт. «У нас так не працює. Сідайте й пишіть.»${fx({ stress: 20, rep: -12 })}`, 'bad');
      res(base() - 5, 'Руки тремтять, але ти пишеш.');
    } });
    return arr;
  },
};

EV.midterm = {
  title: 'Контрольна',
  text: (p) => { const c = C(p.c); return `${p.retake ? 'Перескладання контрольної. ' : ''}${esc(c.teacher)} роздає варіанти: «Сорок хвилин, телефони — в рюкзаки». Тема — ${esc(pv(p, c.topics))}.<br><span class="muted">Знання: ${Math.round(c.know)}% · максимум ${p.retake ? 10 : 15} балів</span>`; },
  choices: (p) => {
    const c = C(p.c);
    const max = p.retake ? 10 : 15;
    const done = (score, msg, cls) => {
      c.mid = clamp(Math.round(score), 0, max); c.midMissed = false;
      if (S.courses.every((x) => x.mid !== null && !x.midMissed)) tryAch('midterms');
      log(`${msg} Контрольна з «${esc(c.short)}»: <b>${c.mid}/15</b>.`, cls || (c.mid >= 9 ? 'good' : 'bad'));
    };
    const base = () => max * Math.min(1, c.know / 80) + ri(-2, 1) + (S.energy < 25 ? -2 : 0);
    const arr = [{ label: 'Писати чесно', hint: 'залежить від знань', act: () => done(base(), 'Ти пишеш до останньої хвилини.') }];
    if (c.shp) arr.push({ label: 'Підглянути в шпору', hint: 'ризик', act: () => {
      c.shp = false; S.flags.usedCrib = true;
      if (chance(0.3)) { log(`Тебе помічають. Роботу забирають.${fx({ stress: 15, rep: -5 })}`, 'bad'); done(0, 'Анульовано.', 'bad'); }
      else done(base() + 4, 'Пронесло.');
    } });
    return arr;
  },
};

EV.orgs = {
  title: 'Ярмарок студорганізацій',
  text: () => 'Двір перетворився на ярмарок: столики, наліпки, печиво. Кожна організація переконує, що саме вона змінить твоє студентське життя.',
  choices: () => [
    { label: 'Студентський колегіум', hint: 'репутація, засідання по вівторках, вибори', act: () => { S.flags.org = 'sk'; log(`Тобі вручають бейдж і доступ до чату з 300 непрочитаними. Ласкаво просимо у самоврядування!${fx({ rep: 6 })}`, 'good'); } },
    { label: 'Дебатний клуб', hint: 'допомагає блефувати на семінарах', act: () => { S.flags.org = 'debate'; log(`Тебе одразу ставлять в опозицію в дебатах «Чи потрібні пари о 8:30». Ти перемагаєш.${fx({ rep: 4 })}`, 'good'); } },
    { label: 'Волонтерський хаб', hint: 'допомагати, знімати стрес, репутація', act: () => { S.flags.org = 'vol'; log(`Тебе записують у графік: пакування посилок для військових, збори, донати. Робота, після якої спиться спокійніше.${fx({ rep: 4, stress: -4 })}`, 'good'); } },
    { label: 'Кіноклуб', hint: 'кінопокази по середах — мінус стрес', act: () => { S.flags.org = 'cinema'; log(`Тобі показують список фільмів на семестр. Половину ти не можеш вимовити. Чудово.${fx({ stress: -6 })}`, 'good'); } },
    { label: 'Я сам собі організація', act: () => { S.flags.org = 'none'; log('Ти береш печиво з кожного столика і йдеш. Тактичний індивідуалізм.', 'sys'); } },
  ],
};

// Випадкові події: cond() — коли можуть статися, w — вага
const RAND = [
  { id: 'chat', w: 3, cond: () => S.battery > 0 },
  { id: 'notes', w: 3, cond: () => zone() === 'podil' && S.day >= 2 },
  { id: 'mom', w: 3, cond: () => S.day >= 4 && S.battery > 0 && (S.flags.lastMom ?? -99) <= S.day - 21 },
  { id: 'card', w: 2, once: true, cond: () => zone() === 'podil' },
  { id: 'cat', w: 3, cond: () => ['yard', 'kontrakt'].includes(S.loc) || isBuilding(S.loc) },
  { id: 'party', w: 2, cond: () => S.day >= 2 && S.day <= TEACHING_LAST && S.t < 1140 && S.battery > 0 && (S.flags.lastParty ?? -99) <= S.day - 14 },
  { id: 'cribs', w: 2, once: true, cond: () => zone() === 'podil' && S.day >= 80 && S.day <= LAST_DAY },
  { id: 'move', w: 2, once: true, cond: () => S.courses.some((c) => !c.done && !c.failed && c.due > S.day && c.due < TEACHING_LAST) },
  { id: 'quiz', w: 2, cond: () => isBuilding(S.loc) && isTeachingDay(S.day) && S.courses.some((c) => bldOf(c) === S.loc) },
  { id: 'erasmus', w: 2, once: true, cond: () => zone() === 'podil' },
  { id: 'viral', w: 1, once: true, cond: () => S.battery > 10 },
  { id: 'rain', w: 2, cond: () => ['yard', 'kontrakt'].includes(S.loc) },
  { id: 'avar', w: 2, cond: () => S.loc === 'dorm' && lightOn() && S.t > 420 && S.t < 1380 },
  { id: 'donate', w: 3, cond: () => S.battery > 0 && S.flags.donateDay !== S.day && (S.flags.lastDonate ?? -9) <= S.day - 3 },
  { id: 'guitar', w: 2, cond: () => S.loc === 'dorm' && S.t >= 1260 },
  { id: 'borsch', w: 2, once: true, cond: () => S.loc === 'dorm' },
  { id: 'lift', w: 2, cond: () => S.loc === 'dorm' && !lightOn() },
  { id: 'teacher', w: 2, cond: () => S.loc === 'kontrakt' && S.day <= TEACHING_LAST },
  { id: 'job', w: 3, once: true, cond: () => zone() === 'podil' && S.day >= 2 },
  { id: 'group', w: 2, cond: () => S.loc === 'library' },
  { id: 'skmeet', w: 2, cond: () => S.flags.org === 'sk' && zone() === 'podil' },
];

function rollEvent() {
  const opts = RAND.filter((e) => (!e.once || !S.flags['ev_' + e.id]) && !S.daily['ev_' + e.id] && e.cond());
  if (!opts.length) return;
  let sum = opts.reduce((a, e) => a + e.w, 0);
  let r = Math.random() * sum;
  for (const e of opts) {
    r -= e.w;
    if (r <= 0) {
      if (e.once) S.flags['ev_' + e.id] = true;
      S.daily['ev_' + e.id] = true;
      if (e.id === 'mom') S.flags.lastMom = S.day;
      const p = {};
      if (e.id === 'notes' || e.id === 'cribs' || e.id === 'teacher' || e.id === 'group') p.c = ri(0, S.courses.length - 1);
      if (e.id === 'quiz') { const here = S.courses.map((c, i) => i).filter((i) => bldOf(S.courses[i]) === S.loc); p.c = pick(here); }
      if (e.id === 'move') p.c = S.courses.findIndex((c) => !c.done && !c.failed && c.due > S.day && c.due < TEACHING_LAST);
      pushEvent(e.id, p);
      return;
    }
  }
}

EV.chat = {
  title: 'Чат курсу',
  text: (p) => pv(p, [
    '87 непрочитаних у чаті курсу: «а пара буде?», «хто староста?», «скиньте розклад», «а пара буде???».',
    'У чаті курсу хтось скинув голосове на 4 хвилини. Підозрюєш, що там просто «а пара буде?».',
  ]),
  choices: () => [
    { label: 'Скинути розклад (ти герой)', act: () => log(`Тобі дякують 14 разів. Хтось ставить сердечко. Хтось однаково питає «а пара буде?».${fx({ rep: 3, battery: -2 })}`, 'good') },
    { label: 'Вимкнути сповіщення', act: () => log(`Тиша. Блаженна тиша.${fx({ stress: -4 })}`) },
    { label: 'Написати «а пара буде?»', act: () => log(`Хаос — це драбина. Чат вибухає.${fx({ rep: -1, stress: -3 })}`, 'sys') },
  ],
};
EV.notes = {
  title: 'Одногрупниця просить конспект',
  text: (p) => `Соломія з твоєї групи ловить тебе в коридорі: «Слухай, скинь конспект з ${esc(C(p.c).short)}? Я того разу була на волонтерці».`,
  choices: () => [
    { label: 'Скинути, без питань', act: () => { advance(10); log(`Соломія світиться. Карма +1.${fx({ rep: 5 })}`, 'good'); } },
    { label: 'Скинути, але попросити каву навзаєм', act: () => { advance(20); log(`Через 15 хвилин у тебе в руках лате. Взаємовигідна співпраця.${fx({ rep: 2, energy: 10 })}`, 'good'); } },
    { label: 'Відмовити', act: () => log(`«Ну окей…» — каже Соломія. Тепер ти «${g('той', 'та')}, хто не скидає».${fx({ rep: -3 })}`, 'bad') },
  ],
};
EV.mom = {
  title: 'Дзвонить мама',
  text: () => `— ${g('Синочку', 'Доню')}, ти там їси? Бо в мене серце не на місці. І шапку вдягай, вже не літо!`,
  choices: () => [
    { label: '«Так, мам, усе супер!»', act: () => log(`Мама не вірить, але переказує 300 грн «на фрукти».${fx({ money: 300 })}`, 'good') },
    { label: 'Чесно: «живу на локшині»', act: () => log(`Сорок хвилин лекції про шлунок — і 800 грн на картку.${fx({ money: 800, stress: 5 })}`, 'good') },
    { label: 'Не брати, передзвоню', act: () => log(`Через 10 хвилин дзвонить тато. Потім бабуся. Потім тітка з Житомира.${fx({ stress: 6 })}`, 'bad') },
  ],
};
EV.card = {
  title: 'Знахідка',
  text: () => 'На підвіконні лежить чужий студентський квиток. З фото на тебе дивиться дуже наляканий першокурсник.',
  choices: () => [
    { label: 'Віднести в деканат', act: () => { advance(20); log(`У деканаті тобі дякують. Наступного дня власник знаходить тебе й пригощає пиріжком.${fx({ rep: 6, hunger: 10 })}`, 'good'); } },
    { label: 'Сфоткати й кинути в загальний чат', act: () => log(`Власник знаходиться за 4 хвилини. Інтернет — сила.${fx({ rep: 3, battery: -2 })}`, 'good') },
  ],
};
EV.cat = {
  title: 'Кіт',
  text: () => 'На сходах розлігся рудий кіт. Він виглядає так, ніби вчиться тут довше за тебе і склав усі сесії на «відмінно».',
  choices: () => [
    { label: 'Погладити', act: () => { S.cnt.cat++; if (S.cnt.cat >= 5) tryAch('cat'); log(`Кіт милостиво дозволяє. Муркотіння лікує краще за психотерапію (але не замість неї).${fx({ stress: -10 })}`, 'good'); } },
    { label: 'Сфоткати для сторіз', act: () => log(`32 вподобайки за хвилину. Кіт популярніший за тебе, але частина слави твоя.${fx({ rep: 2, battery: -3 })}`) },
    { label: 'Пройти повз', act: () => log(`Кіт дивиться так, ніби ти не ${g('здав', 'здала')} дедлайн.`, 'sys') },
  ],
};
EV.party = {
  title: 'Запрошення',
  text: () => 'Хтось із потоку кидає в чат: «Сьогодні о 20:00 квартирник на Подолі, біля Контрактової. Акустика, чай із термоса, павербанки на гірлянди, свої люди. Приходьте!»',
  choices: () => [
    { label: 'Піду!', act: () => { S.flags.partyDay = S.day; S.flags.partyDone = false; S.flags.lastParty = S.day; log('Квартирник сьогодні: приходь на Контрактову між 19:30 і 21:00.', 'info'); } },
    { label: 'Я на дієті від соціалізації', act: () => log(`Ти ставиш лайк і робиш вигляд, що не ${g('бачив', 'бачила')}.`, 'sys') },
  ],
};
EV.cribs = {
  title: 'Спадщина старшокурсника',
  text: (p) => `Четвертокурсник у жовтому светрі змовницьки шепоче: «Тримай мої старі шпори з ${esc(C(p.c).short)}. Мені вже не треба. Мені вже нічого не треба.»`,
  choices: (p) => [
    { label: 'Взяти', act: () => { C(p.c).shp = true; log(`У тебе тепер є шпора з «${esc(C(p.c).name)}». Використовувати на свій ризик.`, 'info'); } },
    { label: 'Відмовитися — я за доброчесність', act: () => { S.flags.refusedCrib = true; log(`Четвертокурсник знизує плечима: «Поважаю.»${fx({ rep: 2 })}`, 'good'); } },
  ],
};
EV.move = {
  title: 'Диво!',
  text: (p) => `Лист від ${esc(C(p.c).teacher)}: «Шановні студенти, у зв’язку з відключеннями дедлайн "${esc(C(p.c).task)}" переноситься на тиждень».`,
  choices: (p) => [
    { label: 'Видихнути', act: () => { C(p.c).due = Math.min(TEACHING_LAST, C(p.c).due + 7); log(`Новий дедлайн — ${dateStr(C(p.c).due)}.${fx({ stress: -10 })}`, 'good'); } },
  ],
};
EV.quiz = {
  title: 'Раптова самостійна!',
  text: (p) => `${esc(C(p.c).teacher)} випадково проходить коридором і заганяє всіх в аудиторію: «Десять хвилин, коротка самостійна з ${esc(C(p.c).short)}». Аудиторія стогне.`,
  choices: (p) => [
    { label: 'Писати', act: () => {
      const c = C(p.c); advance(20);
      const g = c.know > 55 ? 1 : c.know > 25 ? 0.5 : 0;
      c.pts += g;
      log(`Ти пишеш, що знаєш. Бали +${String(g).replace('.', ',')}.${fx({ stress: g ? 3 : 8 })}`, g ? 'good' : 'bad');
    } },
  ],
};
EV.erasmus = {
  title: 'Студент по обміну',
  text: () => '— Excuse me, where is the library? — розгублений хлопець із Португалії тримає карту догори дриґом.',
  choices: () => [
    { label: 'Провести особисто (і поговорити англійською)', act: () => { advance(15); log(`Ви говорите про футбол, борщ і різницю між «Поділ» і «Podil». Обмінюєтеся інстаграмами.${fx({ rep: 4, stress: -3 })}`, 'good'); } },
    { label: 'Пояснити жестами', act: () => log('Він іде у протилежний бік. Але впевнено.', 'sys') },
  ],
};
EV.viral = {
  title: 'Вірусний мем',
  text: () => 'Твій мем «САЗ о 00:00 vs САЗ о 00:01» розлетівся всіма могилянськими пабліками.',
  choices: () => [{ label: 'Відчути смак слави', act: () => log(`Тебе впізнають у їдальні.${fx({ rep: 10, battery: -8 })}`, 'good') }],
};
EV.rain = {
  title: 'Мокрий сніг',
  text: () => 'Над Подолом валить мокрий сніг, Андріївський узвіз перетворився на ковзанку, а комунальники ще не встигли посипати сходи.',
  choices: () => [
    { label: 'Купити безалкогольний глінтвейн (90 грн)', disabled: S.money < 90, act: () => log(`Тепло розходиться від пальців до серця.${fx({ money: -90, stress: -6, hunger: 5 })}`, 'good') },
    { label: 'Бігти, ризикуючи гепнутися', act: () => { if (chance(0.4)) log(`Гепаєшся на льоду на очах у всього потоку. Встаєш і робиш вигляд, що так і планувалося.${fx({ stress: 8, energy: -5, rep: -1 })}`, 'bad'); else log(`Ти ковзаєш, як фігурист${g('', 'ка')}, і жодного разу не падаєш. Майже олімпіада.${fx({ energy: -3 })}`); } },
    { label: 'Перечекати в кав’ярні (75 грн)', disabled: S.money < 75, act: () => { advance(40); S.cnt.coffee++; log(`Капучино, вікно, сніг. Майже різдвяне кіно.${fx({ money: -75, energy: 10, stress: -6 })}`, 'good'); } },
  ],
};
EV.avar = {
  title: 'Аварійне відключення',
  text: () => 'Клац — і світло гасне посеред дня, хоча за графіком мало бути. У чаті будинку: «Аварійні відключення на лівому березі, орієнтовно на три години».',
  choices: () => [
    { label: 'Дістати ліхтарик і жити далі', act: () => { S.blackout = (S.blackout || []).concat([[S.t, Math.min(1440, S.t + 180)]]); log(`Мінус світло, мінус роутер. Ноутбук тепер працює від батареї.${fx({ stress: 4 })}`, 'bad'); } },
  ],
};
EV.donate = {
  title: 'Збір',
  text: () => 'Випускник Могилянки, який зараз служить, збирає на РЕБ для свого підрозділу. Банка заповнена на 70%.',
  choices: () => [
    { label: 'Задонатити 100 грн', disabled: S.money < 100, act: () => donate(100) },
    { label: 'Задонатити 300 грн', disabled: S.money < 300, act: () => donate(300) },
    { label: 'Поширити збір', act: () => { S.flags.lastDonate = S.day; log(`Ти репостиш банку в сторіз і чат курсу.${fx({ rep: 2 })}`); } },
  ],
};
function donate(n) {
  S.cnt.donated += n; S.flags.lastDonate = S.day; S.flags.donateDay = S.day;
  if (S.cnt.donated >= 2000) tryAch('donor');
  log(`Ти донатиш ${n} грн. Банка трохи ближча до мети.${fx({ money: -n, rep: n >= 300 ? 4 : 2, stress: -4 })}`, 'good');
}
EV.guitar = {
  title: 'Тарас і гітара',
  text: () => 'О пів на одинадцяту Тарас вирішує, що саме зараз — ідеальний час вивчити щось з «Океану Ельзи». Акорд за акордом. Повільно.',
  choices: () => [
    { label: 'Підспівувати', act: () => log(`Через 20 хвилин підспівує вже весь блок.${fx({ stress: -8, rep: 1, energy: -3 })}`, 'good') },
    { label: 'Попросити тихіше', act: () => log(`Тарас ображено переходить на «тихий» перебір. Він не тихіший.${fx({ stress: 3 })}`) },
    { label: 'Навушники й шум дощу', act: () => log('Ти в коконі. Тарас десь там, за межами всесвіту.', 'sys') },
  ],
};
EV.borsch = {
  title: 'Борщ',
  text: () => 'Тарас зварив борщ у каструлі, в яку влізла б невелика річка. «Їж, бо змарнієш!»',
  choices: () => [
    { label: 'Їсти й помити посуд навзаєм', act: () => { advance(30); log(`Найкращий борщ на лівому березі.${fx({ hunger: 50, rep: 2, stress: -5 })}`, 'good'); } },
    { label: 'Їсти й тихо втекти', act: () => log(`Смачно. Посуд мовчки дивиться тобі вслід.${fx({ hunger: 50 })}`) },
  ],
};
EV.lift = {
  title: 'Ліфт',
  text: () => `Світла немає, ліфт стоїть. Ти щойно ${g('згадав, що забув', 'згадала, що забула')} зарядку внизу на вахті.`,
  choices: () => [{ label: 'Ну що ж, кардіо', act: () => { advance(10); log(`П’ятий поверх туди й назад. Сідниці кажуть «дякую».${fx({ energy: -5 })}`); } }],
};
EV.teacher = {
  title: 'Несподівана зустріч',
  text: (p) => `У черзі в кав’ярню перед тобою стоїть ${esc(C(p.c).teacher)}. Обертається. Впізнає.`,
  choices: (p) => [
    { label: 'Привітатися і поговорити про курс', act: () => {
      const c = C(p.c);
      if (c.know > 40) { c.pts += 1; log(`Ви обговорюєте ${esc(pick(c.topics))}. Викладач запам’ятовує тебе з хорошого боку. Бали +1.${fx({ rep: 2 })}`, 'good'); }
      else log(`«А що ви думаєте про минулу лекцію?» Ти думаєш, що краще б ти ${g('взяв', 'взяла')} чай деінде.${fx({ stress: 6 })}`, 'bad');
    } },
    { label: 'Сховатися за меню', act: () => log('Меню виявилося меншим, ніж твоє обличчя. Тебе бачили.', 'sys') },
  ],
};
EV.job = {
  title: 'Вакансія',
  text: () => 'На дверях кав’ярні біля Контрактової: «Шукаємо бариста на вечори й вихідні. Студентам — гнучкий графік і безкоштовна кава».',
  choices: () => [
    { label: 'Податися', act: () => { S.flags.job = true; log('Тебе беруть після п’ятихвилинної співбесіди. Зміни: будні 18:00–22:00, вихідні 10:00–20:00 (на Контрактовій).', 'good'); } },
    { label: 'Ні, я тут вчитися', act: () => log('Похвально. Гаманець плаче, але похвально.', 'sys') },
  ],
};
EV.group = {
  title: 'Група підготовки',
  text: (p) => `За великим столом студенти з потоку розклали конспекти з ${esc(C(p.c).short)}. «Сідай з нами, разом швидше!»`,
  choices: (p) => [
    { label: 'Приєднатися', act: () => { advance(60); const g = learn(C(p.c), 3); log(`Ви пояснюєте одне одному складні місця. Знання +${g}.${fx({ rep: 3, energy: -4 })}`, 'good'); } },
    { label: 'Я вовк-одинак', act: () => log('Ти вдягаєш навушники. Вовки не потребують груп підготовки. (Але, може, варто було.)', 'sys') },
  ],
};
EV.skmeet = {
  title: 'Чат колегіуму',
  text: () => '«Терміново потрібна людина, яка організує лекторій для першокурсників!» — пише голова СК. Усі в чаті раптом стають дуже зайнятими.',
  choices: () => [
    { label: 'Взяти на себе', act: () => { advance(60); S.flags.skWork = (S.flags.skWork || 0) + 1; log(`Ти організовуєш, домовляєшся, друкуєш. Лекторій проходить успішно!${fx({ rep: 8, stress: 6, energy: -6 })}`, 'good'); } },
    { label: 'Теж стати «дуже зайнятим»', act: () => log('Ти ставиш реакцію «око» і зникаєш.', 'sys') },
  ],
};

// ───────────────────────── дії в локаціях ─────────────────────────
function todaySlots() { return isTeachingDay(S.day) ? (SCHEDULE[dow(S.day)] || []) : []; }

function pairActions() {
  const out = [];
  todaySlots().forEach((sl, i) => {
    const key = `${S.day}-${i}`;
    const c = S.courses[sl.c];
    if (!c || S.attended[key] || bldOf(c) !== S.loc) return;
    if (S.t >= sl.s - 90 && S.t <= sl.s + 20) {
      const late = S.t > sl.s;
      out.push({
        label: `На пару: ${c.short} (${sl.k === 'lec' ? 'лекція' : 'семінар'})`,
        hint: `${hhmm(sl.s)}–${hhmm(sl.s + PAIR_LEN)}${late ? ' · ти запізнюєшся!' : ''}`,
        run: () => attendPair(sl, key, c),
      });
    }
  });
  return out;
}

function attendPair(sl, key, c) {
  S.attended[key] = true; S.cnt.pairs++;
  const late = S.t > sl.s;
  const wait = Math.max(0, sl.s - S.t);
  if (wait) advance(wait);
  if (late) log(`Ти тихенько прослизаєш в аудиторію. ${esc(c.teacher)} демонстративно дивиться на годинник.${fx({ stress: 4 })}`, 'bad');
  advance(PAIR_LEN - (late ? 10 : 0));
  S.energy = clamp(S.energy - 4);
  if (S.cnt.pairs >= 125) tryAch('allpairs');
  if (sl.k === 'lec') {
    const g = learn(c, 2.2);
    c.pts += late ? 0.25 : 0.5;
    log(`${esc(c.teacher)} розповідає про ${esc(pick(c.topics))}. Ти конспектуєш. Знання +${g}, бали +${late ? '0,25' : '0,5'} за присутність.`, 'good');
  } else if (weekOf(S.day) === MIDTERM_WEEK && c.mid === null) {
    pushEvent('midterm', { c: S.courses.indexOf(c) }, true);
  } else {
    learn(c, 1);
    pushEvent('seminar', { c: S.courses.indexOf(c) }, true);
  }
}

function examNote() {
  const ci = EXAM_DAYS[S.day];
  return ci !== undefined && S.daily.examShift && C(ci).exam === null ? `<b>Іспит переносять на ${hhmm(examStart())}.</b> ` : '';
}
function examStart() { return 600 + (S.daily.examShift || 0); }
function examEnd() { return 630 + (S.daily.examShift || 0); }
function examAction() {
  const ci = EXAM_DAYS[S.day];
  if (ci === undefined) return [];
  const c = C(ci);
  if (c.exam !== null || S.t < 540 || S.t > examEnd() || bldOf(c) !== S.loc) return [];
  return [{
    label: `ІСПИТ: ${c.name}`, hint: S.t < examStart() ? `початок о ${hhmm(examStart())}` : 'вже почався, біжи!', danger: true,
    run: () => {
      if (S.t < examStart()) advance(examStart() - S.t, { noAlert: true });
      if (semPts(c) < 20) {
        c.exam = 0; c.nodopusk = true;
        log(`${esc(c.teacher)} дивиться у відомість: «У вас ${semPts(c)} балів. Недопуск.» Двері зачиняються перед носом.${fx({ stress: 20 })}`, 'bad');
        return;
      }
      pushEvent('exam', { c: ci, q: ri(0, 9) }, true);
    },
  }];
}

function studyActs(place) {
  const out = [];
  const lib = place === 'library';
  const canPower = lib || lightOn() || S.battery >= 15;
  S.courses.forEach((c) => {
    out.push({
      label: `Вчити: ${c.short}`, hint: `1,5 год · знання ${Math.round(c.know)}%${!lib && !lightOn() ? ' · без світла, з батареї' : ''}`,
      disabled: !canPower, run: () => {
        const cold = !lib && !lightOn();
        if (cold) S.battery = clamp(S.battery - 15);
        advance(90);
        if (cold) S.stress = clamp(S.stress + 3);
        const g = learn(c, lib ? 3.2 : 2.6);
        if (lib) { S.cnt.library++; if (S.cnt.library >= 40) tryAch('library'); }
        log(`${lib ? 'Ти зариваєшся в книжки' : 'Ти вчиш за столом у блоці'}: ${esc(c.short)}. Знання +${g}.${fx({ energy: -7, stress: 3 })}`, g ? 'good' : 'sys');
      },
    });
  });
  S.courses.forEach((c) => {
    if (c.done || c.failed || c.due < S.day) return;
    const need = lib ? 0 : 25;
    const powered = lib || lightOn() || S.battery >= need;
    out.push({
      label: `Писати: ${c.task}`, hint: `2 год · готово ${Math.round(c.prog)}% · дедлайн ${dateStr(c.due)}${!lib && !lightOn() ? ' · з батареї' : ''}`,
      disabled: !powered, run: () => {
        if (!lib && !lightOn()) S.battery = clamp(S.battery - need);
        advance(120);
        const g = Math.round((lib ? 14 : 11) * eff() + c.know * 0.05);
        c.prog = clamp(c.prog + g);
        if (lib) { S.cnt.library++; if (S.cnt.library >= 40) tryAch('library'); }
        let msg = `Ти пишеш «${esc(c.task)}». Прогрес +${g}% (разом ${Math.round(c.prog)}%).`;
        if (c.prog >= 100) {
          c.done = true;
          const q = clamp(Math.round(8 + c.know * 0.13 + ri(0, 2) - (c.due - S.day <= 0 ? 2 : 0)), 0, 20);
          c.tp = q;
          msg += ` <b>Здано!</b> Оцінка за роботу: ${q}/20.`;
        }
        log(msg + fx({ energy: -9, stress: 5 }), c.done ? 'good-key' : 'good');
      },
    });
  });
  return out;
}

function shopBtn(label, price, hint, fn) {
  return { label: `${label} — ${price} грн`, hint, disabled: S.money < price, run: () => { S.money -= price; fn(); } };
}

function coffee(base) {
  const e = S.flags.chem ? Math.round(base * 1.3) : base;
  S.cnt.coffee++;
  if (S.cnt.coffee >= 30) tryAch('coffee');
  return fx({ energy: e, stress: 2 });
}

function locActions() {
  const L = S.loc;
  const a = [];
  const dw = dow(S.day);
  const t = S.t;

  if (L === 'dorm') {
    if (t >= 1260 || t < 360) a.push({ label: 'Лягти спати до ранку', hint: 'до 07:30', run: () => { sleepUntil(450); log('Ти засинаєш, щойно голова торкається подушки.', 'sys'); brief(); } });
    a.push({ label: 'Подрімати', hint: '1,5 год · +енергія', run: () => { advance(90, { sleep: true }); log('Ти дрімаєш півтори години. Світ трохи менш ворожий.', 'sys'); } });
    if (S.food > 0) a.push({ label: 'Поїсти зі своїх запасів', hint: `20 хв · запасів: ${S.food}`, run: () => { S.food--; advance(20); log(`Гречка з сосискою. Класика гуртожитку.${fx({ hunger: 45, stress: -3 })}`); } });
    if (S.food > 0 && !(S.items.lunch > 0)) a.push({ label: 'Зібрати ссобойку', hint: '5 хв · обід із собою з запасів', run: () => { S.food--; S.items.lunch = (S.items.lunch || 0) + 1; advance(5); log('Гречка з котлетою в контейнері. Економія 135 грн.', 'sys'); } });
    a.push(...studyActs('dorm'));
    a.push({ label: 'Зарядити телефон і павербанк', hint: lightOn() ? '40 хв' : 'немає світла', disabled: !lightOn(), run: () => { advance(40); S.battery = 100; if (S.pb >= 0) S.pb = 3; log('Заряджено. Можна жити далі.', 'sys'); } });
    a.push({ label: 'Потеревенити з Тарасом', hint: '40 хв · −нерви', run: () => { advance(40); log(`${pick(['Тарас розповідає, як на першому курсі заснув на іспиті й отримав B.', 'Тарас ділиться лайфхаком: «Читай силабус. Там усе написано». Геніально.', 'Ви сперечаєтеся, чи вважається доширак супом.'])}${fx({ stress: -10, rep: 1 })}`); } });
    a.push({ label: 'Скролити стрічку', hint: '1 год · трохи −нерви', disabled: S.battery < 5, run: () => { advance(60); log(`${pick(['Ти дивишся 40 відео про продуктивність. Продуктивність не зросла.', 'Алгоритм знає, що ти першокурсник. Тепер у стрічці лише меми про сесію.', 'Ти дізнаєшся, як правильно складати футболки. Корисно? Ні.'])}${fx({ stress: -5, battery: -10 })}`, 'sys'); } });
  }

  if (L === 'shop') {
    a.push(shopBtn('Продукти на тиждень', 320, '+8 порцій: гречка, яйця, крупи, овочі', () => { S.food += 8; advance(20); log('Гречка, сосиски, яйця, яблука. Доросле життя.', 'sys'); }));
    a.push(shopBtn('Локшина швидкого приготування', 35, '+ситість одразу', () => { advance(10); log(`Їси прямо біля магазину. Ресторан «Смак відчаю».${fx({ hunger: 22 })}`); }));
    a.push(shopBtn('Енергетик', 50, 'у рюкзак', () => { S.items.energy = (S.items.energy || 0) + 1; log('Банка енергетика у рюкзаку. На чорний день.', 'sys'); }));
  }

  if (L === 'punkt') {
    a.push({ label: 'Зарядити телефон і павербанк', hint: '1 год · черга до трійника', run: () => { advance(60); S.battery = 100; if (S.pb >= 0) S.pb = 3; log('Поки заряджаєшся, слухаєш, як айтівці сперечаються про інверторні батареї.', 'sys'); } });
    a.push({ label: 'Гарячий чай від волонтерів', hint: '20 хв · безкоштовно', run: () => { advance(20); log(`Чай із чебрецем і печиво. Хтось дає тобі ще й мандаринку.${fx({ stress: -6, hunger: 8 })}`, 'good'); } });
    S.courses.forEach((c) => a.push({ label: `Вчити тут: ${c.short}`, hint: `1,5 год · світло є, але гамірно · знання ${Math.round(c.know)}%`, run: () => { advance(90); const gk = learn(c, 2.3); log(`Ти вчиш ${esc(c.short)} під гул генератора. Знання +${gk}.${fx({ energy: -7, stress: 2 })}`, 'good'); } }));
  }

  if (isBuilding(L)) {
    a.push(...examAction());
    a.push(...pairActions());
    const next = todaySlots().map((s, i) => ({ s, i })).find(({ s, i }) => !S.attended[`${S.day}-${i}`] && s.s > t + 90 && S.courses[s.c] && bldOf(S.courses[s.c]) === L);
    if (next) a.push({ label: 'Почекати до наступної пари', hint: `пара о ${hhmm(next.s.s)} тут`, run: () => { advance(next.s.s - 60 - t); log('Ти сидиш на підвіконні і дивишся, як повз пролітають студенти.', 'sys'); } });
    if (isSelfStudy(S.day) && dw < 5 && t >= 600 && t <= 960) {
      S.courses.forEach((c, i) => { if (c.midMissed && bldOf(c) === L) a.push({ label: `Перескласти контрольну: ${c.short}`, hint: '1 год · максимум 10 балів', danger: true, run: () => { advance(60); pushEvent('midterm', { c: i, retake: true }, true); } }); });
    }
    if (L === FACULTIES[S.fac].dean) a.push({ label: 'Сходити в деканат', hint: '20 хв', run: () => { advance(20); log(pick(['У деканаті тобі кажуть, що все є в силабусі. І на сайті. І в Moodle.', 'Методистка дивиться на тебе з теплим співчуттям. «Перший курс?» — «Так». — «Тримайтеся.»', 'Ти дізнаєшся, що довідку треба замовляти онлайн. Йшов пішки даремно.']), 'sys'); } });
  }

  if (L === 'library') {
    a.push(...studyActs('library'));
    S.courses.forEach((c) => {
      if (!c.shp && S.day <= 17) a.push({ label: `Написати шпору: ${c.short}`, hint: '1 год · пишучи, трохи вчиш', run: () => { advance(60); c.shp = true; const g = learn(c, 1.2); log(`Дрібним почерком на крихітному папірці. Знання +${g}, бо, поки пишеш, — запам’ятовуєш.${fx({ energy: -4 })}`); } });
    });
    a.push({ label: 'Зарядити телефон і павербанк', hint: '40 хв · генератор', run: () => { advance(40); S.battery = 100; if (S.pb >= 0) S.pb = 3; log('Розетка біля вікна — найцінніший ресурс бібліотеки. Заряджено.', 'sys'); } });
    a.push({ label: 'Подрімати на пуфі', hint: '1 год', run: () => { advance(60, { sleep: true }); if (chance(0.25)) log(`Бібліотекарка будить тебе ввічливим кашлем. Ти, здається, ${g('хропів', 'хропла')}.${fx({ rep: -2 })}`, 'bad'); else log('Ти прокидаєшся з відбитком палітурки на щоці. Відпочив.', 'sys'); } });
  }

  if (L === 'canteen') {
    a.push(shopBtn('Комплексний обід', 135, 'суп, друге, компот', () => { advance(30); log(`Борщ, котлета, пюре, компот. Ти знову людина.${fx({ hunger: 55, stress: -3 })}`); }));
    a.push(shopBtn('Пиріжок з вишнею', 32, 'швидко перекусити', () => { advance(10); log(`Пиріжок теплий. Життя має сенс.${fx({ hunger: 18 })}`); }));
    a.push(shopBtn('Кава з автомата', 45, '+енергія', () => { advance(10); log('Кава з автомата: гірка, як правда.' + coffee(12)); }));
  }

  if (L === 'yard') {
    a.push({ label: 'Потусити біля сонячного годинника', hint: '1 год · +репутація', run: () => { advance(60); log(`${pick(['Ви обговорюєте, чий САЗ був болючішим.', 'Хтось розповідає легенду про привида спудея XVII століття, який досі шукає свою залікову.', 'Ти знайомишся з людьми з ФСНСТ. Вони вже провели про тебе опитування.'])}${fx({ rep: 4, stress: -7 })}`, 'good'); } });
    if (!S.flags.org && S.day >= 1) a.push({ label: 'Підійти до столиків студорганізацій', hint: 'вибрати, куди долучитися', run: () => { advance(30); pushEvent('orgs', {}, true); } });
    if (S.day === CONCERT_DAY && t >= 1020 && t <= 1200 && !S.flags.concert) a.push({ label: 'Благодійний концерт у КМЦ', hint: '2,5 год · вхід — донат 100 грн', danger: true, disabled: S.money < 100, run: () => { S.flags.concert = true; S.money -= 100; S.cnt.donated += 100; advance(150); tryAch('concert'); log(`Студентські гурти, стендап від ФСНСТ, хор, що співає щедрівки, і банка на дрони, яка закривається просто під час виступу. Ти стоїш серед сотень могилянців і відчуваєш: ти тут ${g('свій', 'своя')}.${fx({ rep: 12, stress: -15, energy: -8 })}`, 'good'); } });
    if (S.flags.org === 'cinema' && dw === 2 && t >= 1080 && t <= 1200 && !S.daily.cinema) a.push({ label: 'Кінопоказ кіноклубу', hint: '2 год · −нерви', run: () => { S.daily.cinema = true; advance(120); log(`Показують українське авторське кіно, потім — обговорення до хрипоти.${fx({ stress: -25, rep: 3 })}`, 'good'); } });
    if (S.flags.org === 'vol' && t >= 900 && t <= 1140 && !S.daily.vol) a.push({ label: 'Волонтерити в хабі', hint: '1,5 год · пакування посилок', run: () => { S.daily.vol = true; advance(90); log(`Ви пакуєте аптечки, теплі шкарпетки й смаколики для військових. Руки зайняті — голова відпочиває.${fx({ rep: 4, stress: -10, energy: -8 })}`, 'good'); } });
    if (S.flags.org === 'sk' && dw === 1 && t >= 1020 && t <= 1140 && !S.daily.sk) a.push({ label: 'Засідання колегіуму', hint: '1,5 год', run: () => { S.daily.sk = true; advance(90); log(`Дві години обговорюєте, якого кольору мають бути наліпки. Але ще й важливі речі — укриття, розклад, стипендії.${fx({ rep: 5, stress: 4 })}`); } });
    if (S.flags.org === 'sk' && S.day === SK_DAY && t >= 960 && t <= 1140 && !S.flags.skVoted) a.push({ label: 'Балотуватися до СК від факультету', hint: 'потрібна репутація', danger: true, run: () => {
      S.flags.skVoted = true; advance(120);
      if (S.rep >= 60 || (S.rep >= 45 && (S.flags.skWork || 0) >= 1)) { S.flags.skElected = true; tryAch('sk'); log(`Підрахунок голосів… Ти ${g('обраний', 'обрана')}! Перший курс — і вже в колегіумі.${fx({ rep: 10, stress: 5 })}`, 'good'); }
      else log(`Ти програєш третьокурсниці, яка організувала три благодійні ярмарки. Чесно.${fx({ stress: 8 })}`, 'bad');
    } });
    a.push({ label: 'Подивитися на сонячний годинник', hint: '5 хв', run: () => { advance(5); log(chance(0.5) ? 'Хмарно. Годинник показує вічність.' : `Годинник показує приблизно ${hhmm(S.t + ri(-40, 40))}. Телефон каже ${hhmm(S.t)}. Довіряй бароко.`, 'sys'); } });
  }

  if (L === 'kontrakt') {
    a.push(shopBtn('Кава з собою', 80, '+енергія', () => { advance(10); log(pick([`Флет-вайт на вівсяному. Ти тепер ${g('справжній подолянин', 'справжня подолянка')}.`, 'Бариста пише на стакані твоє ім’я з трьома помилками.', `Лате з сиропом «солона карамель». Ти ${g('заслужив', 'заслужила')}.`]) + coffee(16)); }));
    a.push(shopBtn('Шаурма', 170, 'ситно', () => { advance(20); log(`Шаурма на Подолі — окремий жанр кулінарного мистецтва.${fx({ hunger: 55 })}`); }));
    if (S.pb < 0) a.push(shopBtn('Павербанк', 900, '3 заряди телефону будь-де', () => { S.pb = 3; log('Новенький павербанк на 20 000 мА·год. Відключення світла тепер не такі страшні.', 'good'); }));
    a.push({ label: 'Посидіти біля Сковороди', hint: '30 хв · −нерви', run: () => { advance(30); log(`Ти сидиш біля пам’ятника. «Світ ловив мене, та не спіймав». Тебе поки теж — принаймні дедлайни.${fx({ stress: -8 })}`); } });
    a.push({ label: 'Прогулятися набережною', hint: '1 год · −нерви', run: () => { advance(60); log(`Дніпро, вітер, річковий вокзал. Голова провітрюється.${fx({ stress: -14, energy: -4 })}`, 'good'); } });
    if (t >= 1020 && t <= 1290) a.push(shopBtn('Посидіти з одногрупниками в барі', 350, '2 год · −нерви, +репутація', () => { advance(120); log(`Ви обговорюєте викладачів, плани на життя і чому всі на ФЕНі ходять у костюмах.${fx({ stress: -22, rep: 6, energy: -10 })}`, 'good'); }));
    if (S.flags.partyDay === S.day && t >= 1170 && t <= 1260 && !S.flags.partyDone) a.push({ label: 'Піти на квартирник', hint: '2,5 год · подія', danger: true, run: () => { S.flags.partyDone = true; advance(150); log(`Гітара, чай із термоса, вірші, хтось читає свою прозу. Ти виходиш звідти з десятком нових знайомих.${fx({ stress: -22, rep: 10, energy: -10 })}`, 'good'); } });
    if (S.flags.job) {
      const wk = dw >= 5;
      const ok = wk ? t >= 600 && t <= 960 : t >= 1080 && t <= 1110;
      if (ok && !S.daily.shift) a.push({ label: 'Відпрацювати зміну бариста', hint: '4 год · +550 грн', run: () => {
        S.daily.shift = true; advance(240); S.cnt.shifts++;
        if (S.cnt.shifts >= 10) tryAch('barista');
        log(`${pick([`Ти ${g('зробив', 'зробила')} 112 капучино і жодного разу не ${g('обпікся', 'обпеклася')}. Майже.`, 'Турист замовляє «раф з лавандою без лаванди». Ти дзен.', 'Твій латте-арт схожий на серце. Або на нирку. Клієнт задоволений.'])}${fx({ money: 550, energy: -22, stress: 8 })}`, 'good');
      } });
    }
  }

  // запис на вибіркові 2027–2028 (15–26 березня)
  if (S.day >= SAZ_DAYS[0] && S.day <= SAZ_DAYS[1] && !S.flags.nextYear && S.battery > 0) a.push({ label: 'Записатися на вибіркові на наступний рік', hint: `САЗ · до 26 березня${S.day > SAZ_DAYS[0] + 2 ? ' · популярні вже розібрали' : ''}`, danger: true, inv: true, run: () => pushEvent('saznext', {}, true) });

  // предмети
  if (S.items.lunch > 0) a.push({ label: 'З’їсти ссобойку', hint: 'обід із собою', inv: true, run: () => { S.items.lunch--; advance(15); log(`Домашня їжа з контейнера — найсмачніша.${fx({ hunger: 40 })}`); } });
  if (S.items.energy > 0) a.push({ label: 'Випити енергетик', hint: `з рюкзака · є ${S.items.energy}`, inv: true, run: () => { S.items.energy--; log(`Серце стукає, як барабан на посвяті.${fx({ energy: 25, stress: 7 })}`); } });
  if (S.pb > 0 && S.battery < 90) a.push({ label: 'Зарядитися від павербанка', hint: `зарядів: ${S.pb}`, inv: true, run: () => { S.pb--; advance(10); log(`Телефон оживає.${fx({ battery: 50 })}`, 'sys'); } });

  return a;
}

function travelActions() {
  const here = LOC[S.loc];
  const out = [];
  for (const k of myBuildings().concat(LOC_ORDER)) {
    if (k === S.loc) continue;
    const d = LOC[k];
    const cross = d.zone !== here.zone;
    const time = cross ? 50 : here.zone === 'podil' ? 10 : 5;
    const fare = cross && S.day > FREE_RIDE_LAST ? FARE : 0;
    let why = '';
    if (S.t >= 60 && S.t < 300) why = 'комендантська година (01:00–05:00)';
    else if (cross && d.zone === 'podil' && (S.t >= 1350 || S.t < 300)) why = 'метро скоро зачиниться — не встигнеш назад';
    else if (fare && S.money < fare) why = `немає ${fare} грн на метро`;
    else if (!isOpen(k, (S.t + time) % 1440)) why = `зачинено (${hhmm(d.open[0])}–${hhmm(d.open[1] % 1440)})`;
    out.push({
      label: d.name, go: true, disabled: !!why,
      hint: why || (cross ? `метро · ${time} хв · ${fare ? fare + ' грн' : 'безкоштовно'}` : `пішки · ${time} хв`),
      run: () => {
        if (cross) {
          S.money -= fare;
          S.flags.inMetro = true; advance(time); S.flags.inMetro = false;
          if (!S.flags.freeRide && !fare) { S.flags.freeRide = true; log('Турнікети в метро вимкнені: з 21 грудня до 15 квітня комунальний транспорт Києва безкоштовний. Студентський проїзний можна сховати.', 'info'); }
          if (chance(0.08)) pushEvent(chance(0.5) ? 'metrosleep' : 'metrostop');
        } else advance(time);
        S.loc = k; S.desc = pick(d.desc);
      },
    });
  }
  return out;
}
EV.metrostop = {
  title: 'Метро',
  text: () => 'Перепад напруги — і потяг зупиняється в тунелі. Світло блимає, машиністка спокійно оголошує: «Шановні пасажири, зачекайте, будь ласка». Вагон синхронно дістає телефони.',
  choices: () => [{ label: 'Чекати', act: () => { advance(20); log(`Через двадцять хвилин потяг рушає. Вагон аплодує.${fx({ stress: 4 })}`, 'sys'); } }],
};
EV.metrosleep = {
  title: 'Метро',
  text: () => 'Тепло, гойдає, хтось поруч тихо слухає подкаст… Ти розплющуєш очі на станції «Лісова».',
  choices: () => [{ label: 'Їхати назад', act: () => { advance(30); log(`Плюс пів години. Зате ${g('виспався', 'виспалася')}.${fx({ energy: 5 })}`, 'sys'); } }],
};


// ───────────────────────── автопілот ─────────────────────────
// Звичайні дні можна «прожити» автоматично. Автопілот зупиняється на всьому важливому:
// іспитах, контрольних, близьких дедлайнах, особливих днях, вигоранні.
const MODES = {
  diligent: { name: 'Сумлінно', study: 300, social: 60, sleepAt: 1380, ahead: 21, skip: 0, work: false, hint: 'усі пари, ~5 год навчання на день, сон о 23:00' },
  balance: { name: 'Баланс', study: 180, social: 120, sleepAt: 1410, ahead: 12, skip: 0, work: true, hint: 'усі пари, ~3 год навчання, трохи тусовок' },
  chill: { name: 'Чіл', study: 60, social: 240, sleepAt: 1430, ahead: 5, skip: 0.35, work: true, hint: 'третина лекцій прогуляна, письмові — в останній момент' },
};
const MODE_ORDER = ['diligent', 'balance', 'chill'];
const MANUAL_EVENTS = ['intro', 'saz', 'exam', 'midterm', 'orgs', 'saznext'];
const STOP_SPECIAL = () => [CONCERT_DAY, 43, SELF_STUDY[0], SAZ_DAYS[0], SESSION_START].concat(S.flags.org === 'sk' ? [SK_DAY] : []);

function autoChoose(q) {
  const ev = EV[q.id];
  const chs = ev.choices(q.p);
  let i = 0;
  if (q.id === 'seminar') i = C(q.p.c).know >= 45 ? 0 : 1;
  else if (q.id === 'burnout') { i = 1; S.daily.autoStop = 'нерви на межі — довелося звернутися до психологині'; }
  else if (q.id === 'faint') S.daily.autoStop = 'ти знепритомнів' + g('', 'ла') + ' від утоми';
  else if (q.id === 'donate') i = chs.findIndex((c) => /Поширити/.test(c.label));
  if (i < 0 || !chs[i] || chs[i].disabled) i = chs.findIndex((c) => !c.disabled);
  S.queue.shift();
  if (i >= 0) chs[i].act(q.p);
}

function nextPairToday() {
  const out = [];
  todaySlots().forEach((sl, i) => {
    const key = `${S.day}-${i}`;
    const c = S.courses[sl.c];
    if (!c || S.attended[key] || S.t > sl.s + 20) return;
    if (S.daily['skip' + key] === undefined) S.daily['skip' + key] = sl.k === 'lec' && chance(MODES[S.mode].skip);
    if (!S.daily['skip' + key]) out.push(sl);
  });
  return out[0] || null;
}

function autoStudyTarget(plan) {
  const due = S.courses.filter((c) => !c.done && !c.failed && c.due >= S.day && c.due - S.day <= plan.ahead).sort((a, b) => a.due - b.due)[0];
  if (due && S.loc !== 'punkt') return { re: 'Писати: ' + due.task, mins: 120 };
  let c;
  const exams = Object.entries(EXAM_DAYS).filter(([d, ci]) => +d >= S.day && S.courses[ci] && S.courses[ci].exam === null).sort((a, b) => a[0] - b[0]);
  if (S.day >= SESSION_START - 10 && exams.length) c = S.courses[exams[0][1]];
  else if (weekOf(S.day) >= 6 && weekOf(S.day) <= 7) c = S.courses.filter((x) => x.mid === null).sort((a, b) => a.know - b.know)[0];
  c = c || [...S.courses].sort((a, b) => a.know - b.know)[0];
  return { re: (S.loc === 'punkt' ? 'Вчити тут: ' : 'Вчити: ') + c.short, mins: 90 };
}

function autoStep() {
  const plan = MODES[S.mode] || MODES.balance;
  const t = S.t, L = S.loc, z = zone();
  const acts = locActions().concat(travelActions()).filter((a) => !a.disabled);
  const A = (re) => acts.find((a) => (typeof re === 'string' ? a.label === re : re.test(a.label)));
  const goTo = (loc) => acts.find((a) => a.go && a.label === LOC[loc].name);
  const lightHome = !offWindow();

  // ніч
  if (L === 'dorm' && (t >= plan.sleepAt || t < 360 || (t >= 1260 && S.energy < 30))) return A(/^Лягти спати/);
  if (z === 'podil' && t >= 1260) return goTo('dorm');
  if (z === 'left' && L !== 'dorm' && (t >= 1290 || t < 360)) return goTo('dorm');

  // пара прямо зараз
  const np = nextPairToday();
  const pairAct = np ? acts.find((a) => /^На пару/.test(a.label) && a.hint.startsWith(hhmm(np.s))) : null;
  if (pairAct && np && np.s - t <= 90) return pairAct;

  // базові потреби
  if (S.energy < 18) {
    const x = A(/^Випити енергетик/) || A(/^Подрімати/) || A(/^Кава/);
    if (x) return x;
    if (z === 'podil' && t > 1140) return goTo('dorm');
  }
  if (S.hunger < 40 && !(np && np.s - t < 50)) {
    const x = A(/^Поїсти зі своїх/) || A(/^З’їсти ссобойку/) || (S.daily.lunch ? A(/^Пиріжок/) : A(/^Комплексний обід/)) || (S.hunger < 25 ? A(/^Шаурма/) : null) || A(/^Локшина/) || A(/^Гарячий чай/);
    if (x) { if (/^Комплексний/.test(x.label)) S.daily.lunch = true; return x; }
    if (z === 'podil') {
      if (isOpen('canteen', t + 10) && L !== 'canteen' && S.money > 200) return goTo('canteen');
      if (S.hunger < 25 && S.money > 1500 && L !== 'kontrakt') return goTo('kontrakt');
      if (S.hunger < 25 && t > 1080) return goTo('dorm');
    }
  }
  if (L === 'shop') { if (S.food < 4 && S.money >= 360) { const x = A(/^Продукти/); if (x) return x; } return goTo('dorm'); }
  if (L === 'dorm' && np && np.s - t < 180 && S.food >= 2 && !(S.items.lunch > 0)) return A(/^Зібрати ссобойку/);
  if (L === 'dorm' && S.food <= 2 && S.money >= 360 && t >= 480 && t < 1260 && !(np && np.s - t < 120)) return goTo('shop');
  if (S.battery < 15) { const x = A(/^Зарядитися від павербанка/) || A(/^Зарядити телефон/); if (x) return x; }
  if (S.stress > 75) { const x = A(/^Потеревенити/) || A(/^Посидіти біля Сковороди/) || A(/^Потусити/) || A(/^Прогулятися/); if (x) { S.daily.autoSocial = (S.daily.autoSocial || 0) + 40; return x; } }

  // дорога на пару
  if (np) {
    const travel = z === 'podil' ? 10 : 50;
    if (L !== bldOf(S.courses[np.c]) && np.s - t <= 60 + travel) return goTo(bldOf(S.courses[np.c]));
  }

  // робота
  if (S.flags.job && plan.work && S.money < 2500) {
    const sh = A(/^Відпрацювати зміну/);
    if (sh) return sh;
    const wk = dow(S.day) >= 5;
    if (z === 'podil' && L !== 'kontrakt' && ((!wk && t >= 1020 && t <= 1100) || (wk && t >= 590 && t <= 900))) return goTo('kontrakt');
  }

  // навчання (у сесію — вдвічі більше; якщо дедлайн горить — пишемо, доки не здамо)
  const urgent = S.courses.some((c) => !c.done && !c.failed && c.due >= S.day && c.due - S.day <= 2);
  if ((S.daily.autoStudy || 0) < plan.study * (S.day >= SESSION_START - 5 ? 2 : 1) || (urgent && t < 1320)) {
    const tg = autoStudyTarget(plan);
    const here = A(tg.re);
    const canHere = L === 'library' || L === 'punkt' || (L === 'dorm' && (lightHome || S.battery >= 30));
    const travelT = np && L === bldOf(S.courses[np.c]) ? 0 : z === 'podil' ? 10 : 50;
    const room = np ? np.s - t >= tg.mins + travelT + 20 : true;
    if (here && canHere && room) { S.daily.autoStudy = (S.daily.autoStudy || 0) + tg.mins; return here; }
    if (z === 'podil' && L !== 'library' && isOpen('library', t + 10) && t < 1170 && (!np || np.s - t >= 120)) return goTo('library');
    if (z === 'left' && !np) {
      if (L !== 'dorm' && (lightHome || S.battery >= 30)) return goTo('dorm');
      if (L === 'dorm' && !lightHome && S.battery < 30) return goTo('punkt');
    }
  }

  // відпочинок і люди
  if ((S.daily.autoSocial || 0) < plan.social) {
    let x = null;
    if (L === 'dorm') x = A(/^Потеревенити/);
    else if (L === 'yard') x = A(/^Потусити/);
    else if (L === 'kontrakt') x = (t >= 1020 && S.money > 1500 ? A(/^Посидіти з одногрупниками/) : null) || A(/^Прогулятися/) || A(/^Посидіти біля Сковороди/);
    else if (z === 'podil' && !(np && np.s - t < 90)) return goTo('yard');
    if (x) { S.daily.autoSocial = (S.daily.autoSocial || 0) + 60; return x; }
  }

  // чекати або додому
  if (isBuilding(L)) { const w = A(/^Почекати/); if (w) return w; }
  if (np) {
    if (np && L !== bldOf(S.courses[np.c]) && z === 'podil') return goTo(bldOf(S.courses[np.c]));
    return A(/^Сходити в деканат/) || A(/^Потусити/) || null;
  }
  if (z === 'podil') return goTo('dorm');
  if (L !== 'dorm') return goTo('dorm');
  if (t >= 1260) return A(/^Лягти спати/);
  return A(/^Скролити/) || A(/^Подрімати/);
}

function autoInterrupt() {
  if (S.over) return 'семестр завершено';
  if (S.queue.length && MANUAL_EVENTS.includes(S.queue[0].id)) return '';
  if (S.daily.autoStop) { const r = S.daily.autoStop; S.daily.autoStop = ''; return r; }
  if (S.t < 420 || S.t > 1380) return null;
  const ex = EXAM_DAYS[S.day];
  if (ex !== undefined && S.courses[ex] && S.courses[ex].exam === null) return `сьогодні іспит з «${S.courses[ex].name}» о ${hhmm(examStart())}`;
  if (!S.daily.noted && STOP_SPECIAL().includes(S.day)) { S.daily.noted = true; return SPECIAL[S.day]; }
  if (!S.daily.midNoted && weekOf(S.day) === MIDTERM_WEEK && isTeachingDay(S.day) && todaySlots().some((sl) => sl.k === 'sem' && S.courses[sl.c] && S.courses[sl.c].mid === null)) {
    S.daily.midNoted = true; return 'сьогодні контрольна';
  }
  for (const c of S.courses) {
    if (!c.done && !c.failed && c.due >= S.day && c.due - S.day <= 2 && !c.warned) { c.warned = true; return `дедлайн «${c.task}» — ${c.due === S.day ? 'сьогодні' : dateStr(c.due)}, готово ${Math.round(c.prog)}%`; }
  }
  if (S.money < 100 && !S.daily.moneyNoted) { S.daily.moneyNoted = true; return 'гроші закінчуються'; }
  return null;
}

function autoRun(scope) {
  if (S.queue.length || S.over) return;
  const startDay = S.day;
  S.auto = true;
  let reason = null, guard = 0, stuck = 0;
  let snap = null;
  const sumKnow = () => S.courses.reduce((a, c) => a + c.know, 0);
  const sumPts = () => S.courses.reduce((a, c) => a + semPts(c), 0);
  const takeSnap = () => { snap = { day: S.day, know: sumKnow(), pts: sumPts(), money: S.money, study: 0 }; };
  const summary = () => {
    if (!snap || snap.day < 1) return;
    const d = snap.day;
    const total = isTeachingDay(d) ? (SCHEDULE[dow(d)] || []).filter((x) => S.courses[x.c]).length : 0;
    const went = Object.keys(S.attended).filter((k) => k.startsWith(d + '-')).length;
    const dk = Math.round(sumKnow() - snap.know), dp = Math.round(sumPts() - snap.pts), dm = Math.round(S.money - snap.money);
    const parts = [];
    if (total) parts.push(`пари ${went}/${total}`);
    if (snap.study) parts.push(`навчання ${Math.round(snap.study / 60 * 10) / 10} год`);
    if (dk) parts.push(`знання +${dk}`);
    if (dp) parts.push(`бали +${dp}`);
    if (dm) parts.push(`${dm > 0 ? '+' : ''}${dm} грн`);
    log(`<b>${DOW[dow(d)]}, ${dateStr(d)}</b>${isSelfStudy(d) ? ' (самостійна)' : ''}: ${parts.join(' · ') || 'спокійний день'}`, 'auto');
  };
  takeSnap();
  while (guard++ < 3000) {
    if (S.day !== snap.day) { summary(); takeSnap(); }
    reason = autoInterrupt();
    if (reason !== null) break;
    if (scope === 'day' && S.day > startDay && S.t >= 420) break;
    if (scope === 'week' && S.day > startDay && dow(S.day) === 0 && S.t >= 420) break;
    if (S.queue.length) { autoChoose(S.queue[0]); checks(); continue; }
    const before = S.day * 1440 + S.t;
    const a = autoStep();
    const studyBefore = S.daily.autoStudy || 0;
    if (a) a.run(); else advance(30);
    if (snap && S.day === snap.day) snap.study += Math.max(0, (S.daily.autoStudy || 0) - studyBefore);
    checks();
    if (S.day * 1440 + S.t === before && !S.queue.length) { if (++stuck > 2) { advance(30); stuck = 0; } } else stuck = 0;
  }
  S.auto = false;
  if (reason) log(`Автопілот зупинився: ${esc(String(reason).replace(/[.!]+$/, ''))}.`, 'info');
  else if (reason === null) log(`Автопілот: ${dateStr(S.day)}, ранок. ${MODES[S.mode].name.toLowerCase()} — далі вирішуєш ти.`, 'sys');
  checkEnding();
  save();
  render();
}

// ───────────────────────── перевірки після кожного кроку ─────────────────────────
function checks() {
  if (S.over) return;
  const L = LOC[S.loc];
  if (L.zone === 'podil' && (S.t >= 1420 || S.t < 300)) {
    if (!queued('curfew')) pushEvent('curfew');
  } else if (!isOpen(S.loc)) {
    const fb = L.zone === 'podil' ? (isOpen('yard') ? 'yard' : 'kontrakt') : 'dorm';
    log(`${L.name}: зачиняється. Тебе ввічливо, але наполегливо випроваджують.`, 'sys');
    S.loc = fb; S.desc = pick(LOC[fb].desc);
  }
  const ci = EXAM_DAYS[S.day];
  if (ci !== undefined) {
    const c = C(ci);
    if (c && c.exam === null && S.t > examEnd() && !queued('exam') && !queued('alert')) { c.exam = 0; c.missed = true; log(`Ти ${g('проґавив', 'проґавила')} іспит з «${esc(c.name)}». Це провал, але ще не кінець світу.${fx({ stress: 20 })}`, 'bad'); }
  }
  if (S.energy <= 0 && !queued('faint')) pushEvent('faint', {}, true);
  if (S.stress >= 100 && !queued('burnout')) pushEvent('burnout');
  if (S.loc === 'dorm' && S.t >= 180 && S.t < 420 && !queued('passout')) pushEvent('passout');
  if (S.rep >= 80) tryAch('popular');
}

function checkEnding() {
  if (S.over || S.queue.length) return;
  if (S.courses.length === 5 && S.courses.every((c) => c.exam !== null)) {
    S.over = true;
  }
}

function grade(t) {
  if (t >= 91) return 'A'; if (t >= 81) return 'B'; if (t >= 71) return 'C';
  if (t >= 65) return 'D'; if (t >= 60) return 'E'; if (t >= 35) return 'FX'; return 'F';
}

function post(roll) {
  checks();
  if (roll && !S.over && !S.queue.length && chance(roll === 'go' ? 0.1 : 0.25)) rollEvent();
  checkEnding();
  save();
  render();
}

// ───────────────────────── рендер ─────────────────────────
let sideOpen = false;
function render() {
  document.body.classList.remove('starting');
  $('#log').classList.toggle('hidden', !!S.over);
  renderSide();
  renderLog();
  const q0 = S.queue[0];
  renderPhoto(S.over ? 'old' : q0 && (METRO_EVENTS.includes(q0.id) || (q0.id === 'alert' && q0.p.metro)) ? 'metro' : S.loc);
  if (S.over) return renderEnding();
  const sc = $('#scene');
  let html = '';
  let buttons = [];
  if (S.queue.length) {
    const q = S.queue[0];
    const ev = EV[q.id];
    html += `<h2>${esc(ev.title)}</h2><p class="desc event">${ev.text(q.p)}</p><div class="acts">`;
    ev.choices(q.p).forEach((ch, i) => {
      buttons.push(() => choose(i));
      html += btn(i, ch.label, ch.hint, ch.disabled, ch.danger ? 'danger' : '');
    });
    html += '</div>';
  } else {
    const L = LOC[S.loc];
    html += `<h2>${esc(L.name)}</h2><p class="desc">${esc(S.desc)}${L.zone === 'left' && S.loc === 'dorm' ? (lightOn() ? ' <span class="muted">Світло є.</span>' : ' <b>Світла немає.</b> Блок освітлює лише гірлянда від павербанка Тараса.') : ''}</p>`;
    const acts = locActions();
    const main = acts.filter((x) => !x.inv);
    const inv = acts.filter((x) => x.inv);
    const go = travelActions();
    let n = 0;
    const group = (title, list, cls) => {
      if (!list.length) return;
      html += `<div class="group-title">${title}</div><div class="acts">`;
      list.forEach((x) => { const idx = n++; buttons.push(() => doAction(x)); html += btn(idx, x.label, x.hint, x.disabled, (x.danger ? 'danger ' : '') + (cls || '')); });
      html += '</div>';
    };
    const m = MODES[S.mode] || MODES.balance;
    const examToday = EXAM_DAYS[S.day] !== undefined && C(EXAM_DAYS[S.day]) && C(EXAM_DAYS[S.day]).exam === null;
    const auto = S.day >= 1 ? [
      { label: 'Прожити день', hint: `до ранку · режим «${m.name}»: ${m.hint}`, meta: true, disabled: examToday, run: () => autoRun('day') },
      { label: 'Прожити тиждень', hint: 'до ранку понеділка, із зупинками на важливому', meta: true, disabled: examToday, run: () => autoRun('week') },
      { label: `Режим: ${m.name}`, hint: 'натисни, щоб змінити: Сумлінно → Баланс → Чіл', meta: true, run: () => { S.mode = MODE_ORDER[(MODE_ORDER.indexOf(S.mode) + 1) % 3]; } },
    ] : [];
    group('Автопілот', auto, 'auto');
    group('Що робити', main);
    group('Телефон і рюкзак', inv);
    group('Куди піти', go, 'go');
  }
  sc.innerHTML = html;
  sc.querySelectorAll('button.act').forEach((b, i) => b.addEventListener('click', () => { if (!b.disabled) buttons[i](); }));
  sc.scrollTop = 0;
}
function btn(i, label, hint, disabled, cls) {
  return `<button class="act ${cls}" type="button" ${disabled ? 'disabled' : ''}><span class="k">${i < 9 ? i + 1 : '·'}</span><span><span class="lbl">${esc(label)}</span>${hint ? `<span class="hint">${esc(hint)}</span>` : ''}</span></button>`;
}
function renderLog() {
  const el = $('#log');
  el.innerHTML = S.log.map((l) => `<p class="${l.c}">${l.h}</p>`).join('');
  el.scrollTop = el.scrollHeight;
}
function bar(label, v, color, invert) {
  return `<div class="stat"><span>${label}</span><div class="bar"><i style="width:${Math.round(v)}%;background:${color}"></i></div><span class="n">${Math.round(v)}</span></div>`;
}
function milestonesHtml() {
  const d = S.day;
  const items = [];
  S.courses.forEach((c) => { if (!c.done && !c.failed && c.due >= d) items.push([c.due, `Дедлайн: ${c.short}`]); });
  if (d < 43) items.push([43, 'Контрольні (1–5 березня)']);
  if (d < SELF_STUDY[0]) items.push([SELF_STUDY[0], 'Тиждень самостійної роботи']);
  if (d <= SAZ_DAYS[1] && !S.flags.nextYear) items.push([Math.max(d, SAZ_DAYS[0]), 'Запис на вибіркові 2027–2028']);
  if (d <= FREE_RIDE_LAST) items.push([FREE_RIDE_LAST, 'Останній день безкоштовного проїзду']);
  if (d < SESSION_START) items.push([SESSION_START, 'Початок сесії']);
  for (const [ed, ci] of Object.entries(EXAM_DAYS)) { const c = S.courses[ci]; if (+ed >= d && c && c.exam === null) items.push([+ed, `Іспит: ${c.short}`]); }
  items.sort((a, b) => a[0] - b[0]);
  const top = items.filter((x) => x[0] > d || (x[0] === d && !/Іспит/.test(x[1]))).slice(0, 4);
  if (!top.length) return '';
  return `<div class="soon"><h3>Найближче</h3><ul>${top.map(([dd, txt]) => `<li><b>${dateStr(dd)}</b> ${esc(txt)}${dd - d <= 3 ? ' <span class="hot">скоро</span>' : ''}</li>`).join('')}</ul></div>`;
}

function todayHtml() {
  const d = S.day, t = S.t;
  const li = [];
  if (d === 0) li.push('<li class="next">00:00 — запис на вибіркові в САЗі</li>');
  const ex = EXAM_DAYS[d];
  if (ex !== undefined) {
    const c = C(ex);
    const st = c.exam !== null ? (c.missed || c.nodopusk ? 'провалено' : `складено: ${c.exam}/40`) : '';
    li.push(`<li class="${c.exam === null ? 'next exam' : 'done'}"><b>${hhmm(examStart())}</b> ІСПИТ: ${esc(c.short)} · ${bldShort(bldOf(c))}${st ? ` — ${st}` : ''}</li>`);
  }
  const slots = todaySlots();
  if (d >= 1 && d <= TEACHING_LAST && dow(d) >= 5 && !isSelfStudy(d)) li.push('<li class="muted">Вихідний, пар немає</li>');
  if (isTeachingDay(d)) {
    if (!slots.length) li.push('<li class="muted">Пар немає</li>');
    let nextMarked = false;
    slots.forEach((sl, i) => {
      const c = S.courses[sl.c];
      if (!c) return;
      const went = S.attended[`${d}-${i}`];
      const missed = !went && t > sl.s + 20;
      let cls = went ? 'done' : missed ? 'missed' : '';
      if (!went && !missed && !nextMarked) { cls = 'next'; nextMarked = true; }
      li.push(`<li class="${cls}"><b>${hhmm(sl.s)}</b> ${esc(c.short)} · ${sl.k === 'lec' ? 'лекція' : 'семінар'} · ${bldShort(bldOf(c))}${went ? ' ✓' : missed ? ' — пропущено' : ''}</li>`);
    });
  }
  S.courses.forEach((c) => {
    if (!c.done && !c.failed && c.due >= d && c.due - d <= 2) {
      li.push(`<li class="dl">Дедлайн ${c.due === d ? '<b>сьогодні 23:59</b>' : c.due - d === 1 ? 'завтра' : 'післязавтра'}: ${esc(c.short)} (${Math.round(c.prog)}%)</li>`);
    }
  });
  const bo = (S.blackout || []).slice().sort((a, b) => a[0] - b[0]);
  let light = '';
  if (bo.length) {
    light = bo.map(([a, b]) => {
      const txt = `${hhmm(a)}–${b >= 1440 ? '24:00' : hhmm(b)}`;
      return t >= a && t < b ? `<b class="now">${txt}</b>` : t >= b ? `<s>${txt}</s>` : txt;
    }).join(', ');
  }
  if (isSelfStudy(d)) li.unshift('<li class="muted">Тиждень самостійної роботи — пар немає</li>');
  if (d >= SESSION_START && ex === undefined) li.unshift('<li class="muted">Сесія: сьогодні іспиту немає</li>');
  return `<div class="today"><h3>Сьогодні${d >= 1 ? ` · ${DOW[dow(d)]}, ${dateStr(d)}` : ''}</h3><ul>${li.join('') || '<li class="muted">Нічого не заплановано</li>'}</ul>
    <div class="light">Без світла в Харьку: ${light || 'відключень немає'}</div>
    <div class="curfew muted">Метро — до ~00:00, комендантська 01:00–05:00</div></div>`;
}

function renderSide() {
  const f = FACULTIES[S.fac];
  const stressColor = S.stress > 75 ? '#b23a2e' : S.stress > 50 ? '#d9822b' : '#7a8c4f';
  let h = `<div class="who">${esc(S.name)} · ${f.short}</div>`;
  const d0 = Math.max(0, S.day);
  const phase = S.day >= SESSION_START ? '<b>сесія</b>' : isSelfStudy(S.day) ? 'самостійна' : S.day >= 1 && S.day <= 105 ? `тиждень ${weekOf(S.day)}/15` : '';
  h += `<div class="when">${S.day >= 1 ? DOW[dow(S.day)] : 'Нд'}, ${S.day >= 1 ? dateStr(S.day) : '17 січня'} · <b>${hhmm(S.t)}</b>${phase ? ' · ' + phase : ''}</div>`;
  h += `<div class="where">${esc(LOC[S.loc].name)}</div>`;
  if (LOC[S.loc].zone === 'left' && S.loc !== 'punkt') {
    const off = offWindow(); const nx = nextOffWindow();
    if (off) h += `<span class="badge off">Світла немає до ${off[1] >= 1440 ? '24:00' : hhmm(off[1])}</span>`;
    else if (nx) h += `<span class="badge">Наступне відключення о ${hhmm(nx[0])}</span>`;
  }
  if (S.t >= 1350 && LOC[S.loc].zone === 'podil') h += '<span class="badge alarm">Метро скоро зачиниться</span>';
  h += todayHtml();
  h += milestonesHtml();
  h += `<div class="mini">Енергія ${Math.round(S.energy)} · Ситість ${Math.round(S.hunger)} · Нерви ${Math.round(S.stress)} · Заряд ${Math.round(S.battery)} · ${Math.round(S.money)} грн</div>`;
  h += '<button class="toggle" type="button" id="side-toggle">Деталі ▾</button>';
  h += '<div class="collapsible">';
  h += '<h3>Стан</h3>';
  h += bar('Енергія', S.energy, '#3d8b5a');
  h += bar('Ситість', S.hunger, '#d9822b');
  h += bar('Нерви', S.stress, stressColor);
  h += bar('Заряд', S.battery, '#2f5d9b');
  h += bar('Репутація', S.rep, '#7b4fa0');
  h += `<div class="money">${Math.round(S.money)} грн${S.pb >= 0 ? ` <span class="muted" style="font-weight:400;font-size:13px">· павербанк ${S.pb}/3</span>` : ''}</div>`;
  h += '<h3>Курси</h3><table class="courses">';
  S.courses.forEach((c) => {
    const status = c.done ? `здано ${c.tp}/20` : c.failed ? 'провалено' : `${Math.round(c.prog)}%, до ${dateStr(c.due)}`;
    const mid = c.mid !== null ? ` · контр. ${c.mid}/15` : '';
    const ex = c.exam !== null ? ` · іспит ${c.exam}/40` : '';
    h += `<tr><td>${esc(c.short)}<div class="sub">завдання: ${status}${mid}${ex}</div></td><td class="num">знання ${Math.round(c.know)}%<div class="sub">бали ${semPts(c)}/60</div></td></tr>`;
  });
  if (S.courses.length < 5) h += '<tr><td colspan="2" class="muted">Вибірковий курс — після САЗу</td></tr>';
  h += '</table>';
  const inv = [];
  if (S.food) inv.push(`їжа в гуртожитку × ${S.food}`);
  if (S.items.energy) inv.push(`енергетик × ${S.items.energy}`);
  if (S.items.lunch) inv.push(`ссобойка × ${S.items.lunch}`);
  S.courses.forEach((c) => { if (c.shp) inv.push(`шпора: ${esc(c.short)}`); });
  if (S.flags.org && S.flags.org !== 'none') inv.push({ sk: 'бейдж Студколегіуму', debate: 'значок дебатного клубу', vol: 'футболка волонтерського хабу', cinema: 'абонемент кіноклубу' }[S.flags.org]);
  if (S.flags.job) inv.push('фартух бариста');
  h += `<h3>Рюкзак</h3>${inv.length ? `<ul class="inv">${inv.map((x) => `<li>${x}</li>`).join('')}</ul>` : '<div class="muted">порожньо</div>'}`;
  h += '</div>';
  const side = $('#side');
  side.innerHTML = h;
  const tg = $('#side-toggle');
  side.classList.toggle('open', sideOpen);
  if (tg) {
    tg.textContent = sideOpen ? 'Сховати ▴' : 'Деталі ▾';
    tg.addEventListener('click', () => { sideOpen = !sideOpen; side.classList.toggle('open', sideOpen); tg.textContent = sideOpen ? 'Сховати ▴' : 'Деталі ▾'; });
  }
}

// У режимі звичайної прокрутки (планшети, телефони) після дії показуємо кінець журналу і нові варіанти.
function focusScene() {
  const sc = $('#scene');
  if (!sc || getComputedStyle(sc).overflowY === 'auto') return;
  const top = sc.getBoundingClientRect().top + window.scrollY;
  const sideH = window.innerWidth <= 860 ? ($('#side').offsetHeight || 0) : 0;
  window.scrollTo({ top: Math.max(0, top - sideH - Math.min(220, window.innerHeight * 0.3)), behavior: 'smooth' });
}

function choose(i) {
  const q = S.queue[0];
  if (!q) return;
  const ev = EV[q.id];
  const ch = ev.choices(q.p)[i];
  if (!ch || ch.disabled) return;
  S.queue.shift();
  log(`<b>${esc(ev.title)}:</b> ${esc(ch.label)}`, 'choice');
  ch.act(q.p);
  post(false);
  focusScene();
}
function doAction(x) {
  if (x.disabled) return;
  if (x.meta) { x.run(); if (!S.auto) { save(); render(); } focusScene(); return; }
  if (!x.go) log(`→ ${esc(x.label)}`, 'choice');
  x.run();
  post(x.inv ? false : x.go ? 'go' : true);
  focusScene();
}

// ───────────────────────── фінал ─────────────────────────
function renderEnding() {
  const rows = S.courses.map((c) => {
    const tot = semPts(c) + (c.exam || 0);
    return { c, tot, g: grade(tot) };
  });
  const fails = rows.filter((r) => r.tot < 60).length;
  const avg = rows.reduce((a, r) => a + r.tot, 0) / rows.length;
  if (!fails) S.ach.survivor = true; else delete S.ach.survivor;
  if (!S.flags.usedCrib && S.flags.refusedCrib) S.ach.honest = true;

  let title, text;
  if (fails >= 3) {
    title = 'Академвідпустка на горизонті';
    text = `Три й більше FX. Деканат пропонує додатковий період семестру (з 17 травня), а Тарас — не панікувати: «Половина моїх друзів через це пройшла». Літо буде навчальним.`;
  } else if (fails >= 2) {
    title = 'Перездачі та бліде обличчя деканату';
    text = `Два FX. Попереду — перездачі, розмова з деканатом і довгі вечори в бібліотеці. Тарас обіцяє, що в нього було так само — і нічого, третій курс. Могилянка дає другий шанс, але його треба заслужити.`;
  } else if (fails === 1) {
    title = 'Майже!';
    text = 'Чотири курси закрито, один — на перездачу в додатковий період. Не катастрофа: половина могилянців має історію про «ту саму перездачу». Тепер вона є й у тебе.';
  } else if (avg >= 90) {
    title = S.rep >= 70 ? 'Зірка Могилянки' : g('Відмінник Подолу', 'Відмінниця Подолу');
    text = S.rep >= 70
      ? `Найвищі бали, сотня друзів, тебе знають навіть коти біля корпусу. Тарас тихо плаче від гордості. Ти ${g('довів', 'довела')}, що можна і вчитися, і жити.`
      : `Найвищі бали з усіх курсів. Ти ${g('бачив', 'бачила')} бібліотеку частіше, ніж сонце, але воно того варте. Можливо, наступного семестру — більше прогулянок Подолом?`;
  } else {
    title = g('Ти вижив!', 'Ти вижила!');
    text = 'Усі п’ять курсів закрито. Не ідеально, зате чесно і без втрат. Семестр позаду — і він був зимовий, з відключеннями й тривогами. Після такого літня сесія не страшна. (Страшна, але нехай.)';
  }
  const extra = [];
  if (S.flags.skElected) extra.push('А ще ти тепер у Студентському колегіумі — голос свого факультету.');
  if (S.cnt.shifts >= 15) extra.push('Кав’ярня на Подолі пропонує тобі постійну ставку. Здається, бариста — твоє друге покликання.');
  if (S.cnt.donated >= 1000) extra.push(`За семестр ти ${g('задонатив', 'задонатила')} ${S.cnt.donated} грн. Дякуємо!`);
  if (S.flags.nextYear) extra.push(`На наступний рік ти вже записав${g('ся', 'лася')} на «${esc(S.flags.nextYear)}».`);
  if (S.cnt.library >= 40) extra.push('Бібліотекарки знають тебе на ім’я і мають для тебе «твій» стіл.');

  const ach = Object.keys(S.ach).filter((k) => S.ach[k] && ACH[k]).map((k) => ACH[k]);
  const share = `Могилянка: семестр виживання — ${S.name} (${FACULTIES[S.fac].short}): ${rows.map((r) => `${r.c.short} ${r.g}`).join(', ')}. «${title}»`;

  $('#scene').innerHTML = `<div class="start">
    <h2>${esc(title)}</h2>
    <p>${text}</p>
    ${extra.map((e) => `<p>${e}</p>`).join('')}
    <table class="grades"><tr><th>Курс</th><th>Бали</th><th>Іспит</th><th>Разом</th><th></th></tr>
    ${rows.map((r) => `<tr><td>${esc(r.c.name)}</td><td>${semPts(r.c)}</td><td>${r.c.nodopusk ? 'недопуск' : r.c.missed ? 'не з’явився' : r.c.exam}</td><td>${r.tot}</td><td class="g">${r.g}</td></tr>`).join('')}
    </table>
    <h3 class="group-title">Досягнення</h3>
    <div class="ach">${ach.length ? ach.map((a) => `<span>${esc(a)}</span>`).join('') : '<em class="muted">поки жодного</em>'}</div>
    <div class="row">
      <button class="primary" id="again" type="button">Грати знову</button>
      <button class="act" id="share" type="button" style="display:inline-block">Скопіювати результат</button>
    </div>
  </div>`;
  $('#again').addEventListener('click', () => { wipe(); startScreen(); });
  $('#share').addEventListener('click', () => {
    const b = $('#share');
    const done = () => { b.textContent = 'Скопійовано!'; };
    if (navigator.clipboard) navigator.clipboard.writeText(share).then(done, () => prompt('Скопіюй:', share));
    else prompt('Скопіюй:', share);
  });
  save();
}

// ───────────────────────── старт ─────────────────────────
function startScreen() {
  S = null;
  renderPhoto('old');
  document.body.classList.add('starting');
  $('#log').classList.remove('hidden');
  $('#side').innerHTML = `<div class="who">Ласкаво просимо</div><p class="muted">Тут з’являться твої стати, курси і рюкзак.</p>
    <h3 style="margin:14px 0 6px;font-size:12px;text-transform:uppercase;letter-spacing:.08em;color:var(--muted)">Про гру</h3>
    <p style="line-height:1.5">Справжній весняний семестр НаУКМА: 15 тижнів, контрольні, тиждень самостійної роботи і сесія з п’ятьма іспитами. Пари, САЗ, дедлайни, Поділ, тривоги й графіки відключень. Скласти все — і лишитися людиною.</p>`;
  $('#log').innerHTML = '';
  const saved = load();
  let fac = 'fgn';
  const facs = Object.entries(FACULTIES).map(([k, f]) => `<button class="fac ${k === fac ? 'sel' : ''}" data-k="${k}" type="button"><b>${f.short} — ${esc(f.name)}</b><span>${esc(f.blurb)}</span><em>${esc(f.bonusText)}</em></button>`).join('');
  $('#scene').innerHTML = `<div class="start">
    <h2>Могилянка: семестр виживання</h2>
    <p>Січень 2027-го. Ти — першокурсник Києво-Могилянської академії, і перший семестр уже якось пережив. Попереду весняний: Поділ, кава по 80, пари в укриттях, графіки відключень по 12 годин, комендантська о першій ночі, безкоштовне метро і САЗ, що падає рівно опівночі.</p>
    <p class="muted">Семестр триває стільки ж, скільки справжній: з 18 січня до 2 травня, а сесія — до 15 травня. Звичайні дні можна прожити автопілотом. Сон автопілотом, на жаль, не працює.</p>
    ${saved && !saved.over ? `<div class="row" style="margin-top:6px"><button class="primary" id="cont" type="button">Продовжити: ${esc(saved.name)}, день ${saved.day}</button></div>` : ''}
    <div class="field"><label for="nm">Як тебе звати?</label><input id="nm" maxlength="24" placeholder="Наприклад, Оля" value=""></div>
    <div class="field"><label>Хто ти?</label><div class="facs sexes"><button class="fac sex sel" data-s="m" type="button"><b>Студент</b><span>«Ти вступив»</span></button><button class="fac sex" data-s="f" type="button"><b>Студентка</b><span>«Ти вступила»</span></button></div></div>
    <div class="field"><label>Факультет</label><div class="facs">${facs}</div></div>
    <div class="row"><button class="primary" id="go" type="button">Вступити!</button></div>
  </div>`;
  let sex = 'm';
  $('#scene').querySelectorAll('.fac[data-k]').forEach((b) => b.addEventListener('click', () => {
    fac = b.dataset.k;
    $('#scene').querySelectorAll('.fac[data-k]').forEach((x) => x.classList.toggle('sel', x === b));
  }));
  $('#scene').querySelectorAll('.fac[data-s]').forEach((b) => b.addEventListener('click', () => {
    sex = b.dataset.s;
    $('#scene').querySelectorAll('.fac[data-s]').forEach((x) => x.classList.toggle('sel', x === b));
  }));
  if ($('#cont')) $('#cont').addEventListener('click', () => { S = saved; render(); });
  $('#go').addEventListener('click', () => {
    const name = ($('#nm').value || '').trim() || 'Спудей';
    S = newState(name, fac);
    S.sex = sex;
    setupDay();
    S.blackout = [[1140, 1440]]; S.alertAt = null; S.alertDone = true;
    log(`${esc(name)}, ${FACULTIES[fac].short}. Перший курс. Поїхали.`, 'day');
    pushEvent('intro');
    save();
    render();
  });
}

// клавіатура: 1–9
document.addEventListener('keydown', (e) => {
  if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const n = parseInt(e.key, 10);
  if (n >= 1 && n <= 9) {
    const bs = [...document.querySelectorAll('#scene button.act')];
    const b = bs[n - 1];
    if (b && !b.disabled) { e.preventDefault(); b.click(); }
  }
});

$('#btn-new').addEventListener('click', () => {
  if (!S || S.over || confirm('Почати нову гру? Поточний прогрес буде втрачено.')) { wipe(); startScreen(); }
});
$('#btn-help').addEventListener('click', () => { const d = $('#help'); if (d.showModal) d.showModal(); });

// для тестів
window.__mq = { get S() { return S; } };

const saved = load();
if (saved && !saved.over && saved.v === 1) { S = saved; render(); }
else startScreen();
})();
