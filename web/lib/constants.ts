import type { AiMood, HarmonyScheme, Palette } from "./types";

export const NAV_LINKS = [
  { href: "/", label: "خانه" },
  { href: "/colors", label: "رنگ‌ها" },
  { href: "/palettes", label: "پالت‌ها" },
  { href: "/generator", label: "پالت‌ساز" },
  { href: "/tools", label: "ابزارها" },
  { href: "/ai", label: "هوش مصنوعی", badge: "جدید" },
];

export const COLOR_FAMILIES = [
  { id: "red", label: "قرمز", color: "#EF4444" },
  { id: "orange", label: "نارنجی", color: "#F97316" },
  { id: "yellow", label: "زرد", color: "#FACC15" },
  { id: "green", label: "سبز", color: "#22C55E" },
  { id: "cyan", label: "فیروزه‌ای", color: "#06B6D4" },
  { id: "blue", label: "آبی", color: "#3B82F6" },
  { id: "purple", label: "بنفش", color: "#8B5CF6" },
  { id: "pink", label: "صورتی", color: "#EC4899" },
  { id: "neutral", label: "خنثی", color: "#94A3B8" },
];

export const COLOR_TONES = [
  { id: "dark", label: "تیره" },
  { id: "light", label: "روشن" },
  { id: "vivid", label: "زنده و اشباع" },
  { id: "muted", label: "ملایم و خاکی" },
];

export type SortKey =
  | "default"
  | "lightness-asc"
  | "lightness-desc"
  | "saturation-desc"
  | "hue-asc"
  | "name-asc";

export const SORT_OPTIONS: { id: SortKey; label: string }[] = [
  { id: "default", label: "پیش‌فرض" },
  { id: "lightness-asc", label: "تیره به روشن" },
  { id: "lightness-desc", label: "روشن به تیره" },
  { id: "saturation-desc", label: "اشباع‌ترین" },
  { id: "hue-asc", label: "طیف رنگین‌کمان" },
  { id: "name-asc", label: "نام (A-Z)" },
];

export const CURATED_PALETTES: Palette[] = [
  {
    slug: "flat-classic",
    title: "فلت کلاسیک",
    description: "پالت آشنای فلت با رنگ‌های شاد و متعادل برای رابط‌های کاربری روزمره.",
    colors: ["#1ABC9C", "#2ECC71", "#3498DB", "#9B59B6", "#E74C3C"],
    tags: ["فلت", "مدرن", "رابط کاربری"],
    curated: true,
  },
  {
    slug: "modern-night",
    title: "شب مدرن",
    description: "سرمه‌ای‌های عمیق همراه با آبی، بنفش و صورتی نئونی برای داشبوردهای تیره.",
    colors: ["#0F172A", "#1E293B", "#38BDF8", "#818CF8", "#F472B6"],
    tags: ["تیره", "داشبورد", "تکنولوژی"],
    curated: true,
  },
  {
    slug: "iranian-heritage",
    title: "ایرانی اصیل",
    description: "لاجوردی و فیروزه‌ای کاشی‌های ایرانی در کنار طلایی گرم و عنابی.",
    colors: ["#0B3D91", "#1E6091", "#D4A373", "#9B2226", "#FEFAE0"],
    tags: ["ایرانی", "سنتی", "برند"],
    curated: true,
  },
  {
    slug: "pastel-dream",
    title: "پاستل لطیف",
    description: "رنگ‌های روشن و کم‌اشباع برای پروژه‌های آرام، لطیف و مینیمال.",
    colors: ["#FECDD3", "#FDE68A", "#BBF7D0", "#BAE6FD", "#DDD6FE"],
    tags: ["پاستل", "لطیف", "مینیمال"],
    curated: true,
  },
  {
    slug: "neon-cyber",
    title: "نئون سایبری",
    description: "پس‌زمینه تیره با لهجه‌های نئونی برای پروژه‌های سایبرپانک و گیمینگ.",
    colors: ["#050505", "#00F5D4", "#00BBF9", "#9B5DE5", "#F15BB5"],
    tags: ["نئون", "سایبرپانک", "گیمینگ"],
    curated: true,
  },
  {
    slug: "luxury-gold",
    title: "لوکس و طلایی",
    description: "مشکی، برنزی و طلایی برای برندهای لوکس و صفحات فرود خاص.",
    colors: ["#1C1917", "#78350F", "#D97706", "#FBBF24", "#FEF3C7"],
    tags: ["لوکس", "طلایی", "برند"],
    curated: true,
  },
  {
    slug: "nature-forest",
    title: "جنگل و طبیعت",
    description: "سبزهای طبیعی از عمیق تا روشن برای حس رشد، سلامت و آرامش.",
    colors: ["#052E16", "#166534", "#22C55E", "#86EFAC", "#DCFCE7"],
    tags: ["طبیعت", "سبز", "سلامت"],
    curated: true,
  },
  {
    slug: "minimal-mono",
    title: "مینیمال تک‌رنگ",
    description: "طیف کامل خاکستری از مشکی تا سفید برای طراحی‌های مینیمال و محتوامحور.",
    colors: ["#0A0A0A", "#262626", "#737373", "#D4D4D4", "#FAFAFA"],
    tags: ["مینیمال", "خاکستری", "محتوامحور"],
    curated: true,
  },
];

