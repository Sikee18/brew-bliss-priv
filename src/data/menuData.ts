import belgianMochaFrappeImg from "../assets/images/belgian-mocha-frappe.jpg";
import cappuccinoImg from "../assets/images/cappuccino.jpg";
import caramelMacchiatoImg from "../assets/images/caramel-macchiato.jpg";
import chickenBriocheBurgerImg from "../assets/images/chicken-brioche-burger.jpg";
import coldBrewReserveImg from "../assets/images/cold-brew-reserve.jpg";
import espressoTiramisuImg from "../assets/images/espresso-tiramisu.jpg";
import gardenVeggieClubImg from "../assets/images/garden-veggie-club.jpg";
import hazelnutLatteImg from "../assets/images/hazelnut-latte.jpg";
import herbSteakFettuccineImg from "../assets/images/herb-steak-fettuccine.jpg";
import hibiscusBerryCoolerImg from "../assets/images/hibiscus-berry-cooler.jpg";
import icedSpanishLatteImg from "../assets/images/iced-spanish-latte.jpg";
import margheritaPizzaImg from "../assets/images/margherita-pizza.jpg";
import mediterraneanCheesePaniniImg from "../assets/images/mediterranean-cheese-panini.jpg";
import peachIcedTeaImg from "../assets/images/peach-iced-tea.jpg";
import saltedCaramelCheesecakeImg from "../assets/images/salted-caramel-cheesecake.jpg";
import spicedMasalaChaiImg from "../assets/images/spiced-masala-chai.jpg";
import spicyPenneArrabbiataImg from "../assets/images/spicy-penne-arrabbiata.jpg";
import warmFudgeBrownieImg from "../assets/images/warm-fudge-brownie.jpg";
import type { MenuCategory, MenuItem } from "../types/menu";

export const MENU_CATEGORIES: MenuCategory[] = [
  {
    id: "espresso-coffee",
    title: "Espresso & Coffee",
    subtitle: "Double-shot house roasts steamed to silky perfection.",
  },
  {
    id: "iced-blended",
    title: "Iced & Blended Beverages",
    subtitle:
      "Slow-steeped cold brews, layered iced pours, and velvet frappes.",
  },
  {
    id: "tea-refreshers",
    title: "Tea & Refreshers",
    subtitle: "Aromatic loose-leaf infusions and bright sparkling coolers.",
  },
  {
    id: "sandwiches-burgers",
    title: "Sandwiches & Burgers",
    subtitle: "Warm artisan sourdough melts and toasted brioche classics.",
  },
  {
    id: "pasta-pizza",
    title: "Pasta & Pizza",
    subtitle:
      "Comforting handmade sauces and crisp wood-fired sourdough crusts.",
  },
  {
    id: "desserts",
    title: "Desserts",
    subtitle:
      "Rich, small-batch sweets crafted to pair with your favourite cup.",
  },
];

