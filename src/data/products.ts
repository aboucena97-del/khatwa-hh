import heroBanner from '../assets/images/hero_sneakers_banner_1797430367319.jpg';
import runningCobalt from '../assets/images/shoe_running_cobalt_1797430368714.jpg';
import leatherDerby from '../assets/images/shoe_leather_derby_1797430367411.jpg';
import urbanWhite from '../assets/images/shoe_urban_white_1797430368600.jpg';
import trailSand from '../assets/images/shoe_trail_sand_1797430371063.jpg';
import womensLoafer from '../assets/images/shoe_womens_loafer_1797430370945.jpg';

export type ProductCategory = 'all' | 'sport' | 'casual' | 'formal' | 'trail' | 'women';

export interface ProductColor {
  name: string;
  hex: string;
}

export interface Product {
  id: string;
  name: string;
  category: Exclude<ProductCategory, 'all'>;
  categoryLabel: string;
  price: number; // in DZD
  oldPrice?: number;
  image: string;
  imageAlt: string;
  description: string;
  material: string;
  sizes: number[];
  colors: ProductColor[];
  stockNote?: string;
}

export const HERO_IMAGE = heroBanner;

export const CATEGORIES: { id: ProductCategory; label: string }[] = [
  { id: 'all', label: 'الكل' },
  { id: 'sport', label: 'رياضية' },
  { id: 'casual', label: 'يومية' },
  { id: 'formal', label: 'جلدية رسمية' },
  { id: 'trail', label: 'مشي ومغامرة' },
  { id: 'women', label: 'نسائية' },
];

export const PRODUCTS: Product[] = [
  {
    id: 'atlas-runner-pro',
    name: 'أطلس رنر كوبالت',
    category: 'sport',
    categoryLabel: 'رياضية',
    price: 7900,
    oldPrice: 9200,
    image: runningCobalt,
    imageAlt: 'حذاء جري أطلس رنر بلون رمادي وأبيض ولمسة أزرق كوبالت',
    description: 'حذاء جري خفيف الوزن بنعل فوم عالي الامتصاص وشبك مهوّى يمنح ثباتاً مريحاً طوال التمرين أو المشي الطويل.',
    material: 'شبك هندسي مهوّى ونعل EVA مزدوج',
    sizes: [39, 40, 41, 42, 43, 44, 45],
    colors: [
      { name: 'رمادي كوبالت', hex: '#2563EB' },
      { name: 'فحمي', hex: '#27272A' },
    ],
    stockNote: 'الأكثر طلباً',
  },
  {
    id: 'casbah-white-low',
    name: 'القصبة كلاسيك أبيض',
    category: 'casual',
    categoryLabel: 'يومية',
    price: 6800,
    image: urbanWhite,
    imageAlt: 'حذاء يومي كلاسيكي أبيض من الجلد الطبيعي بنعل عسلي',
    description: 'تصميم يومي بسيط من الجلد الناعم مع نعل مطاطي بلون عسلي فاتح، يلائم الإطلالات الكاجوال والعمل اليومي.',
    material: 'جلد طبيعي معالج ونعل مطاطي مخيط',
    sizes: [38, 39, 40, 41, 42, 43, 44],
    colors: [
      { name: 'أبيض عسلي', hex: '#F4F4F5' },
      { name: 'أسود ناعم', hex: '#18181B' },
    ],
  },
  {
    id: 'dzair-oxford-espresso',
    name: 'ديربي أوكسفورد إسبريسو',
    category: 'formal',
    categoryLabel: 'جلدية رسمية',
    price: 11500,
    oldPrice: 13000,
    image: leatherDerby,
    imageAlt: 'حذاء رسمي إسبريسو بني داكن من الجلد الطبيعي الفاخر',
    description: 'حذاء رسمي متقن الصنع من جلد البقر الفاخر بلون بني إسبريسو مع بطانة جلدية مريحة للمناسبات والعمل.',
    material: 'جلد طبيعي 100% ونعل مخيط بتقنية Welt',
    sizes: [40, 41, 42, 43, 44, 45],
    colors: [
      { name: 'بني إسبريسو', hex: '#3F2721' },
      { name: 'أسود كلاسيكي', hex: '#18181B' },
    ],
    stockNote: 'إصدار محدود',
  },
  {
    id: 'aurès-trail-taupe',
    name: 'أوراس تريل رمال',
    category: 'trail',
    categoryLabel: 'مشي ومغامرة',
    price: 8900,
    image: trailSand,
    imageAlt: 'حذاء مشي ومغامرة بلون رملي وزيتوني ونعل أسود متين',
    description: 'حذاء متين مصمم للطرق الوعرة والرحلات، يجمع بين جلد السويد المقاوم ونسيج الريبستوب مع نعل مضاد للانزلاق.',
    material: 'سويد معالج + نسيج مقاوم للتمزق',
    sizes: [40, 41, 42, 43, 44, 45],
    colors: [
      { name: 'رملي زيتوني', hex: '#6B6353' },
      { name: 'أسود مطفي', hex: '#1F2937' },
    ],
  },
  {
    id: 'yasmine-suede-loafer',
    name: 'ياسمين لوفر سويد',
    category: 'women',
    categoryLabel: 'نسائية',
    price: 6400,
    image: womensLoafer,
    imageAlt: 'حذاء نسائي مسطح لوفر من السويد الأسود الناعم',
    description: 'لوفر نسائي أنيق بلمسة هادئة من السويد الأسود الناعم ووسادة داخلية مبطنة توفر راحة طوال اليوم.',
    material: 'سويد ناعم مع بطانة جلدية',
    sizes: [36, 37, 38, 39, 40, 41],
    colors: [
      { name: 'أسود سويد', hex: '#18181B' },
      { name: 'بيج دافئ', hex: '#A8A29E' },
    ],
    stockNote: 'متوفر الآن',
  },
  {
    id: 'medina-leather-court',
    name: 'المدينة كورت جلد',
    category: 'casual',
    categoryLabel: 'يومية',
    price: 7200,
    image: heroBanner,
    imageAlt: 'حذاء كورت جلدي باللونين الأبيض والرمادي الفحمي',
    description: 'حذاء مستوحى من تصاميم التنس الكلاسيكية يمزج بين الأبيض المطفي والرمادي الفحمي لإطلالة نظيفة ومتوازنة.',
    material: 'جلد محبب طبيعي ونعل مطاطي متين',
    sizes: [38, 39, 40, 41, 42, 43, 44],
    colors: [
      { name: 'أبيض فحمي', hex: '#52525B' },
      { name: 'رمادي فاتح', hex: '#D4D4D8' },
    ],
  },
];
