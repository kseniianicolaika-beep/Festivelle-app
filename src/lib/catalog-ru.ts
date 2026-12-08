// Russian sample content for every catalog template (the English one is `sample` in the catalog files).
// Previews show every design in the visitor's language: festivelle.love/ru and a Russian studio use these.
// Date and age come from the English sample; only names, venue and city differ. Goa venues stay in Latin script
// where they are proper nouns; cities are written in Russian.
export type RuSample = { partner1: string; partner2?: string; venue: string; city: string };

const s = (partner1: string, partner2: string | undefined, venue: string, city: string): RuSample => ({ partner1, ...(partner2 ? { partner2 } : {}), venue, city });
const one = (partner1: string, venue = "", city = "") => s(partner1, undefined, venue, city);

export const SAMPLES_RU: Record<string, RuSample> = {
  // Weddings
  "ashwem-dusk": s("Аня", "Роман", "Ashwem Beach", "Гоа"),
  "lisbon-letter": s("Клара", "Максим", "Церковь Непорочного Зачатия", "Панджим"),
  maharani: s("Алина", "Кирилл", "Taj Fort Aguada", "Гоа"),
  "neva-monogram": s("Анна", "Марк", "Дворец бракосочетания №1", "Санкт-Петербург"),
  "mogra-bloom": s("Мира", "Артём", "Kalari Kovilakom", "Керала"),
  "haldi-sun": s("Пуджа", "Никхил", "Casa Anjuna", "Гоа"),
  "noor-nikah": s("Зара", "Имран", "The Leela Palace", "Гоа"),
  "starlit-sangeet": s("Рия", "Дев", "W Goa", "Вагатор"),
  "gatsby-vows": s("Софья", "Иван", "Отель «Метрополь»", "Москва"),
  "vologda-lace": s("Ольга", "Дмитрий", "Храм Святой Троицы", "Москва"),
  "gzhel-garden": s("Вера", "Илья", "Усадьба Архангельское", "Москва"),
  "mehendi-ambi": s("Симран", "Арджун", "Ahilya by the Sea", "Гоа"),
  "sage-linen": s("Эмма", "Лев", "Quinta da Regaleira", "Синтра"),
  "terracotta-table": s("Мария", "Викрам", "Villa Assagao", "Гоа"),
  "lotus-vows": s("Наташа", "Радж", "Cidade de Goa", "Гоа"),
  "our-polaroids": s("Лена", "Саша", "Фонтаиньяс", "Панджим"),
  // Engagements
  solitaire: s("Майя", "Артур", "Villa Fontainhas", "Панджим"),
  "champagne-toast": s("Кристина", "Макс", "Thalassa", "Вагатор"),
  "roka-marigold": s("Ишита", "Варун", "Родительский дом", "Дели"),
  "moscow-evening": s("Алиса", "Кирилл", "Особняк на Остоженке", "Москва"),
  "ring-ceremony": s("Кавья", "Рахул", "Taj Exotica", "Гоа"),
  "she-said-yes": s("Нина", "Тимур", "Cola Beach", "Гоа"),
  "wisteria-promise": s("Элла", "Никита", "Оранжерея в саду Эштрела", "Лиссабон"),
  "snapshots-of-us": s("Ксюша", "Глеб", "Riverside Garden", "Пуне"),
  // Anniversaries
  "pearl-years": s("Елена", "Виктор", "The Lisbon Room", "Гоа"),
  "ruby-devotion": s("Маргарита", "Давид", "Отель «Савой»", "Лондон"),
  "golden-jubilee": s("Галина", "Николай", "Umaid Bhawan", "Джодхпур"),
  "then-and-now": s("Ирина", "Павел", "Дома", "Гоа"),
  "silver-birch": s("Татьяна", "Сергей", "Ресторан «Пушкин»", "Москва"),
  "champagne-decade": s("Ева", "Лев", "The Gatsby Room", "Мумбаи"),
  // Birthdays
  "champagne-noir": one("Наташа", "Thalassa", "Вагатор"),
  "dirty-thirty": one("Полина", "Soho House", "Мумбаи"),
  "forty-fabulous": one("Даниил", "Джаз-клуб", "Лондон"),
  "fifty-garden": one("Светлана", "Sunday Garden", "Бангалор"),
  "sixty-blessings": one("Рамеш", "Родительский дом", "Ченнаи"),
  sundowner: one("Тая", "Hilltop", "Вагатор"),
  "den-rozhdeniya": one("Маша", "Кафе «Пушкин»", "Москва"),
  "velvet-cake": one("Софья", "Le Petit", "Дели"),
  // Children's parties
  "balloon-parade": one("Мила", "Наш сад", "Ассагао"),
  "under-the-sea": one("Лёва", "Baga Beach", "Гоа"),
  starship: one("Артём", "Планетарий", "Пуне"),
  "sleepy-moon": one("Ева", "Дома", "Гоа"),
  "sunshine-picnic": one("Варя", "Парк Каббон", "Бангалор"),
  "little-artist": one("Кира", "Арт-студия", "Мумбаи"),
  "princess-castle": one("Саша", "Дворец «Солнечный»", "Москва"),
  "jungle-safari": one("Илья", "Парк дикой природы", "Гоа"),
  // Baby showers
  "cloud-nine": s("Даша", "Сергей", "Casa Susegad", "Лотулим"),
  "godh-bharai": s("Неха", "Рохит", "Родительский дом", "Пуне"),
  "little-star": s("Люся", "Борис", "Чайный салон", "Лондон"),
  "blush-bundle": s("Мира", "Алекс", "Розовый сад", "Гоа"),
  "bump-portrait": s("Анна", "Иван", "Фотостудия «Свет»", "Москва"),
  "sage-lullaby": s("Яна", "Олег", "Garden House", "Лиссабон"),
  // Greetings
  "love-letter": one("Бабушка Ольга"),
  "many-happy-returns": one("Арсений"),
  "festival-of-lights": one("Семья Шарма"),
  "eid-mubarak": one("Тётя Фарах"),
  "merry-christmas": one("Дорогие друзья"),
  "s-novym-godom": one("Мама и папа"),
  maslenitsa: one("Бабушка"),
  "with-gratitude": one("Доктор Мехта"),
  "welcome-little-one": one("Малышка Зоя"),
  "memory-portrait": one("Папа"),
  // Events
  "petal-brunch": one("София", "The Courtyard", "Ассагао"),
  "mehndi-mimosa": one("Ананья", "Casa Anjuna", "Анджуна"),
  "fontainhas-eve": s("Аня", "Роман", "Villa Fontainhas", "Панджим"),
  "midnight-toast": s("Елена", "Андрей", "The Lisbon Room", "Панджим"),
  "pink-or-blue": s("Катя", "Саша", "Наш сад", "Сиолим"),
  "sealed-secret": s("Оля", "Дима", "Кафе «Сад»", "Москва"),
  "chapel-doves": one("Малыш Лёва", "Церковь Непорочного Зачатия", "Панджим"),
  "kupol-krestiny": one("Миша", "Храм Святителя Николая", "Москва"),
  // Holidays
  deepotsav: one("Семья Капур", "У нас дома, Порворим", "Гоа"),
  "midnight-fir": one("Семья Д’Суза", "У нас дома, Фонтаиньяс", "Панджим, Гоа"),
  "midnight-countdown": one("Семья Волковых", "Вилла у моря, Морджим", "Гоа"),
  "easter-willow": one("Семья Соколовых", "Бранч в саду, Алдона", "Гоа"),
  gulaal: one("Семья Мехта", "Терраса на крыше, Панджим", "Гоа"),
  "eid-dawat": one("Семья Шейх", "У нас дома, Маргао", "Гоа"),
  // Business
  "onyx-gala": one("Студия Lumen", "W Goa", "Вагатор, Гоа"),
  "sunset-terrace": one("Kite & Co.", "The Rooftop at Thalassa", "Сиолим, Гоа"),
  "summit-grid": one("Дизайн-саммит Гоа", "Kala Academy", "Панджим, Гоа"),
  "azulejo-forum": one("Форум наследия Гоа", "Fundação Oriente", "Панджим, Гоа"),
  "eclipse-launch": one("Aurora от Lumen", "Sunset Studio", "Анджуна, Гоа"),
  "the-unveiling": one("Maison Mira", "Sunaparanta Centre for the Arts", "Алтиньо, Панджим"),
  "hello-badge": one("Основатели Гоа", "Cohive", "Панджим, Гоа"),
  constellation: one("Клуб основателей Гоа", "Bodega Café", "Панджим, Гоа"),
  // Social
  "long-table": s("Елена", "Марк", "Villa Moira", "Мойра, Гоа"),
  "the-cloche": one("Кирилл", "Fontainhas Kitchen", "Панджим, Гоа"),
  "griha-pravesh": s("Майя", "Арджун", "Наш новый дом", "Салигао, Гоа"),
  novoselye: s("Ольга", "Дмитрий", "Наш новый дом", "Морджим, Гоа"),
  "cap-and-laurel": one("Артём", "Большой зал, Kala Academy", "Панджим, Гоа"),
  "next-chapter": one("Доктор Наталья Орлова", "The Lisbon Room", "Панджим, Гоа"),
  // World — birthdays, children's parties, business, social
  "milestone-soiree": one("Изабелла", "The Glasshouse", "Лондон"),
  "bloom-birthday": one("Клементина", "Сад за стеной", "Котсуолдс"),
  "little-explorers": one("Тимофей", "Холм у луга", "Бат"),
  "fairy-garden": one("Лиза", "Старый сад", "Кент"),
  carousel: one("Амели", "Павильон в саду", "Брайтон"),
  "jazz-supper": one("Фёдор", "Le Salon Bleu", "Париж"),
  "gallery-opening": one("Мира Окафор: Линии прилива", "Галерея Двенадцать", "Копенгаген"),
  "boardroom-summit": one("Саммит лидеров Northbridge", "Harbour Convention Centre", "Сингапур"),
  "annual-awards": one("Премия Meridian Group", "Большой бальный зал", "Дубай"),
  "launch-lab": one("Halo One", "Studio Nine", "Берлин"),
  "rooftop-mixer": one("Вечер основателей на крыше", "Level 32 Rooftop", "Нью-Йорк"),
  // Destinations — India
  "goa-sunset-vows": s("Анна", "Кабир", "Лужайка на утёсе", "Вагатор, Гоа"),
  "udaipur-lakeside": s("Наина", "Арджун", "Павильон на озере", "Удайпур"),
  "jaipur-pink-city": s("Тара", "Викрам", "Розовый двор", "Джайпур"),
  "kerala-backwaters": s("Анджали", "Томас", "Дом у лагуны", "Кумараком, Керала"),
  "mumbai-marine-drive": s("Зоя", "Арьян", "Терраса у моря", "Мумбаи"),
  "delhi-haveli": s("Ира", "Самар", "Двор хавели", "Старый Дели"),
  "rishikesh-ganga": s("Кира", "Нил", "Терраса у реки", "Ришикеш"),
};

// Russian display names for templates whose English name differs (the English UI never shows Russian names).
export const NAMES_RU: Record<string, string> = {
  "den-rozhdeniya": "День рождения",
  "s-novym-godom": "С Новым годом",
  novoselye: "Новоселье",
};
