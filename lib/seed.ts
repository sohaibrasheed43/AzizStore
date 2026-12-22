import type { Category, Coupon, Deal, Order, OrderStatus, Product, Review, Settings, Variant } from './types';

// Free-to-use photos from Unsplash (Unsplash License), hotlinked as Unsplash asks.
// Swap these for the shop's own photos when the shoot is done.
export const unsplash = (id: string, w = 800) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&h=${w}&q=70`;
export const unsplashWide = (id: string, w = 1400, h = 900) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&h=${h}&q=70`;

export const categories: Category[] = [
  { id: 'c-nuts', slug: 'nuts', name: 'Nuts', blurb: 'Badam, kaju, pista, akhrot and chilgoza.', image: unsplash('1600189020840-e9918c25269d', 1000), sort: 1 },
  { id: 'c-dried', slug: 'dried-fruits', name: 'Dried fruits', blurb: 'Khajoor, anjeer, khubani and kishmish.', image: unsplash('1763140877786-5dc3287a6629'), sort: 2 },
  { id: 'c-seeds', slug: 'seeds', name: 'Seeds', blurb: 'Pumpkin and sunflower, lightly roasted.', image: unsplash('1447903196606-76e102ef24f9'), sort: 3 },
  { id: 'c-gifts', slug: 'gift-boxes', name: 'Gift boxes', blurb: 'For Eid, weddings and winter visits.', image: unsplash('1769255484646-16988ad5552d'), sort: 4 },
  { id: 'c-mixes', slug: 'mixes', name: 'Mixes', blurb: 'Our own blends, mixed by hand.', image: unsplash('1543158181-1274e5362710'), sort: 5 },
];

const W = (slug: string, rows: [string, number, number, number, number?][]): Variant[] =>
  rows.map(([label, grams, price, stock, compareAt]) => ({
    id: `${slug}-${label}`,
    label,
    grams,
    price,
    stock,
    compareAt: compareAt ?? null,
    sku: `${slug.toUpperCase().slice(0, 4)}-${label.toUpperCase()}`,
  }));

const std = (slug: string, p250: number, p500: number, p1k: number, stock: [number, number, number] = [40, 30, 20]) =>
  W(slug, [
    ['250g', 250, p250, stock[0]],
    ['500g', 500, p500, stock[1]],
    ['1kg', 1000, p1k, stock[2]],
  ]);

const N = (kcal: number, protein: number, fat: number, carbs: number, fibre: number) => [
  { label: 'Energy', value: `${kcal} kcal` },
  { label: 'Protein', value: `${protein} g` },
  { label: 'Fat', value: `${fat} g` },
  { label: 'Carbohydrate', value: `${carbs} g` },
  { label: 'Fibre', value: `${fibre} g` },
];

const keepNuts = 'Keep in an airtight jar away from sunlight. In summer, keep in the fridge and it stays fresh for up to 6 months.';
const keepFruit = 'Keep in an airtight jar in a cool cupboard. Once opened, finish within 3 months or keep in the fridge.';

let day = 0;
const created = () => new Date(Date.UTC(2026, 9, 1 + day++ * 3)).toISOString();

