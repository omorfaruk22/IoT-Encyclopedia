/**
 * Two-language dictionary for the public site.
 *
 * English is the source of truth: every key must exist there, and `bn` is typed
 * as a full mirror so a missing Bangla string fails the type check instead of
 * silently falling back to English mid-sentence.
 *
 * Content stored in MongoDB (sensor names, descriptions, datasheets) is *not*
 * translated here — only the interface chrome is.
 */

export const LOCALE_COOKIE = "locale";

export const en = {
  "nav.home": "Home",
  "nav.sensors": "Explore Sensors",
  "nav.categories": "Categories",
  "nav.boards": "IoT Boards",
  "nav.projects": "Projects",
  "nav.tutorials": "Tutorials",
  "nav.prices": "Prices",
  "nav.about": "About",
  "nav.allSensors": "All sensors",
  "nav.compareSensors": "Compare sensors",
  "nav.admin": "Admin",
  "nav.signIn": "Sign in",
  "nav.openDashboard": "Open admin dashboard",
  "nav.adminSignIn": "Admin sign in",
  "nav.openSearch": "Open search",
  "nav.toggleMenu": "Toggle menu",
  "nav.mainNavigation": "Main navigation",
  "nav.language": "Language",
  "nav.switchToBangla": "বাংলা",
  "nav.switchToEnglish": "English",

  "common.search": "Search",
  "common.popular": "Popular:",
  "common.viewAll": "View all",
  "common.seeAll": "See all",
  "common.details": "Details",
  "common.compare": "Compare",
  "common.compareNow": "Compare now",
  "common.clear": "Clear",
  "common.sort": "Sort",
  "common.filters": "Filters",
  "common.sensors": "sensors",
  "common.photoPending": "Photo pending",
  "common.selected": "selected",
  "common.forComparison": "for comparison",
  "common.clearComparison": "Clear comparison",
  "common.previous": "Previous",
  "common.next": "Next",
  "common.pagination": "Pagination",
  "common.apply": "Apply",
  "common.active": "Active",

  "home.badge": "Global reference & Bangladesh price index",
  "home.titleLead": "Explore the World of",
  "home.titleAccent": "IoT Sensors & Devices",
  "home.subtitle":
    "Datasheet-backed specifications, pinouts, wiring diagrams, working code and prices for {sensors}+ sensors, {boards} boards and {modules} communication modules — built for engineers, students and makers.",
  "home.statSensors": "Sensors",
  "home.statCategories": "Categories",
  "home.statBoards": "Boards",
  "home.statTutorials": "Tutorials",
  "home.browseByCategory": "Browse by Category",
  "home.browseByCategorySubtitle":
    "Fourteen sensing families, each with datasheet-backed specifications and real prices.",
  "home.viewAllCategories": "View all categories",
  "home.popularSensors": "Popular Sensors",
  "home.popularSensorsSubtitle": "The modules engineers reach for first.",
  "home.projects": "Learn. Build. Innovate.",
  "home.projectsSubtitle": "Project guides that connect sensors, code and real outcomes.",
  "home.viewAllProjects": "View all projects",
  "home.boards": "Popular IoT Boards",
  "home.boardsSubtitle": "Pinouts, GPIO limits, voltage and sensor compatibility for every controller.",
  "home.allBoards": "All boards",
  "home.newest": "Recently Added",
  "home.newestSubtitle": "Newest references in the library.",
  "home.seeAll": "See all",
  "home.trending": "Trending",
  "home.trendingSubtitle": "Most viewed this month.",
  "home.communication": "Communication Modules",
  "home.communicationSubtitle":
    "Wi-Fi, BLE, LoRa, cellular, RFID and industrial buses — with range, frequency and power.",
  "home.allModules": "All modules",
  "home.learningPath": "Beginner Learning Path",
  "home.learningPathSubtitle": "Start with the fundamentals, then build a working node.",
  "home.allTutorials": "All tutorials",
  "home.trustTitle": "Every specification is traceable",
  "home.trustBody":
    "Sensors carry a verification badge, their datasheet source and the date their price was captured. Estimated prices are labelled as estimates. Safety-critical claims are qualified — MQ sensors are never presented as certified gas alarms.",
  "home.howWeVerify": "How we verify data",
  "home.browseLibrary": "Browse the library",

  "catalogue.title": "IoT Sensor Library",
  "catalogue.subtitle":
    "{count} sensors across {categories} categories. Every entry documents its datasheet source, verification status and price capture date.",
  "catalogue.searchPlaceholder": "Filter these results by name or model…",
  "catalogue.noResults": "No sensors match these filters",
  "catalogue.noResultsHint":
    "Try removing a filter, widening the price range, or searching for a model number such as DHT22 or BME280.",
  "catalogue.resetFilters": "Reset filters",
  "catalogue.browseCategories": "Browse categories",
  "catalogue.sortPopular": "Most popular",
  "catalogue.sortNewest": "Newest first",
  "catalogue.sortName": "Name A–Z",
  "catalogue.sortPriceAsc": "Price: low to high",
  "catalogue.sortPriceDesc": "Price: high to low",
  "catalogue.showing": "Showing {count} of {total} results · page {page} of {pages}",

  "filters.category": "Category",
  "filters.manufacturer": "Manufacturer",
  "filters.outputType": "Output type",
  "filters.protocol": "Protocol",
  "filters.voltage": "Voltage",
  "filters.price": "Price (BDT)",
  "filters.verification": "Verification",
  "filters.anyVoltage": "Any voltage",
  "filters.anyStatus": "Any status",
  "filters.active": "{count} active",

  "footer.explore": "Explore",
  "footer.learn": "Learn",
  "footer.categories": "Categories",
  "footer.allSensors": "All sensors",
  "footer.communicationModules": "Communication modules",
  "footer.compareSensors": "Compare sensors",
  "footer.priceIndex": "Price index",
  "footer.tutorials": "Tutorials",
  "footer.projects": "Projects",
  "footer.glossary": "Glossary",
  "footer.manufacturers": "Manufacturers",
  "footer.aboutData": "About the data",
  "footer.contact": "Contact",
  "footer.rights": "All rights reserved.",

  "notice.degraded":
    "Database unreachable — showing bundled demo data. Admin edits are not persisted until MongoDB connects.",
  "notice.maintenance": "The site is in maintenance mode — data may be temporarily out of date.",

  "search.aria": "Search the encyclopedia",
} as const;

