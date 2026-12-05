import {
  Sandwich,
  UtensilsCrossed,
  Beef,
  Pizza,
  Salad,
  Cookie,
  CupSoda,
  Wine,
  type LucideIcon,
} from 'lucide-react';
import { BUSINESS_INFO } from './businessInfo';

// ============================================================================
// Single source of truth for the menu.
//
// Extracted from the Menu component so the same data drives: the interactive
// menu, the /admin availability + price editor, and the Menu/MenuItem
// schema.org JSON-LD for SEO. Nothing here touches the DOM or React state.
// ============================================================================

export type Lang = 'en' | 'he' | 'ar' | 'ru' | 'el';
export type LocalizedString = Record<Lang, string>;
export type BadgeKey = 'popular' | 'gf' | 'vegan' | 'spicy' | 'new';

export interface Variant {
  id: string;
  label: LocalizedString;
  extra?: number; // additional shekels on top of base price
}

export interface MenuItem {
  id: string;
  name: LocalizedString;
  description?: LocalizedString;
  price: number; // shekels
  image?: string; // optional dish photo (front face of 3D card)
  imageIllustrative?: boolean;
  drinkForm?: 'can' | 'bottle' | 'keg' | 'glass';
  imageCredit?: MenuImageCredit;
  variants?: Variant[];
  badges?: BadgeKey[];
}

export interface MenuImageCredit {
  author: string;
  url: string;
  license: string;
  licenseUrl?: string;
}

export interface MenuAddon {
  id: string;
  name: LocalizedString;
  price: string;
}

export interface MenuCategory {
  id: string;
  name: LocalizedString;
  Icon: LucideIcon;
  items: MenuItem[];
  addons?: MenuAddon[];
}

export const WHATSAPP_NUMBER = BUSINESS_INFO.whatsapp.international;

export const BADGE_LABELS: Record<BadgeKey, LocalizedString> = {
  popular: {
    en: 'Popular',
    he: 'פופולרי',
    ar: 'الأكثر طلباً',
    ru: 'Популярно',
    el: 'Δημοφιλές',
  },
  gf: {
    en: 'Gluten-free',
    he: 'ללא גלוטן',
    ar: 'بدون غلوتين',
    ru: 'Без глютена',
    el: 'Χωρίς γλουτένη',
  },
  vegan: { en: 'Vegan', he: 'טבעוני', ar: 'نباتي بالكامل', ru: 'Веган', el: 'Βίγκαν' },
  spicy: { en: 'Spicy', he: 'חריף', ar: 'حار', ru: 'Острый', el: 'Καυτερό' },
  new: { en: 'New', he: 'חדש', ar: 'جديد', ru: 'Новинка', el: 'Νέο' },
};

// Dietary/attribute badges customers can filter by (excludes "popular", which
// is a promo flag rather than a filterable attribute — handled separately).
export const FILTERABLE_BADGES: BadgeKey[] = ['popular', 'vegan', 'gf', 'spicy', 'new'];

const PITA_VARIANTS: Variant[] = [
  {
    id: 'chicken',
    label: { en: 'Chicken', he: 'עוף', ar: 'دجاج', ru: 'Курица', el: 'Κοτόπουλο' },
  },
  {
    id: 'kebab',
    label: { en: 'Kebab', he: 'קבב', ar: 'كباب', ru: 'Кебаб', el: 'Κεμπάπ' },
    extra: 5,
  },
  {
    id: 'white-meat',
    label: {
      en: 'White-meat skewers',
      he: 'לבן שיפודים',
      ar: 'أسياخ لحم أبيض',
      ru: 'Шашлык из белого мяса',
      el: 'Σουβλάκια λευκού κρέατος',
    },
    extra: 5,
  },
  {
    id: 'gyros',
    label: {
      en: 'White-meat gyros',
      he: 'לבן שווארמה (גירוס)',
      ar: 'شاورما لحم أبيض (غيروس)',
      ru: 'Гирос из белого мяса',
      el: 'Γύρος λευκού κρέατος',
    },
    extra: 10,
  },
  {
    id: 'vegan',
    label: { en: 'Vegan', he: 'טבעוני', ar: 'نباتي بالكامل', ru: 'Веган', el: 'Βίγκαν' },
    extra: 5,
  },
  {
    id: 'sausage',
    label: { en: 'Sausage', he: 'נקניקיות', ar: 'نقانق', ru: 'Сосиски', el: 'Λουκάνικα' },
    extra: 5,
  },
];