export const products: Product[] = [
  {
    id: 'p-almonds', slug: 'almonds', name: 'Almonds', local: 'Badam', urdu: 'بادام', categoryId: 'c-nuts',
    description: 'Long, sweet kernels with a clean snap. The ones most families keep for the morning handful.',
    origin: 'California kernels, sorted and packed in Lahore.', taste: 'Mild, sweet and crunchy.',
    uses: 'Soak overnight for the morning, crush into kheer, or slice over halwa.',
    nutrition: N(579, 21, 50, 22, 12.5), storage: keepNuts,
    images: [{ src: unsplash('1638518716535-955899d18a19'), alt: 'A bowl of almonds on a wooden table' }, { src: unsplash('1602948750761-97ea79ee42ec'), alt: 'Close-up of almond kernels' }],
    variants: std('almonds', 950, 1850, 3600, [60, 40, 25]), heapKind: 'almond', badge: 'Best seller', visible: true, popularity: 98, createdAt: created(),
  },
  {
    id: 'p-cashews', slug: 'cashews', name: 'Cashews', local: 'Kaju', urdu: 'کاجو', categoryId: 'c-nuts',
    description: 'Whole W320 cashews, creamy and pale. No broken bits at the bottom of the bag.',
    origin: 'Whole kernels from Vietnam.', taste: 'Buttery and soft with a gentle crunch.',
    uses: 'Snack as they are, roast with a little salt, or grind for korma.',
    nutrition: N(553, 18, 44, 30, 3.3), storage: keepNuts,
    images: [{ src: unsplash('1641718111847-7e509a4dd208'), alt: 'A pile of whole cashews' }, { src: unsplash('1641718087616-859c6754efb9'), alt: 'A white bowl filled with cashews' }],
    variants: std('cashews', 1150, 2250, 4400, [50, 35, 20]), heapKind: 'cashew', badge: 'Best seller', visible: true, popularity: 95, createdAt: created(),
  },
  {
    id: 'p-pistachios', slug: 'pistachios', name: 'Pistachios', local: 'Pista', urdu: 'پستہ', categoryId: 'c-nuts',
    description: 'Roasted and lightly salted in the shell, wide open so they are easy to crack.',
    origin: 'Iranian Akbari pistachios.', taste: 'Rich and nutty with a little salt.',
    uses: 'Winter evenings with chai, or shell and chop for kulfi and firni.',
    nutrition: N(562, 20, 45, 28, 10.6), storage: keepNuts,
    images: [{ src: unsplash('1502825751399-28baa9b81efe'), alt: 'Pistachios in their shells' }],
    variants: W('pistachios', [['250g', 250, 1450, 30], ['500g', 500, 2850, 20, 3000], ['1kg', 1000, 5600, 0]]), heapKind: 'pistachio', badge: 'Sale', visible: true, popularity: 90, createdAt: created(),
  },
  {
    id: 'p-walnuts', slug: 'walnuts', name: 'Walnut kernels', local: 'Akhrot', urdu: 'اخروٹ', categoryId: 'c-nuts',
    description: 'Light halves, already shelled. Fresh this season and never bitter.',
    origin: 'Chitral and Swat, new crop.', taste: 'Soft, earthy and slightly sweet.',
    uses: 'Into brownies and halwa, or with honey for a quick breakfast.',
    nutrition: N(654, 15, 65, 14, 6.7), storage: keepNuts,
    images: [{ src: unsplash('1524593000379-d4729b2c4f99'), alt: 'Close-up of walnuts' }, { src: unsplash('1635843108103-9af0ea224a19'), alt: 'A pile of opened walnuts' }],
    variants: std('walnuts', 1050, 2050, 4000), heapKind: 'walnut', badge: 'New', visible: true, popularity: 80, createdAt: created(),
  },
  {
    id: 'p-chilgoza', slug: 'chilgoza', name: 'Pine nuts', local: 'Chilgoza', urdu: 'چلغوزہ', categoryId: 'c-nuts',
    description: 'The winter favourite, in the shell. Limited every year, so we sell it in small packs.',
    origin: 'Waziristan and Zhob.', taste: 'Buttery and delicate.',
    uses: 'Crack by the heater on a winter night.',
    nutrition: N(673, 14, 68, 13, 3.7), storage: keepNuts,
    images: [{ src: unsplash('1673391201920-bc6e74f3da83'), alt: 'A bag full of nuts' }],
    variants: W('chilgoza', [['250g', 250, 4500, 12], ['500g', 500, 8800, 6], ['1kg', 1000, 17000, 0]]), heapKind: null, badge: null, visible: true, popularity: 70, createdAt: created(),
  },
  {
    id: 'p-peanuts', slug: 'peanuts', name: 'Roasted peanuts', local: 'Moongphali', urdu: 'مونگ پھلی', categoryId: 'c-nuts',
    description: 'Roasted in the shell in small batches, the way they sell them on the Mall in December.',
    origin: 'Chakwal.', taste: 'Toasty and warm.', uses: 'For long winter chats.',
    nutrition: N(567, 26, 49, 16, 8.5), storage: keepNuts,
    images: [{ src: unsplash('1589752881818-337a265572df'), alt: 'Peanuts on a white plate' }],
    variants: std('peanuts', 250, 480, 900), heapKind: null, badge: null, visible: true, popularity: 60, createdAt: created(),
  },
  {
    id: 'p-dates', slug: 'dates', name: 'Aseel dates', local: 'Khajoor', urdu: 'کھجور', categoryId: 'c-dried',
    description: 'Soft, dark Aseel dates from Khairpur. Sticky in the best way.',
    origin: 'Khairpur, Sindh.', taste: 'Caramel sweet and soft.',
    uses: 'Iftar, with milk at night, or stuffed with an almond.',
    nutrition: N(282, 2.5, 0.4, 75, 8), storage: keepFruit,
    images: [{ src: unsplash('1648288725055-5ba4063355b9'), alt: 'A wooden bowl filled with dates' }, { src: unsplash('1629738601425-494c3d6ba3e2'), alt: 'Dates in a white bowl' }],
    variants: std('dates', 550, 1050, 2000, [80, 60, 40]), heapKind: 'date', badge: 'Best seller', visible: true, popularity: 92, createdAt: created(),
  },
  {
    id: 'p-figs', slug: 'figs', name: 'Dried figs', local: 'Anjeer', urdu: 'انجیر', categoryId: 'c-dried',
    description: 'Plump, sun-dried figs strung the old way. Full of tiny seeds that crunch.',
    origin: 'Turkey.', taste: 'Honey sweet with a little crunch.',
    uses: 'Soak two overnight, or chop into oats.',
    nutrition: N(249, 3.3, 0.9, 64, 9.8), storage: keepFruit,
    images: [{ src: unsplash('1695314662229-dc714b78dcca'), alt: 'Figs on a wooden table' }, { src: unsplash('1633972767433-7e31be8575e7'), alt: 'Figs on a plate' }],
    variants: std('figs', 1250, 2450, 4800), heapKind: 'fig', badge: null, visible: true, popularity: 75, createdAt: created(),
  },
  {
    id: 'p-apricots', slug: 'apricots', name: 'Dried apricots', local: 'Khubani', urdu: 'خوبانی', categoryId: 'c-dried',
    description: 'Golden apricots from Hunza, dried on rooftops. Tangy first, then sweet.',
    origin: 'Hunza and Gilgit.', taste: 'Sweet and a little tart.',
    uses: 'For khubani ka meetha, or straight from the jar.',
    nutrition: N(241, 3.4, 0.5, 63, 7.3), storage: keepFruit,
    images: [{ src: unsplash('1784043436919-28fd8e17ff3c'), alt: 'A pile of golden dried apricots' }],
    variants: std('apricots', 750, 1450, 2800), heapKind: 'apricot', badge: 'New', visible: true, popularity: 72, createdAt: created(),
  },
  {
    id: 'p-raisins', slug: 'raisins', name: 'Golden raisins', local: 'Kishmish', urdu: 'کشمش', categoryId: 'c-dried',
    description: 'Long green-gold raisins, seedless and cleaned twice.',
    origin: 'Afghanistan.', taste: 'Sweet and juicy.', uses: 'Pulao, zarda, sheer khurma, or by the handful.',
    nutrition: N(299, 3.1, 0.5, 79, 3.7), storage: keepFruit,
    images: [{ src: unsplash('1648178630847-b857b1a6f45d'), alt: 'A white bowl of raisins on a wooden table' }, { src: unsplash('1649335889120-4084d7456c7c'), alt: 'A glass bowl of raisins' }],
    variants: std('raisins', 450, 850, 1650, [80, 60, 40]), heapKind: 'raisin', badge: null, visible: true, popularity: 78, createdAt: created(),
  },
  {
    id: 'p-pumpkin', slug: 'pumpkin-seeds', name: 'Pumpkin seeds', local: 'Kaddu ke beej', urdu: 'کدو کے بیج', categoryId: 'c-seeds',
    description: 'Green kernels, lightly roasted with no oil.', origin: 'China.', taste: 'Nutty and mild.',
    uses: 'Over salads and raita, or as a desk snack.', nutrition: N(559, 30, 49, 11, 6), storage: keepNuts,
    images: [{ src: unsplash('1706961088910-6f182d386aab'), alt: 'A pile of pumpkin seeds' }, { src: unsplash('1447903196606-76e102ef24f9'), alt: 'Close-up of pumpkin seeds' }],
    variants: std('pumpkin', 650, 1250, 2400), heapKind: null, badge: null, visible: true, popularity: 55, createdAt: created(),
  },
  {
    id: 'p-sunflower', slug: 'sunflower-seeds', name: 'Sunflower seeds', local: 'Surajmukhi beej', urdu: 'سورج مکھی کے بیج', categoryId: 'c-seeds',
    description: 'Salted, in the shell. Cheap, cheerful and impossible to stop.', origin: 'Punjab.', taste: 'Salty and toasty.',
    uses: 'Cricket on TV.', nutrition: N(584, 21, 51, 20, 8.6), storage: keepNuts,
    images: [{ src: unsplash('1543208541-0961a29a8c3d'), alt: 'Assorted seeds' }],
    variants: std('sunflower', 350, 650, 1250), heapKind: null, badge: null, visible: true, popularity: 50, createdAt: created(),
  },
  {
    id: 'p-winter-mix', slug: 'winter-mix', name: 'Winter mix', local: 'Sardiyon ka mewa', urdu: 'سردیوں کا میوہ', categoryId: 'c-mixes',
    description: 'Almonds, walnuts, cashews, raisins and dried apricots, mixed by hand. Our most gifted bag.',
    origin: 'Mixed in our shop.', taste: 'A bit of everything.', uses: 'Fill the bowl on the table for guests.',
    nutrition: N(510, 14, 36, 38, 6), storage: keepNuts,
    images: [{ src: unsplash('1543158181-1274e5362710'), alt: 'A mix of nuts and dried fruit' }],
    variants: std('winter-mix', 1100, 2150, 4200), heapKind: null, badge: 'Best seller', visible: true, popularity: 88, createdAt: created(),
  },
  {
    id: 'p-trail-mix', slug: 'trail-mix', name: 'Trail mix', local: 'Safar mix', urdu: 'سفر مکس', categoryId: 'c-mixes',
    description: 'Peanuts, raisins, pumpkin seeds and a few cashews. Made for road trips north.',
    origin: 'Mixed in our shop.', taste: 'Salty and sweet.', uses: 'Car, office drawer, school bag.',
    nutrition: N(480, 16, 30, 40, 6), storage: keepNuts,
    images: [{ src: unsplash('1641291361624-38b69b86b1cf'), alt: 'A close up of a mixture of fruit and nuts' }],
    variants: std('trail-mix', 900, 1750, 3400), heapKind: null, badge: null, visible: true, popularity: 65, createdAt: created(),
  },
  {
    id: 'p-eid-box', slug: 'eid-gift-box', name: 'Eid gift box', local: 'Eidi box', urdu: 'عید گفٹ باکس', categoryId: 'c-gifts',
    description: 'Five compartments: badam, kaju, pista, khajoor and anjeer, in a kraft box with a card for your note.',
    origin: 'Packed to order.', taste: 'Five favourites.', uses: 'Eid visits and thank-you gifts.',
    nutrition: N(500, 13, 33, 40, 7), storage: keepNuts,
    images: [{ src: unsplash('1769255484888-e2c82fc1238c'), alt: 'Bowls of nuts and dates arranged together' }],
    variants: W('eid-box', [['500g', 500, 3200, 25], ['1kg', 1000, 6000, 15]]), heapKind: null, badge: 'New', visible: true, popularity: 84, createdAt: created(),
  },
  {
    id: 'p-wedding-tray', slug: 'wedding-tray', name: 'Wedding tray', local: 'Shadi tray', urdu: 'شادی ٹرے', categoryId: 'c-gifts',
    description: 'A wooden tray of dry fruits for mehndi and baraat. Tell us the colours and we will match the ribbon.',
    origin: 'Packed to order.', taste: 'Our best kernels.', uses: 'Mehndi, baraat and bari.',
    nutrition: N(520, 15, 38, 34, 7), storage: keepNuts,
    images: [{ src: unsplash('1702043239331-da06c5c269e4'), alt: 'A wooden box filled with nuts' }],
    variants: W('wedding-tray', [['1kg', 1000, 7500, 10], ['2kg', 2000, 14500, 6]]), heapKind: null, badge: null, visible: true, popularity: 68, createdAt: created(),
  },
  {
    id: 'p-winter-box', slug: 'winter-box', name: 'Winter box', local: 'Sardi box', urdu: 'سردی باکس', categoryId: 'c-gifts',
    description: 'Chilgoza, akhrot, kishmish and peanuts for a proper winter evening.',
    origin: 'Packed to order.', taste: 'Warm and toasty.', uses: 'Gift to family abroad when they visit.',
    nutrition: N(560, 18, 45, 25, 7), storage: keepNuts,
    images: [{ src: unsplash('1769255485022-f9bb6d6e8169'), alt: 'Small bowls of assorted nuts and dried fruit' }],
    variants: W('winter-box', [['500g', 500, 2800, 20], ['1kg', 1000, 5400, 10]]), heapKind: null, badge: null, visible: true, popularity: 62, createdAt: created(),
  },
];