export type TranslationKey = keyof typeof en;
export type TranslationVars = Record<string, string | number>;

export const bn: Record<TranslationKey, string> = {
  "nav.home": "হোম",
  "nav.sensors": "সেন্সর দেখুন",
  "nav.categories": "ক্যাটাগরি",
  "nav.boards": "IoT বোর্ড",
  "nav.projects": "প্রজেক্ট",
  "nav.tutorials": "টিউটোরিয়াল",
  "nav.prices": "দাম",
  "nav.about": "পরিচিতি",
  "nav.allSensors": "সব সেন্সর",
  "nav.compareSensors": "সেন্সর তুলনা",
  "nav.admin": "অ্যাডমিন",
  "nav.signIn": "সাইন ইন",
  "nav.openDashboard": "অ্যাডমিন ড্যাশবোর্ড খুলুন",
  "nav.adminSignIn": "অ্যাডমিন সাইন ইন",
  "nav.openSearch": "সার্চ খুলুন",
  "nav.toggleMenu": "মেনু খুলুন বা বন্ধ করুন",
  "nav.mainNavigation": "প্রধান নেভিগেশন",
  "nav.language": "ভাষা",
  "nav.switchToBangla": "বাংলা",
  "nav.switchToEnglish": "English",

  "common.search": "খুঁজুন",
  "common.popular": "জনপ্রিয়:",
  "common.viewAll": "সব দেখুন",
  "common.seeAll": "সব দেখুন",
  "common.details": "বিস্তারিত",
  "common.compare": "তুলনা",
  "common.compareNow": "এখনই তুলনা",
  "common.clear": "মুছুন",
  "common.sort": "সাজান",
  "common.filters": "ফিল্টার",
  "common.sensors": "সেন্সর",
  "common.photoPending": "ছবি অপেক্ষমাণ",
  "common.selected": "নির্বাচিত",
  "common.forComparison": "তুলনার জন্য",
  "common.clearComparison": "তুলনা মুছুন",
  "common.previous": "আগের",
  "common.next": "পরের",
  "common.pagination": "পৃষ্ঠা বিভাজন",
  "common.apply": "প্রয়োগ করুন",
  "common.active": "চালু",

  "home.badge": "গ্লোবাল রেফারেন্স ও বাংলাদেশ দাম সূচি",
  "home.titleLead": "ঘুরে দেখুন",
  "home.titleAccent": "IoT সেন্সর ও ডিভাইসের জগৎ",
  "home.subtitle":
    "{sensors}+ সেন্সর, {boards}টি বোর্ড ও {modules}টি কমিউনিকেশন মডিউলের ডেটাশিট-ভিত্তিক স্পেসিফিকেশন, পিনআউট, ওয়্যারিং ডায়াগ্রাম, কাজ করা কোড আর দাম — ইঞ্জিনিয়ার, শিক্ষার্থী ও মেকারদের জন্য।",
  "home.statSensors": "সেন্সর",
  "home.statCategories": "ক্যাটাগরি",
  "home.statBoards": "বোর্ড",
  "home.statTutorials": "টিউটোরিয়াল",
  "home.browseByCategory": "ক্যাটাগরি অনুযায়ী দেখুন",
  "home.browseByCategorySubtitle":
    "চৌদ্দটি সেন্সিং পরিবার — প্রতিটির ডেটাশিট-ভিত্তিক স্পেসিফিকেশন ও বাস্তব দাম।",
  "home.viewAllCategories": "সব ক্যাটাগরি",
  "home.popularSensors": "জনপ্রিয় সেন্সর",
  "home.popularSensorsSubtitle": "ইঞ্জিনিয়াররা প্রথমেই যেগুলো বেছে নেন।",
  "home.projects": "শিখুন, বানান, উদ্ভাবন করুন",
  "home.projectsSubtitle": "সেন্সর, কোড আর বাস্তব ফলাফল — একসাথে জোড়া লাগানো প্রজেক্ট গাইড।",
  "home.viewAllProjects": "সব প্রজেক্ট",
  "home.boards": "জনপ্রিয় IoT বোর্ড",
  "home.boardsSubtitle": "সব কন্ট্রোলারের পিনআউট, GPIO সীমা, ভোল্টেজ ও সেন্সর সামঞ্জস্য।",
  "home.allBoards": "সব বোর্ড",
  "home.newest": "সদ্য যোগ হয়েছে",
  "home.newestSubtitle": "লাইব্রেরির একদম নতুন এন্ট্রি।",
  "home.seeAll": "সব দেখুন",
  "home.trending": "ট্রেন্ডিং",
  "home.trendingSubtitle": "এই মাসে সবচেয়ে বেশি দেখা হয়েছে।",
  "home.communication": "কমিউনিকেশন মডিউল",
  "home.communicationSubtitle":
    "Wi-Fi, BLE, LoRa, সেলুলার, RFID ও ইন্ডাস্ট্রিয়াল বাস — রেঞ্জ, ফ্রিকোয়েন্সি ও পাওয়ারসহ।",
  "home.allModules": "সব মডিউল",
  "home.learningPath": "শিক্ষানবিশদের পথ",
  "home.learningPathSubtitle": "মূল বিষয়গুলো দিয়ে শুরু করুন, তারপর একটা কাজ করা নোড বানান।",
  "home.allTutorials": "সব টিউটোরিয়াল",
  "home.trustTitle": "প্রতিটি স্পেসিফিকেশন যাচাইযোগ্য",
  "home.trustBody":
    "প্রতিটি সেন্সরে ভেরিফিকেশন ব্যাজ, ডেটাশিট সোর্স আর দাম সংগ্রহের তারিখ থাকে। অনুমানিত দাম আলাদা করে লেখা হয়। MQ সেন্সরকে কখনো সার্টিফায়েড গ্যাস অ্যালার্ম হিসেবে দেখানো হয় না।",
  "home.howWeVerify": "আমরা যেভাবে যাচাই করি",
  "home.browseLibrary": "লাইব্রেরি দেখুন",

  "catalogue.title": "IoT সেন্সর লাইব্রেরি",
  "catalogue.subtitle":
    "{count}টি সেন্সর, {categories}টি ক্যাটাগরিতে। প্রতিটি এন্ট্রিতে ডেটাশিট সোর্স, ভেরিফিকেশন স্ট্যাটাস ও দাম সংগ্রহের তারিখ লেখা আছে।",
  "catalogue.searchPlaceholder": "নাম বা মডেল দিয়ে ফলাফল ফিল্টার করুন…",
  "catalogue.noResults": "এই ফিল্টারে কোনো সেন্সর মেলেনি",
  "catalogue.noResultsHint":
    "ফিল্টার সরিয়ে দেখুন, দামের পরিসর বাড়ান, অথবা DHT22 বা BME280-এর মতো মডেল নম্বর দিয়ে খুঁজুন।",
  "catalogue.resetFilters": "ফিল্টার রিসেট করুন",
  "catalogue.browseCategories": "ক্যাটাগরি দেখুন",
  "catalogue.sortPopular": "সবচেয়ে জনপ্রিয়",
  "catalogue.sortNewest": "নতুন আগে",
  "catalogue.sortName": "নাম A–Z",
  "catalogue.sortPriceAsc": "দাম: কম থেকে বেশি",
  "catalogue.sortPriceDesc": "দাম: বেশি থেকে কম",
  "catalogue.showing": "{total}টির মধ্যে {count}টি দেখানো হচ্ছে · পৃষ্ঠা {page}/{pages}",

  "filters.category": "ক্যাটাগরি",
  "filters.manufacturer": "প্রস্তুতকারক",
  "filters.outputType": "আউটপুট ধরন",
  "filters.protocol": "প্রোটোকল",
  "filters.voltage": "ভোল্টেজ",
  "filters.price": "দাম (BDT)",
  "filters.verification": "যাচাই অবস্থা",
  "filters.anyVoltage": "যেকোনো ভোল্টেজ",
  "filters.anyStatus": "যেকোনো অবস্থা",
  "filters.active": "{count}টি চালু",

  "footer.explore": "ঘুরে দেখুন",
  "footer.learn": "শিখুন",
  "footer.categories": "ক্যাটাগরি",
  "footer.allSensors": "সব সেন্সর",
  "footer.communicationModules": "কমিউনিকেশন মডিউল",
  "footer.compareSensors": "সেন্সর তুলনা",
  "footer.priceIndex": "দাম সূচি",
  "footer.tutorials": "টিউটোরিয়াল",
  "footer.projects": "প্রজেক্ট",
  "footer.glossary": "শব্দকোষ",
  "footer.manufacturers": "প্রস্তুতকারক",
  "footer.aboutData": "ডেটা সম্পর্কে",
  "footer.contact": "যোগাযোগ",
  "footer.rights": "সর্বস্বত্ব সংরক্ষিত।",

  "notice.degraded":
    "ডেটাবেসে সংযোগ হচ্ছে না — বান্ডল করা ডেমো ডেটা দেখানো হচ্ছে। MongoDB কানেক্ট না হওয়া পর্যন্ত অ্যাডমিনের পরিবর্তন সেভ হবে না।",
  "notice.maintenance": "সাইটটি মেইনটেন্যান্স মোডে আছে — ডেটা সাময়িকভাবে পুরোনো হতে পারে।",

  "search.aria": "এনসাইক্লোপিডিয়ায় খুঁজুন",
};

export const dictionaries = { en, bn } as const;

export type Locale = keyof typeof dictionaries;

export function isLocale(value: string | undefined | null): value is Locale {
  return value === "en" || value === "bn";
}

export function translate(locale: Locale, key: TranslationKey, vars?: TranslationVars): string {
  const template = dictionaries[locale][key] ?? en[key];
  if (!vars) return template;
  return template.replace(/\{(\w+)\}/g, (match, name: string) =>
    name in vars ? String(vars[name]) : match,
  );
}