const PLATE_VARIANTS: Variant[] = [
  {
    id: 'chicken',
    label: { en: 'Chicken', he: 'עוף', ar: 'دجاج', ru: 'Курица', el: 'Κοτόπουλο' },
  },
  {
    id: 'kebab',
    label: { en: 'Kebab', he: 'קבב', ar: 'كباب', ru: 'Кебаб', el: 'Κεμπάπ' },
    extra: 10,
  },
  {
    id: 'white-meat',
    label: {
      en: 'White-meat skewers',
      he: 'לבן שיפודים',
      ar: 'أسياخ لحم أبيض',
      ru: 'Шашлык из белого мяса',
      el: 'Σουβλάκια λευκού κρέατος',
    },
    extra: 10,
  },
  {
    id: 'vegan',
    label: { en: 'Vegan', he: 'טבעוני', ar: 'نباتي بالكامل', ru: 'Веган', el: 'Βίγκαν' },
    extra: 5,
  },
  {
    id: 'sausage',
    label: { en: 'Sausage', he: 'נקניקיות', ar: 'نقانق', ru: 'Сосиски', el: 'Λουκάνικα' },
    extra: 15,
  },
];

const GLUTEN_FREE_PITA_VARIANTS: Variant[] = [
  {
    id: 'chicken',
    label: { en: 'Chicken', he: 'עוף', ar: 'دجاج', ru: 'Курица', el: 'Κοτόπουλο' },
  },
  {
    id: 'white-meat',
    label: { en: 'White meat', he: 'בשר לבן', ar: 'لحم أبيض', ru: 'Белое мясо', el: 'Λευκό κρέας' },
  },
  {
    id: 'kebab',
    label: {
      en: 'Lamb kebab',
      he: 'קבב טלה',
      ar: 'كباب لحم ضأن',
      ru: 'Кебаб из ягнёнка',
      el: 'Κεμπάπ αρνί',
    },
  },
  {
    id: 'sausage',
    label: { en: 'Sausage', he: 'נקניקיות', ar: 'سجق', ru: 'Сосиски', el: 'Λουκάνικα' },
  },
  {
    id: 'vegan',
    label: { en: 'Vegan', he: 'טבעוני', ar: 'نباتي بالكامل', ru: 'Веган', el: 'Βίγκαν' },
  },
  {
    id: 'gyros',
    label: { en: 'Gyros', he: 'גירוס', ar: 'غيروس', ru: 'Гирос', el: 'Γύρος' },
    extra: 5,
  },
  {
    id: 'steak',
    label: { en: 'Steak', he: 'סטייק', ar: 'ستيك', ru: 'Стейк', el: 'Μπριζόλα' },
    extra: 5,
  },
];