export const reviews: Review[] = [
  { id: 'r1', productId: 'p-almonds', name: 'Ayesha', city: 'Lahore', stars: 5, text: 'Every badam was whole. My mother checked them one by one and had no complaints, which never happens.', approved: true, createdAt: '2026-11-20T10:00:00Z' },
  { id: 'r2', productId: 'p-cashews', name: 'Hamza', city: 'Islamabad', stars: 5, text: 'Big kaju, no broken pieces at the bottom. Delivered in two days and the rider called before coming.', approved: true, createdAt: '2026-11-28T10:00:00Z' },
  { id: 'r3', productId: 'p-eid-box', name: 'Sana', city: 'Karachi', stars: 4, text: 'Sent the Eid box to my in-laws. They liked the handwritten card more than the dry fruits, honestly.', approved: true, createdAt: '2026-12-02T10:00:00Z' },
  { id: 'r4', productId: 'p-dates', name: 'Bilal', city: 'Faisalabad', stars: 5, text: 'Soft and fresh khajoor, not dried out like the supermarket packs.', approved: true, createdAt: '2026-12-05T10:00:00Z' },
  { id: 'r5', productId: 'p-walnuts', name: 'Mehwish', city: 'Lahore', stars: 5, text: 'Light coloured akhrot, not bitter at all. Used them in brownies.', approved: true, createdAt: '2026-12-08T10:00:00Z' },
  { id: 'r6', productId: 'p-pistachios', name: 'Usman', city: 'Multan', stars: 4, text: 'Good salt level. A few closed shells but most open easily.', approved: true, createdAt: '2026-12-09T10:00:00Z' },
  { id: 'r7', productId: 'p-almonds', name: 'Faraz', city: 'Rawalpindi', stars: 4, text: 'Fresh and crunchy. Would like a 2kg pack option.', approved: false, createdAt: '2026-12-12T10:00:00Z' },
];