export const MENU_ITEMS: MenuItem[] = [
  // Espresso & Coffee
  {
    id: "classic-cappuccino",
    name: "Classic Cappuccino",
    description:
      "Double shot of house-roasted espresso crowned with velvety steamed milk and crisp microfoam.",
    price: 210,
    dietary: "veg",
    image: cappuccinoImg,
    imageAlt:
      "Classic cappuccino with rosetta latte art in a beige ceramic cup",
    categoryId: "espresso-coffee",
    featured: true,
  },
  {
    id: "caramel-macchiato",
    name: "Caramel Macchiato",
    description:
      "Rich espresso layered over silky steamed milk and vanilla notes, finished with warm caramel drizzle.",
    price: 260,
    dietary: "veg",
    image: caramelMacchiatoImg,
    imageAlt:
      "Layered caramel macchiato in a clear glass mug with caramel drizzle",
    categoryId: "espresso-coffee",
  },
  {
    id: "hazelnut-latte",
    name: "Roasted Hazelnut Latte",
    description:
      "Smooth double espresso blended with creamy milk and aromatic roasted hazelnut notes.",
    price: 250,
    dietary: "veg",
    image: hazelnutLatteImg,
    imageAlt: "Hazelnut latte with heart latte art in a sand ceramic mug",
    categoryId: "espresso-coffee",
  },

  // Iced & Blended Beverages
  {
    id: "iced-spanish-latte",
    name: "Iced Spanish Latte",
    description:
      "Chilled espresso poured over cold milk and sweetened condensed milk across crystal ice.",
    price: 270,
    dietary: "veg",
    image: icedSpanishLatteImg,
    imageAlt: "Iced Spanish latte in a ribbed tall glass with espresso swirls",
    categoryId: "iced-blended",
    featured: true,
  },
  {
    id: "cold-brew-reserve",
    name: "Cold Brew Reserve",
    description:
      "Slow-steeped for 18 hours for a naturally sweet, low-acid pour with dark chocolate notes.",
    price: 240,
    dietary: "veg",
    image: coldBrewReserveImg,
    imageAlt: "Cold brew coffee over a clear ice cube in a crystal glass",
    categoryId: "iced-blended",
  },
  {
    id: "belgian-mocha-frappe",
    name: "Belgian Mocha Frappe",
    description:
      "Ice-blended espresso, dark Belgian cocoa, and cold milk topped with whipped cream and shavings.",
    price: 290,
    dietary: "veg",
    image: belgianMochaFrappeImg,
    imageAlt:
      "Belgian mocha frappe topped with whipped cream and cocoa shavings",
    categoryId: "iced-blended",
  },

  // Tea & Refreshers
  {
    id: "spiced-masala-chai",
    name: "Spiced Masala Chai",
    description:
      "Assam loose-leaf tea simmered slowly with crushed green cardamom, ginger, and warm cinnamon.",
    price: 160,
    dietary: "veg",
    image: spicedMasalaChaiImg,
    imageAlt: "Spiced masala chai in a stoneware cup with whole spices",
    categoryId: "tea-refreshers",
  },
  {
    id: "peach-iced-tea",
    name: "Peach Iced Tea",
    description:
      "Freshly brewed black tea shaken with ripe orchard peach puree, fresh mint, and bright citrus.",
    price: 190,
    dietary: "veg",
    image: peachIcedTeaImg,
    imageAlt: "Chilled peach iced tea with peach slices and mint garnish",
    categoryId: "tea-refreshers",
    featured: true,
  },
  {
    id: "hibiscus-berry-cooler",
    name: "Hibiscus Berry Cooler",
    description:
      "Tart ruby hibiscus infusion layered with muddled berries and sparkling soda over ice.",
    price: 220,
    dietary: "veg",
    image: hibiscusBerryCoolerImg,
    imageAlt:
      "Ruby hibiscus berry cooler with floating raspberries and blueberries",
    categoryId: "tea-refreshers",
  },

  // Sandwiches & Burgers
  {
    id: "smoked-chicken-brioche-burger",
    name: "Smoked Chicken Brioche Burger",
    description:
      "Grilled herb chicken patty, aged cheddar, caramelized onions, and garlic aioli in toasted brioche.",
    price: 360,
    dietary: "non-veg",
    image: chickenBriocheBurgerImg,
    imageAlt:
      "Smoked chicken brioche burger with melted cheddar and caramelized onions",
    categoryId: "sandwiches-burgers",
    featured: true,
  },
  {
    id: "mediterranean-cheese-panini",
    name: "Mediterranean Olive Panini",
    description:
      "Char-grilled sourdough panini pressed with roasted tomato, black olives, melted mozzarella, and herbs.",
    price: 340,
    dietary: "veg",
    image: mediterraneanCheesePaniniImg,
    imageAlt:
      "Grilled Mediterranean panini with melted cheese, tomato, and black olives",
    categoryId: "sandwiches-burgers",
  },
  {
    id: "garden-veggie-club",
    name: "Garden Veggie Club",
    description:
      "Triple-decker multigrain toast layered with crisp cucumber, lettuce, red onion, peppers, and herb mayo.",
    price: 290,
    dietary: "veg",
    image: gardenVeggieClubImg,
    imageAlt:
      "Triple-decker garden veggie club sandwich on seeded toasted bread",
    categoryId: "sandwiches-burgers",
  },

  // Pasta & Pizza
  {
    id: "spicy-penne-arrabbiata",
    name: "Spicy Penne Arrabbiata",
    description:
      "Al dente penne tossed in a bright tomato garlic chili sauce, finished with aged parmesan and sweet basil.",
    price: 360,
    dietary: "veg",
    image: spicyPenneArrabbiataImg,
    imageAlt:
      "Spicy penne arrabbiata pasta garnished with fresh basil and parmesan",
    categoryId: "pasta-pizza",
  },
  {
    id: "wood-fired-margherita-pizza",
    name: "Wood-Fired Margherita",
    description:
      "Hand-stretched sourdough crust with San Marzano tomato sauce, fresh mozzarella, and sweet basil.",
    price: 380,
    dietary: "veg",
    image: margheritaPizzaImg,
    imageAlt: "Wood-fired sourdough Margherita pizza with basil leaves",
    categoryId: "pasta-pizza",
    featured: true,
  },
  {
    id: "herb-steak-fettuccine",
    name: "Herb-Seared Steak Fettuccine",
    description:
      "Pan-seared tender steak, roasted cherry tomatoes, and sautéed mushrooms folded into garlic herb fettuccine.",
    price: 460,
    dietary: "non-veg",
    image: herbSteakFettuccineImg,
    imageAlt:
      "Herb-seared steak and mushroom fettuccine with roasted cherry tomatoes",
    categoryId: "pasta-pizza",
  },

  // Desserts
  {
    id: "classic-espresso-tiramisu",
    name: "Classic Espresso Tiramisu",
    description:
      "Layers of espresso-soaked sponge, whipped mascarpone cream, and fine dark cocoa powder.",
    price: 290,
    dietary: "veg",
    image: espressoTiramisuImg,
    imageAlt: "Slice of layered espresso tiramisu dusted with cocoa powder",
    categoryId: "desserts",
    featured: true,
  },
  {
    id: "salted-caramel-cheesecake",
    name: "Salted Caramel Cheesecake",
    description:
      "Velvety baked cheesecake drizzled with golden salted caramel and crowned with dark chocolate curls.",
    price: 320,
    dietary: "veg",
    image: saltedCaramelCheesecakeImg,
    imageAlt:
      "Salted caramel cheesecake slice topped with dark chocolate curls",
    categoryId: "desserts",
  },
  {
    id: "warm-fudge-brownie",
    name: "Warm Fudge Brownie",
    description:
      "Rich dark chocolate chunk brownie served warm beneath a generous scoop of vanilla bean ice cream.",
    price: 280,
    dietary: "veg",
    image: warmFudgeBrownieImg,
    imageAlt:
      "Stacked warm dark chocolate fudge brownie topped with vanilla ice cream",
    categoryId: "desserts",
  },
];

export const FEATURED_MENU_ITEMS: MenuItem[] = MENU_ITEMS.filter(
  (item) => item.featured,
);