export const AI_MOODS: AiMood[] = [
  {
    id: "happy",
    label: "شاد و پرانرژی",
    description: "گرم، اشباع بالا، سرزنده",
    hueRange: [25, 60],
    satRange: [75, 95],
    lightRange: [50, 62],
    schemes: ["triadic", "analogous"],
    steps: [-10, -4, 4, 10, 0],
    explanation: "رنگ‌های گرم و اشباع بالا برای حس سرزندگی و هیجان.",
  },
  {
    id: "calm",
    label: "آرام و مینیمال",
    description: "آبی‌های ملایم، اشباع پایین",
    hueRange: [185, 220],
    satRange: [30, 50],
    lightRange: [62, 76],
    schemes: ["analogous", "monochrome"],
    steps: [-10, -5, 0, 5, 10],
    explanation: "آبی‌های ملایم با اشباع پایین برای آرامش و تمرکز.",
  },
  {
    id: "luxury",
    label: "لوکس و کلاسیک",
    description: "طلایی و برنزی با کنتراست بالا",
    hueRange: [40, 52],
    satRange: [50, 72],
    lightRange: [40, 54],
    schemes: ["analogous", "complementary"],
    steps: [-28, -16, -4, 10, 24],
    explanation: "طلایی و برنزی با کنتراست تیره-روشن برای حس شکوه و اصالت.",
  },
  {
    id: "modern",
    label: "مدرن و تکنولوژی",
    description: "آبی-بنفش اشباع با هارمونی مدرن",
    hueRange: [225, 265],
    satRange: [65, 88],
    lightRange: [45, 60],
    schemes: ["split", "complementary"],
    steps: [-12, -4, 4, 12, 0],
    explanation: "آبی-بنفش‌های اشباع با هارمونی شکاف‌مکمل برای حس نوآوری.",
  },
  {
    id: "iranian",
    label: "ایرانی و اصیل",
    description: "لاجوردی و فیروزه‌ای با مکمل طلایی",
    hueRange: [195, 215],
    satRange: [50, 70],
    lightRange: [42, 55],
    schemes: ["complementary"],
    steps: [-14, -6, 2, 10, 18],
    explanation: "لاجوردی و فیروزه‌ای در کنار مکمل طلایی، الهام‌گرفته از کاشی‌های ایرانی.",
  },
  {
    id: "nature",
    label: "طبیعی و ارگانیک",
    description: "سبزهای خاکی و طبیعی",
    hueRange: [85, 145],
    satRange: [38, 62],
    lightRange: [38, 55],
    schemes: ["analogous", "triadic"],
    steps: [-14, -6, 2, 10, 0],
    explanation: "سبزهای خاکی و طبیعی برای حس رشد، سلامت و آرامش.",
  },
  {
    id: "night",
    label: "شبانه و نئون",
    description: "بنفش تیره با لهجه‌های نئونی",
    hueRange: [250, 285],
    satRange: [70, 92],
    lightRange: [30, 45],
    schemes: ["complementary", "split"],
    steps: [-10, -4, 2, 8, 14],
    explanation: "بنفش و آبی تیره با لهجه‌های نئونی برای فضای شبانه.",
  },
  {
    id: "pastel",
    label: "پاستل و لطیف",
    description: "روشن، ملایم و دلنشین",
    hueRange: [0, 360],
    satRange: [45, 65],
    lightRange: [76, 86],
    schemes: ["analogous", "triadic"],
    steps: [-8, -4, 0, 4, 8],
    explanation: "رنگ‌های روشن و کم‌اشباع برای حس لطافت و دلبستگی.",
  },
];

export const HARMONY_LABELS: Record<HarmonyScheme, string> = {
  analogous: "مشابه",
  complementary: "مکمل",
  triadic: "سه‌گانه",
  split: "مکمل شکاف‌دار",
  monochrome: "تک‌رنگ",
};