export const MENU_CATEGORIES: MenuCategory[] = [
  {
    id: 'pita',
    name: { en: 'Pita', he: 'פיתה', ar: 'بيتا', ru: 'Пита', el: 'Πίτα' },
    Icon: Sandwich,
    items: [
      {
        id: 'pita-souvlaki',
        image: '/gallery/IMG-20251205-WA0032-400.webp',
        name: {
          en: 'Souvlaki Pita',
          he: 'פיתה סובלאקי',
          ar: 'بيتا سوفلاكي',
          ru: 'Пита сувлаки',
          el: 'Πίτα σουβλάκι',
        },
        description: {
          en: 'Charcoal-grilled skewer in fresh Greek pita, our house tzatziki or spicy sauce, ripe tomato, crisp lettuce, onion, golden chips.',
          he: 'שיפוד צלוי על האש בפיתה יוונית טרייה, צזיקי הבית או רוטב חריף, עגבנייה, חסה, בצל, צ׳יפס זהוב.',
          ar: 'سيخ مشوي على الفحم في بيتا يونانية طازجة، تزاتزيكي البيت أو الصلصة الحارة، طماطم، خس، بصل، بطاطس مقرمشة.',
          ru: 'Шашлык на углях в свежей греческой пите, наш домашний дзадзики или острый соус, помидор, салат, лук, золотистые чипсы.',
          el: 'Σουβλάκι ψημένο στα κάρβουνα σε φρέσκια ελληνική πίτα, τζατζίκι σπιτικό ή καυτερή σάλτσα, ντομάτα, μαρούλι, κρεμμύδι, χρυσές πατάτες.',
        },
        price: 30,
        badges: ['popular'],
        variants: PITA_VARIANTS,
      },
      {
        id: 'pita-gf',
        name: {
          en: 'Souvlaki Pita — Gluten-Free',
          he: 'פיתה סובלאקי ללא גלוטן',
          ar: 'بيتا سوفلاكي خالية من الغلوتين',
          ru: 'Пита сувлаки без глютена',
          el: 'Πίτα σουβλάκι χωρίς γλουτένη',
        },
        description: {
          en: 'Gluten-free pita with skewer of choice, house tzatziki or spicy, fresh vegetables and chips.',
          he: 'פיתה ללא גלוטן עם שיפוד לבחירה, צזיקי או חריף, ירקות טריים וצ׳יפס.',
          ar: 'بيتا خالية من الغلوتين مع سيخ حسب الاختيار، تزاتزيكي أو حار، خضروات طازجة وبطاطس.',
          ru: 'Пита без глютена с шашлыком на выбор, дзадзики или острый соус, свежие овощи и чипсы.',
          el: 'Πίτα χωρίς γλουτένη με σουβλάκι επιλογής, τζατζίκι ή καυτερό, φρέσκα λαχανικά και πατάτες.',
        },
        price: 40,
        badges: ['gf'],
        variants: GLUTEN_FREE_PITA_VARIANTS,
      },
      {
        id: 'laffa-kebab',
        name: {
          en: 'Kebab laffa',
          he: 'לפה קבב',
          ar: 'كباب بخبز لافا',
          ru: 'Кебаб в лаффе',
          el: 'Κεμπάπ σε λάφα',
        },
        price: 55,
      },
      {
        id: 'laffa-gf',
        name: {
          en: 'Gluten-free laffa',
          he: 'לפה ללא גלוטן',
          ar: 'خبز لافا خالٍ من الغلوتين',
          ru: 'Лаффа без глютена',
          el: 'Λάφα χωρίς γλουτένη',
        },
        price: 55,
        badges: ['gf'],
      },
    ],
    addons: [
      {
        id: 'double-skewer',
        name: {
          en: 'Add an extra skewer',
          he: 'תוספת שיפוד נוסף',
          ar: 'سيخ إضافي',
          ru: 'Дополнительный шашлык',
          el: 'Επιπλέον σουβλάκι',
        },
        price: '+15 ₪',
      },
    ],
  },
  {
    id: 'plates',
    name: { en: 'Plates', he: 'צלחות', ar: 'أطباق', ru: 'Тарелки', el: 'Πιάτα' },
    Icon: UtensilsCrossed,
    items: [
      {
        id: 'plate-souvlaki',
        image: '/gallery/IMG-20251205-WA0034-400.webp',
        name: {
          en: 'Souvlaki Plate',
          he: 'צלחת סובלאקי',
          ar: 'طبق سوفلاكي',
          ru: 'Тарелка сувлаки',
          el: 'Πιάτο σουβλάκι',
        },
        description: {
          en: 'Skewers of your choice, house tzatziki and spicy sauce, fresh tomato, onion, lettuce, golden chips.',
          he: 'שיפודים לבחירתכם, צזיקי וחריף הבית, עגבנייה, בצל, חסה, צ׳יפס זהוב.',
          ar: 'أسياخ من اختيارك، تزاتزيكي وصلصة حارة، طماطم، بصل، خس، بطاطس مقرمشة.',
          ru: 'Шашлык на выбор, домашний дзадзики и острый соус, помидор, лук, салат, золотистые чипсы.',
          el: 'Σουβλάκια της επιλογής σας, τζατζίκι και καυτερή σάλτσα, ντομάτα, κρεμμύδι, μαρούλι, χρυσές πατάτες.',
        },
        price: 50,
        variants: PLATE_VARIANTS,
      },
      {
        id: 'plate-gyros',
        image: '/gallery/IMG-20251205-WA0035-400.webp',
        name: {
          en: 'Gyros Plate',
          he: 'צלחת גירוס',
          ar: 'طبق غيروس',
          ru: 'Тарелка гирос',
          el: 'Πιάτο γύρος',
        },
        description: {
          en: 'Slow-roasted white-meat gyros, house tzatziki or spicy, fresh tomato, onion, lettuce, chips.',
          he: 'גירוס בשר לבן צלוי לאט, צזיקי או חריף, עגבנייה, בצל, חסה, צ׳יפס.',
          ar: 'غيروس لحم أبيض مشوي ببطء، تزاتزيكي أو حار، طماطم، بصل، خس، بطاطس.',
          ru: 'Гирос из белого мяса медленного приготовления, дзадзики или острый, помидор, лук, салат, чипсы.',
          el: 'Γύρος λευκού κρέατος αργής ψήσης, τζατζίκι ή καυτερό, ντομάτα, κρεμμύδι, μαρούλι, πατάτες.',
        },
        price: 70,
      },
    ],
  },
  {
    id: 'platters',
    name: { en: 'Platters', he: 'מגשים', ar: 'صواني', ru: 'Подносы', el: 'Μερίδες' },
    Icon: Beef,
    items: [
      {
        id: 'platter-couple',
        image: '/gallery/IMG-20251205-WA0037-400.webp',
        name: {
          en: 'Small platter',
          he: 'פלטה קטנה',
          ar: 'صينية صغيرة',
          ru: 'Маленькое ассорти',
          el: 'Μικρή ποικιλία',
        },
        price: 200,
        badges: ['popular'],
      },
      {
        id: 'platter-family',
        image: '/gallery/IMG-20251205-WA0038-400.webp',
        name: {
          en: 'Large platter',
          he: 'פלטה גדולה',
          ar: 'صينية كبيرة',
          ru: 'Большое ассорти',
          el: 'Μεγάλη ποικιλία',
        },
        price: 350,
      },
    ],
  },
  {
    id: 'pizza',
    name: {
      en: 'Pizza Gyros',
      he: 'פיצה גירוס',
      ar: 'بيتزا غيروس',
      ru: 'Пицца гирос',
      el: 'Πίτσα με γύρο',
    },
    Icon: Pizza,
    items: [
      {
        id: 'pizza-small',
        name: {
          en: 'Pizza Gyros — Small',
          he: 'פיצה גירוס קטנה',
          ar: 'بيتزا غيروس صغيرة',
          ru: 'Пицца гирос (маленькая)',
          el: 'Πίτσα με γύρο (μικρή)',
        },
        description: {
          en: 'Personal pizza topped with white-meat gyros and golden chips.',
          he: 'פיצה אישית בתוספת גירוס בשר לבן וצ׳יפס זהוב.',
          ar: 'بيتزا فردية مع غيروس لحم أبيض وبطاطس مقرمشة.',
          ru: 'Личная пицца с гиросом из белого мяса и золотистыми чипсами.',
          el: 'Ατομική πίτσα με γύρο λευκού κρέατος και χρυσές πατάτες.',
        },
        price: 50,
      },
      {
        id: 'pizza-medium',
        name: {
          en: 'Pizza Gyros — Medium',
          he: 'פיצה גירוס בינונית',
          ar: 'بيتزا غيروس متوسطة',
          ru: 'Пицца гирос (средняя)',
          el: 'Πίτσα με γύρο (μεσαία)',
        },
        price: 90,
      },
      {
        id: 'pizza-large',
        name: {
          en: 'Pizza Gyros — Large',
          he: 'פיצה גירוס גדולה',
          ar: 'بيتزا غيروس كبيرة',
          ru: 'Пицца гирос (большая)',
          el: 'Πίτσα με γύρο (μεγάλη)',
        },
        description: {
          en: 'Sharing-size pizza topped with white-meat gyros and golden chips.',
          he: 'פיצה גדולה לשיתוף בתוספת גירוס בשר לבן וצ׳יפס זהוב.',
          ar: 'بيتزا كبيرة للمشاركة مع غيروس لحم أبيض وبطاطس مقرمشة.',
          ru: 'Большая пицца для компании с гиросом из белого мяса и золотистыми чипсами.',
          el: 'Μεγάλη πίτσα για μοίρασμα με γύρο λευκού κρέατος και χρυσές πατάτες.',
        },
        price: 110,
      },
    ],
  },
  {
    id: 'salads',
    name: { en: 'Salads', he: 'סלטים', ar: 'سلطات', ru: 'Салаты', el: 'Σαλάτες' },
    Icon: Salad,
    items: [
      {
        id: 'greek-salad',
        name: {
          en: 'Greek Salad',
          he: 'סלט יווני',
          ar: 'سلطة يونانية',
          ru: 'Греческий салат',
          el: 'Ελληνική σαλάτα',
        },
        description: {
          en: 'Tomato, cucumber, bell pepper, onion, Kalamata olives and feta — dressed with lemon and olive oil.',
          he: 'עגבנייה, מלפפון, פלפל, בצל, זיתי קלמטה ופטה קרמית — בלימון ושמן זית.',
          ar: 'طماطم، خيار، فلفل، بصل، زيتون كالاماتا وجبنة فيتا — مع الليمون وزيت الزيتون.',
          ru: 'Помидоры, огурец, перец, лук, оливки каламата и фета — с лимоном и оливковым маслом.',
          el: 'Ντομάτα, αγγούρι, πιπεριά, κρεμμύδι, ελιές Καλαμών και φέτα — με λεμόνι και ελαιόλαδο.',
        },
        price: 50,
      },
    ],
  },
  {
    id: 'sides',
    name: {
      en: 'Sides',
      he: 'תוספות',
      ar: 'إضافات',
      ru: 'Гарниры',
      el: 'Συνοδευτικά',
    },
    Icon: Cookie,
    items: [
      {
        id: 'fries',
        image: '/gallery/IMG-20251205-WA0048-400.webp',
        name: {
          en: 'Plate of fries',
          he: 'צלחת צ׳יפס',
          ar: 'صحن بطاطا مقلية',
          ru: 'Тарелка картофеля фри',
          el: 'Μερίδα τηγανητές πατάτες',
        },
        description: {
          en: 'Golden, crispy fries, salted just right.',
          he: 'צ׳יפס זהוב ופריך, מומלח בדיוק במידה.',
          ar: 'بطاطا مقلية ذهبية ومقرمشة، مملحة بالقدر المناسب.',
          ru: 'Золотистый хрустящий картофель фри, идеально посоленный.',
          el: 'Χρυσαφένιες τραγανές πατάτες, αλατισμένες στην εντέλεια.',
        },
        price: 15,
      },
      {
        id: 'pita-pack',
        image: '/gallery/pita-stack.webp',
        name: {
          en: 'Pack of pitas',
          he: 'חבילת פיתות',
          ar: 'عبوة خبز بيتا',
          ru: 'Упаковка питы',
          el: 'Πακέτο με πίτες',
        },
        price: 25,
      },
    ],
  },
  {
    id: 'drinks',
    name: {
      en: 'Drinks',
      he: 'משקאות',
      ar: 'مشروبات',
      ru: 'Напитки',
      el: 'Αναψυκτικά',
    },
    Icon: CupSoda,
    items: [
      {
        id: 'soft-drinks',
        drinkForm: 'can',
        image: '/beverages/transparent/cola-can.webp',
        imageIllustrative: true,
        imageCredit: {
          author: 'Rusfood',
          url: 'https://rusfood.co.il/wp-content/uploads/2023/06/7290001594056-optimized.png',
          license: 'Product photo',
        },
        name: {
          en: 'Soft Drinks',
          he: 'משקאות קלים',
          ar: 'مشروبات غازية',
          ru: 'Безалкогольные напитки',
          el: 'Αναψυκτικά',
        },
        description: {
          en: 'Coca-Cola, Cola Zero, Fanta, Sprite, Grape.',
          he: 'קוקה קולה, קולה זירו, פנטה, ספרייט, ענבים.',
          ar: 'كوكا كولا، كولا زيرو، فانتا، سبرايت، عنب.',
          ru: 'Кока-Кола, Кола Зеро, Фанта, Спрайт, виноградный напиток.',
          el: 'Coca-Cola, Cola Zero, Fanta, Sprite, Σταφύλι.',
        },
        price: 10,
      },
      {
        id: 'water',
        drinkForm: 'bottle',
        image: '/beverages/transparent/water-mei-eden-500ml.webp',
        imageIllustrative: true,
        imageCredit: {
          author: 'lanskaya / Open Food Facts',
          url: 'https://world.openfoodfacts.org/product/7290000688077',
          license: 'CC BY-SA 3.0 · background removed',
          licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0/',
        },
        name: {
          en: 'Mineral Water',
          he: 'מים מינרליים',
          ar: 'مياه معدنية',
          ru: 'Минеральная вода',
          el: 'Μεταλλικό νερό',
        },
        price: 5,
      },
    ],
  },
  {
    id: 'alcohol',
    name: {
      en: 'Alcohol',
      he: 'אלכוהול',
      ar: 'كحول',
      ru: 'Алкоголь',
      el: 'Αλκοόλ',
    },
    Icon: Wine,
    items: [
      {
        id: 'beer',
        drinkForm: 'glass',
        image: '/beverages/transparent/beer-pils.webp',
        imageIllustrative: true,
        imageCredit: {
          author: 'Csar-Fotografie / Pixabay',
          url: 'https://pixabay.com/photos/beer-glass-isolated-beer-pils-food-2766590/',
          license: 'Pixabay Content License',
          licenseUrl: 'https://pixabay.com/service/license-summary/',
        },
        name: {
          en: 'Beer — ⅓ L',
          he: 'בירה שליש',
          ar: 'بيرة ثلث لتر',
          ru: 'Пиво ⅓ л',
          el: 'Μπίρα ⅓ λίτρου',
        },
        price: 17,
      },
      {
        id: 'beer-half',
        drinkForm: 'glass',
        image: '/beverages/transparent/beer-mug.webp',
        imageIllustrative: true,
        imageCredit: {
          author: 'AlLes / Pixabay',
          url: 'https://pixabay.com/photos/beer-beer-mug-foam-thirst-binge-1669298/',
          license: 'Pixabay Content License',
          licenseUrl: 'https://pixabay.com/service/license-summary/',
        },
        name: {
          en: 'Beer — ½ L',
          he: 'בירה חצי',
          ar: 'بيرة نصف لتر',
          ru: 'Пиво ½ л',
          el: 'Μπίρα ½ λίτρου',
        },
        price: 25,
      },
      {
        id: 'beer-murphys',
        drinkForm: 'glass',
        image: '/beverages/transparent/murphys-glass.webp',
        imageIllustrative: true,
        imageCredit: {
          author: 'Les Zitounes',
          url: 'https://www.leszitounes.com/verre-a-biere/verre-murphy-s/verre-a-biere-murphy-s-0-25-cl.html',
          license: 'Product photo',
        },
        name: {
          en: 'Murphy’s beer',
          he: 'בירה מרפיס',
          ar: 'بيرة مورفيز',
          ru: 'Пиво Murphy’s',
          el: 'Μπίρα Murphy’s',
        },
        price: 30,
      },
      {
        id: 'beer-paulaner',
        drinkForm: 'bottle',
        image: '/beverages/transparent/paulaner-bottle.webp',
        imageIllustrative: true,
        imageCredit: {
          author: 'Paulaner Brauerei München',
          url: 'https://www.paulaner.com/our-products/weissbier/',
          license: 'Product photo',
        },
        name: {
          en: 'Paulaner beer',
          he: 'בירה פאולנר',
          ar: 'بيرة باولانر',
          ru: 'Пиво Paulaner',
          el: 'Μπίρα Paulaner',
        },
        price: 25,
      },
      {
        id: 'beer-malt',
        drinkForm: 'bottle',
        image: '/beverages/transparent/nesher-malt.webp',
        imageIllustrative: true,
        imageCredit: {
          author: 'Pricez',
          url: 'https://m.pricez.co.il/ProductPictures/7290006764478.jpg',
          license: 'Product photo · background removed',
        },
        name: {
          en: 'Malt beer',
          he: 'בירה מאלט',
          ar: 'بيرة مالت',
          ru: 'Солодовое пиво',
          el: 'Μπίρα βύνης',
        },
        price: 15,
      },
      {
        id: 'wine-glass',
        drinkForm: 'glass',
        image: '/beverages/transparent/wine-glass.webp',
        imageIllustrative: true,
        imageCredit: {
          author: 'Paolo Neo',
          url: 'https://commons.wikimedia.org/wiki/File:Glass_wine_white_background.jpg',
          license: 'Public domain · background removed',
        },
        name: {
          en: 'Wine — Glass',
          he: 'יין בכוס',
          ar: 'نبيذ بالكأس',
          ru: 'Вино — бокал',
          el: 'Κρασί — ποτήρι',
        },
        description: {
          en: 'Red, white, or rosé.',
          he: 'אדום, לבן או רוזה.',
          ar: 'أحمر، أبيض، أو وردي.',
          ru: 'Красное, белое или розовое.',
          el: 'Κόκκινο, λευκό, ή ροζέ.',
        },
        price: 20,
      },
      {
        id: 'wine-bottle',
        drinkForm: 'bottle',
        image: '/beverages/transparent/wine-bottle.webp',
        imageIllustrative: true,
        imageCredit: {
          author: 'Viña Pedrosa – Bodegas Hnos. Pérez Pascuas',
          url: 'https://commons.wikimedia.org/wiki/File:Cepa_Gavil%C3%A1n_Crianza.jpg',
          license: 'CC BY-SA 4.0 · front label and background removed',
          licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
        },
        name: {
          en: 'Wine — Bottle',
          he: 'בקבוק יין',
          ar: 'زجاجة نبيذ',
          ru: 'Бутылка вина',
          el: 'Μπουκάλι κρασιού',
        },
        description: {
          en: 'House selection — ask your server.',
          he: 'בחירת הבית — שאלו את המלצר.',
          ar: 'اختيار البيت — اسأل النادل.',
          ru: 'Выбор заведения — спросите официанта.',
          el: 'Επιλογή σπιτιού — ρωτήστε τον σερβιτόρο.',
        },
        price: 100,
      },
      {
        id: 'whiskey',
        drinkForm: 'glass',
        image: '/beverages/transparent/whisky-glass.webp',
        imageIllustrative: true,
        imageCredit: {
          author: 'Benjamin Thompson',
          url: 'https://commons.wikimedia.org/wiki/File:A_Glass_of_Whiskey_on_the_Rocks.jpg',
          license: 'CC BY 3.0 · background removed',
          licenseUrl: 'https://creativecommons.org/licenses/by/3.0/',
        },
        name: {
          en: 'Black Label Whisky — Glass',
          he: 'וויסקי בלאק ליבל – כוס',
          ar: 'ويسكي بلاك ليبل — كأس',
          ru: 'Black Label — бокал',
          el: 'Black Label — ποτήρι',
        },
        price: 35,
      },
      {
        id: 'ouzo-200',
        drinkForm: 'bottle',
        image: '/beverages/transparent/ouzo-200ml.webp',
        imageIllustrative: true,
        imageCredit: {
          author: 'Greek Flavours',
          url: 'https://www.greekflavours.com/products/ouzo-plomari-40-vol-200ml-arvanitis',
          license: 'Product photo · background removed',
        },
        name: {
          en: 'Ouzo — 200 ml',
          he: 'בקבוק אוזו (200 מ״ל)',
          ar: 'زجاجة أوزو (200 مل)',
          ru: 'Узо (200 мл)',
          el: 'Ούζο (200 ml)',
        },
        price: 70,
      },
      {
        id: 'ouzo',
        drinkForm: 'bottle',
        image: '/beverages/transparent/ouzo-700ml.webp',
        imageIllustrative: true,
        imageCredit: {
          author: 'prepperapp / Open Food Facts',
          url: 'https://world.openfoodfacts.org/product/5202413007019',
          license: 'CC BY-SA 3.0 · background removed',
          licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0/',
        },
        name: {
          en: 'Ouzo — 700 ml',
          he: 'בקבוק אוזו (700 מ״ל)',
          ar: 'زجاجة أوزو (700 مل)',
          ru: 'Узо (700 мл)',
          el: 'Ούζο (700 ml)',
        },
        price: 250,
      },
      {
        id: 'black-label-200',
        drinkForm: 'bottle',
        image: '/beverages/transparent/black-label-200ml.webp',
        imageCredit: {
          author: 'Gopuff',
          url: 'https://www.gopuff.com/p/johnnie-walker-black-label-200ml-80-proof/p11970',
          license: 'Product photo',
        },
        name: {
          en: 'Black Label — 200 ml',
          he: 'בלאק ליבל (200 מ״ל)',
          ar: 'بلاك ليبل (200 مل)',
          ru: 'Black Label (200 мл)',
          el: 'Black Label (200 ml)',
        },
        price: 100,
      },
      {
        id: 'black-label-700',
        drinkForm: 'bottle',
        image: '/beverages/transparent/black-label-700ml.webp',
        imageCredit: {
          author: 'CBC Israel',
          url: 'https://cbcsales.co.il/wp-content/uploads/2025/03/5000267024202.png',
          license: 'Product photo',
        },
        name: {
          en: 'Black Label — 700 ml',
          he: 'בלאק ליבל (700 מ״ל)',
          ar: 'بلاك ليبل (700 مل)',
          ru: 'Black Label (700 мл)',
          el: 'Black Label (700 ml)',
        },
        price: 350,
      },
    ],
  },
];

export function getLocalized(s: LocalizedString | undefined, lang: Lang): string {
  if (!s) return '';
  return s[lang] ?? s.en;
}

export function formatPrice(shekels: number): string {
  return `${shekels} ₪`;
}

/** Flat list of every item with its category id — handy for admin + schema. */
export function flattenItems(): Array<{ categoryId: string; item: MenuItem }> {
  return MENU_CATEGORIES.flatMap((cat) => cat.items.map((item) => ({ categoryId: cat.id, item })));
}

/** Category meta (id + localized name + icon) — the fixed set owner-added
 *  dishes slot into. Derived from the built-in menu so it stays in sync. */
export const CATEGORIES: Array<{ id: string; name: LocalizedString; Icon: LucideIcon }> =
  MENU_CATEGORIES.map((c) => ({ id: c.id, name: c.name, Icon: c.Icon }));
