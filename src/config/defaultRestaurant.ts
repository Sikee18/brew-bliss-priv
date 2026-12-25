import heroCafeImage from '../assets/images/hero-cafe.jpg';
import { MENU_CATEGORIES, MENU_ITEMS } from '../data/menuData';
import type { DiningTable, MenuCategory, MenuItem, RestaurantSettings } from '../types/models';

/**
 * Default template configuration used when initializing a fresh client site
 * or when running in local demo mode before Firebase is connected.
 *
 * After deploying a client's Firebase project, update everything directly
 * through the Admin Dashboard (`/admin` -> Settings) — no code edits needed!
 */
export const DEFAULT_RESTAURANT_SETTINGS: RestaurantSettings = {
  id: 'main',
  name: 'Brew & Bliss',
  tagline: 'Artisan Cafe & Roastery',
  heroTitle: 'Your Perfect Coffee Moment',
  description:
    'Welcome to Brew & Bliss — where single-origin roasts, velvety espresso pours, and handcrafted cafe plates come together in a warm, unhurried space made for every conversation.',
  logoUrl: '',
  bannerUrl: heroCafeImage,
  currencySymbol: '₹',
  currencyLocale: 'en-IN',
  taxRatePercent: 5,
  contact: {
    phone: '+91 98765 43210',
    email: 'hello@brewandbliss.example',
    address: '42 Roastery Lane, Indiranagar, Bengaluru',
  },
  hours: {
    weekdays: 'Mon – Fri: 8:00 AM – 10:30 PM',
    weekends: 'Sat – Sun: 8:30 AM – 11:30 PM',
  },
  highlights: [
    {
      title: 'Small-Batch Roasted',
      text: 'Specialty Arabica beans roasted fresh each week for balanced notes of caramel, toasted nut, and dark cocoa.',
    },
    {
      title: 'Crafted to Order',
      text: 'From 18-hour cold brew to wood-fired sourdough and brioche, every cup and plate is prepared when you visit.',
    },
    {
      title: 'Warm Table Hospitality',
      text: 'Take a seat, unwind, and order directly from your table with live status updates.',
    },
  ],
  theme: {
    primaryColor: '#b07d4f',
    primaryHoverColor: '#96673d',
    accentColor: '#2c1e16',
    backgroundColor: '#faf6f0',
    surfaceColor: '#fffdf9',
    textColor: '#2c1e16',
    mutedTextColor: '#6f5a4c',
  },
};

export const THEME_PRESETS: Array<{
  name: string;
  theme: RestaurantSettings['theme'];
}> = [
  {
    name: 'Warm Coffee (Default)',
    theme: {
      primaryColor: '#b07d4f',
      primaryHoverColor: '#96673d',
      accentColor: '#2c1e16',
      backgroundColor: '#faf6f0',
      surfaceColor: '#fffdf9',
      textColor: '#2c1e16',
      mutedTextColor: '#6f5a4c',
    },
  },
  {
    name: 'Olive Bistro',
    theme: {
      primaryColor: '#5b7247',
      primaryHoverColor: '#485b38',
      accentColor: '#24301f',
      backgroundColor: '#f6f7f2',
      surfaceColor: '#ffffff',
      textColor: '#222b1e',
      mutedTextColor: '#5d6658',
    },
  },
  {
    name: 'Terracotta Kitchen',
    theme: {
      primaryColor: '#c2593f',
      primaryHoverColor: '#a34730',
      accentColor: '#2f211e',
      backgroundColor: '#fcf6f3',
      surfaceColor: '#fffdfb',
      textColor: '#2e201d',
      mutedTextColor: '#6e5852',
    },
  },
  {
    name: 'Midnight Coastal',
    theme: {
      primaryColor: '#2c6e8a',
      primaryHoverColor: '#21566d',
      accentColor: '#162834',
      backgroundColor: '#f3f7f9',
      surfaceColor: '#ffffff',
      textColor: '#162834',
      mutedTextColor: '#546875',
    },
  },
];

export const DEFAULT_CATEGORIES: MenuCategory[] = MENU_CATEGORIES.map((cat, index) => ({
  id: cat.id,
  title: cat.title,
  subtitle: cat.subtitle,
  order: index,
  enabled: true,
}));

export const DEFAULT_MENU_ITEMS: MenuItem[] = MENU_ITEMS.map((item, index) => ({
  ...item,
  available: true,
  featured: Boolean(item.featured),
  order: index,
}));

export const DEFAULT_TABLES: DiningTable[] = [
  { id: 'tbl-1', name: 'Table 1', number: '1', publicToken: 'tbl1-a8f4c2e9d7b1', active: true, capacity: 2 },
  { id: 'tbl-2', name: 'Table 2', number: '2', publicToken: 'tbl2-k9m3p6r2x5v8', active: true, capacity: 4 },
  { id: 'tbl-3', name: 'Table 3', number: '3', publicToken: 'tbl3-w4q7n2j5h8c1', active: true, capacity: 4 },
  { id: 'tbl-4', name: 'Table 4', number: '4', publicToken: 'tbl4-z6y1b5d9f3g7', active: true, capacity: 6 },
  { id: 'tbl-5', name: 'Window Patio 5', number: '5', publicToken: 'tbl5-t2u8v4w6x9y3', active: true, capacity: 2 },
];
