export type DietaryType = "veg" | "non-veg";

export type PageRoute = "home" | "menu" | "cart";

export type MenuCategoryId =
  | "espresso-coffee"
  | "iced-blended"
  | "tea-refreshers"
  | "sandwiches-burgers"
  | "pasta-pizza"
  | "desserts";

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  dietary: DietaryType;
  image: string;
  imageAlt: string;
  categoryId: MenuCategoryId;
  featured?: boolean;
}

export interface MenuCategory {
  id: MenuCategoryId;
  title: string;
  subtitle: string;
}