export const coupons: Coupon[] = [
  { id: 'cp1', code: 'WELCOME10', type: 'percent', value: 10, minOrder: 1500, expires: '2027-03-31', uses: 14, limit: 200, active: true },
  { id: 'cp2', code: 'EID500', type: 'fixed', value: 500, minOrder: 4000, expires: '2027-04-10', uses: 3, limit: 100, active: true },
  { id: 'cp3', code: 'WINTER15', type: 'percent', value: 15, minOrder: 6000, expires: '2026-11-30', uses: 41, limit: 50, active: false },
];

export const deals: Deal[] = [
  {
    id: 'd-badam-kishmish', tab: 'YUM!', title: 'Badam + Kishmish', tint: 'oat',
    blurb: 'Half a kilo of each, the classic winter pair. Soak them together overnight and thank us at breakfast.',
    image: unsplash('1781773338966-373f0b949645'),
    items: [{ productId: 'p-almonds', variantId: 'almonds-500g', qty: 1 }, { productId: 'p-raisins', variantId: 'raisins-500g', qty: 1 }],
    price: 2350, packLabel: '1kg in total', ends: 'Till Sunday',
  },
  {
    id: 'd-kaju', tab: 'DELISH!', title: 'Kaju, last year’s price', tint: 'mist',
    blurb: 'We found a few cartons of whole W320 cashews at the old rate. When they are gone, they are gone.',
    image: unsplash('1641718085818-2f0432d84fe4'),
    items: [{ productId: 'p-cashews', variantId: 'cashews-1kg', qty: 1 }],
    price: 3950, packLabel: '1kg pack', ends: 'While stock lasts',
  },
  {
    id: 'd-winter', tab: 'SO GOOD.', title: 'Winter evening bundle', tint: 'sage',
    blurb: 'Chilgoza, akhrot and roasted moongphali. Everything you need for a heater, a blanket and a long chat.',
    image: unsplash('1769255484233-94ece98f722d'),
    items: [
      { productId: 'p-chilgoza', variantId: 'chilgoza-250g', qty: 1 },
      { productId: 'p-walnuts', variantId: 'walnuts-500g', qty: 1 },
      { productId: 'p-peanuts', variantId: 'peanuts-500g', qty: 1 },
    ],
    price: 6400, packLabel: '1.25kg in total', ends: 'Till 31 Dec',
  },
  {
    id: 'd-iftar', tab: 'NEW!', title: 'Khajoor + Anjeer', tint: 'oat',
    blurb: 'Soft Aseel dates with Turkish figs. Two of the sweetest things in the shop, in one order.',
    image: unsplash('1769255484646-16988ad5552d'),
    items: [{ productId: 'p-dates', variantId: 'dates-500g', qty: 1 }, { productId: 'p-figs', variantId: 'figs-250g', qty: 1 }],
    price: 2100, packLabel: '750g in total', ends: 'Till Sunday',
  },
];

export const settings: Settings = {
  storeName: 'Aziz Mart',
  whatsapp: '+92 330 1631421',
  sellerName: 'Sohaib Rasheed',
  bulkFromGrams: 1000,
  phone: '042 3500 1234',
  address: 'Shop 12, Main Market, Gulberg II, Lahore',
  topBar: 'Free delivery over Rs 5,000 · Cash on delivery across Pakistan',
  freeDeliveryAmount: 5000,
  deliveryFees: { Lahore: 200, Karachi: 350, Islamabad: 300, Rawalpindi: 300, Faisalabad: 300, Multan: 300, Peshawar: 350, Quetta: 400, Sialkot: 300, Gujranwala: 250, Other: 400 },
};

// A month of sample orders so the admin dashboard has something to show.
const names = [
  ['Ayesha Khan', 'Lahore'], ['Hamza Ali', 'Islamabad'], ['Sana Raza', 'Karachi'], ['Bilal Ahmed', 'Faisalabad'],
  ['Mehwish Iqbal', 'Lahore'], ['Usman Tariq', 'Multan'], ['Faraz Shah', 'Rawalpindi'], ['Hira Butt', 'Lahore'],
  ['Zain Malik', 'Karachi'], ['Noor Fatima', 'Sialkot'], ['Ahmed Saeed', 'Lahore'], ['Kiran Javed', 'Gujranwala'],
];
function seededOrders(): Order[] {
  const out: Order[] = [];
  let seed = 7;
  const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  const now = new Date('2026-12-14T09:00:00Z').getTime();
  for (let i = 0; i < 34; i++) {
    const [name, city] = names[Math.floor(rnd() * names.length)];
    const nItems = 1 + Math.floor(rnd() * 3);
    const items = Array.from({ length: nItems }, () => {
      const p = products[Math.floor(rnd() * 12)];
      const v = p.variants[Math.floor(rnd() * p.variants.length)];
      return { productId: p.id, variantId: v.id, name: p.name, weight: v.label, price: v.price, qty: 1 + Math.floor(rnd() * 2) };
    });
    const subtotal = items.reduce((s, it) => s + it.price * it.qty, 0);
    const deliveryFee = subtotal >= 5000 ? 0 : settings.deliveryFees[city] ?? 400;
    const created = new Date(now - (i * 0.9 + rnd()) * 86400000);
    const age = i;
    const status: OrderStatus = age < 2 ? 'pending' : age < 4 ? 'confirmed' : age < 6 ? 'shipped' : rnd() < 0.08 ? 'cancelled' : 'delivered';
    const flow: OrderStatus[] = ['pending', 'confirmed', 'shipped', 'delivered'];
    const events = status === 'cancelled'
      ? [{ status: 'pending' as OrderStatus, at: created.toISOString() }, { status: 'cancelled' as OrderStatus, at: new Date(created.getTime() + 3600000).toISOString() }]
      : flow.slice(0, flow.indexOf(status) + 1).map((s, k) => ({ status: s, at: new Date(created.getTime() + k * 20 * 3600000).toISOString() }));
    out.push({
      id: `o${1000 + 34 - i}`, number: `AZ-${(1000 + 34 - i).toString()}`, name, phone: `03${(10 + Math.floor(rnd() * 40)).toString()}${(1000000 + Math.floor(rnd() * 8999999)).toString()}`,
      city, address: 'House 14, Street 3', items, subtotal, discount: 0, deliveryFee, total: subtotal + deliveryFee, coupon: null,
      status, events, createdAt: created.toISOString(),
    });
  }
  return out;
}
export const orders: Order[] = seededOrders();
