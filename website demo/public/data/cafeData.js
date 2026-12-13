/**
 * ============================================================================
 * CRUMB & CUP — EDITABLE CAFE CONTENT (BOTANICAL PATISSERIE EDITION · ₹ INR)
 * ============================================================================
 * All cafe details, hero video slides, 5 menu categories, custom box options,
 * offers, hours, and contact details are editable placeholders.
 */

export const CAFE_INFO = {
  name: "Crumb & Cup",
  tagline: "Scratch-baked cakes, seared brioche burgers, and cold-whisked drinks made for slowing down.",
  heroHeadline: "A little moment of something sweet.",
  demoBadge: "Botanical Patisserie · Indiranagar",

  contact: {
    addressLine1: "24 Maplewood Lane, Indiranagar",
    addressLine2: "Bengaluru, KA 560038",
    neighborhoodNote: "Near Willow Park Corner (Sample Address)",
    phoneDisplay: "+91 98765 01420",
    phoneHref: "tel:+919876501420",
    email: "hello@crumbandcup.example",
    sampleNotice: "Sample contact details for demo preview only."
  },

  hours: [
    { days: "Tuesday – Friday", time: "8:00 AM – 9:00 PM" },
    { days: "Saturday – Sunday", time: "8:30 AM – 10:00 PM" },
    { days: "Monday", time: "Closed (Resting & Prep)" }
  ],

  fulfillment: {
    pickupLeadTime: "15–20 mins",
    deliveryWindow: "30–45 mins within 3 km",
    deliveryFee: 45,
    freeDeliveryThreshold: 600
  }
};

/**
 * 3-Slide Hero Cake Video Reel
 * Reuses local cake footage with distinct visual grades, start cues & stories.
 * Swap `src` anytime with additional .mp4 files in ./media/
 */
export const HERO_VIDEO_SLIDES = [
  {
    id: "slide-berry-layer",
    src: "./media/hero-cake.mp4",
    poster: "./images/berry-cheesecake.jpg",
    startTime: 0,
    playbackRate: 1,
    filterClass: "reel-filter--natural",
    badge: "Reel 01 · Signature Bake",
    title: "Vanilla & Berry Compote",
    subtitle: "Whipped mascarpone, sponge & blackberry glaze",
    linkedItemId: "berry-cheesecake"
  },
  {
    id: "slide-rose-glaze",
    src: "./media/hero-cake.mp4",
    poster: "./images/chocolate-cake.jpg",
    startTime: 2.1,
    playbackRate: 0.92,
    filterClass: "reel-filter--golden",
    badge: "Reel 02 · Morning Frosted",
    title: "Honeyed Cream & Crumb",
    subtitle: "Warm golden-hour frosting with floral berry notes",
    linkedItemId: "pistachio-tres-leches"
  },
  {
    id: "slide-patisserie-cut",
    src: "./media/hero-cake.mp4",
    poster: "./images/berry-cheesecake.jpg",
    startTime: 4.2,
    playbackRate: 1.05,
    filterClass: "reel-filter--velvet",
    badge: "Reel 03 · Chef's Showcase",
    title: "Midnight Patisserie Slice",
    subtitle: "Deep berry reduction & hand-piped buttercream",
    linkedItemId: "chocolate-cake"
  }
];

/**
 * 5 Distinct Menu Categories + "All" View
 */
export const MENU_CATEGORIES = [
  { id: "all", label: "All Menu", tone: "emerald", icon: "✦" },
  { id: "cakes", label: "Cakes", tone: "coral", icon: "🍰" },
  { id: "burgers", label: "Burgers", tone: "amber", icon: "🍔" },
  { id: "drinks", label: "Drinks", tone: "pistachio", icon: "🥤" },
  { id: "coffee-tea", label: "Coffee & Tea", tone: "emerald", icon: "☕" },
  { id: "snacks", label: "Snacks", tone: "plum", icon: "🍟" }
];

export const CATEGORY_FALLBACKS = {
  cakes: "./images/berry-cheesecake.jpg",
  burgers: "./images/truffle-fries.jpg",
  drinks: "./images/lemonade.jpg",
  "coffee-tea": "./images/cappuccino.jpg",
  snacks: "./images/truffle-fries.jpg"
};

/**
 * Menu Catalog (Prices in ₹ INR)
 */
export const MENU_ITEMS = [
  // --- 1. Cakes ---
  {
    id: "berry-cheesecake",
    name: "Velvet Berry Cheesecake",
    category: "cakes",
    tone: "coral",
    diet: "Veg",
    price: 320,
    favourite: true,
    tag: "Best Seller",
    description: "Slow-baked vanilla bean cheesecake on a toasted biscuit crust, finished with blackberry-raspberry compote.",
    image: "./images/berry-cheesecake.jpg",
    alt: "Creamy vanilla cheesecake slice drizzled with berry compote and fresh blackberries and raspberries."
  },
  {
    id: "chocolate-cake",
    name: "Dark Chocolate Ganache Cake",
    category: "cakes",
    tone: "plum",
    diet: "Eggless Option",
    price: 290,
    favourite: true,
    tag: "House Bake",
    description: "Three tender cocoa sponge layers filled with whipped 70% dark chocolate ganache and crisp cocoa curls.",
    image: "./images/chocolate-cake.jpg",
    alt: "A tall slice of layered dark chocolate ganache cake topped with chocolate curls on a stoneware plate."
  },
  {
    id: "pistachio-tres-leches",
    name: "Pistachio Rose Tres Leches",
    category: "cakes",
    tone: "pistachio",
    diet: "Veg",
    price: 340,
    favourite: false,
    tag: "Chef's New",
    description: "Feather-light sponge soaked in cardamom-rose milk, topped with whipped cream and crushed roasted pistachios.",
    image: "./images/berry-cheesecake.jpg",
    alt: "Soft frosted sponge cake layered with cream and fresh berry-floral accents."
  },
  {
    id: "almond-croissant",
    name: "Twice-Baked Almond Croissant",
    category: "cakes",
    tone: "amber",
    diet: "Veg",
    price: 210,
    favourite: false,
    tag: "Morning Bake",
    description: "Flaky laminated butter pastry filled with warm almond frangipane and topped with toasted sliced almonds.",
    image: "https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=900&q=80",
    alt: "Golden flaky butter croissants freshly baked in warm morning sunlight."
  },

  // --- 2. Burgers ---
  {
    id: "classic-cheeseburger",
    name: "Classic Brioche Cheeseburger",
    category: "burgers",
    tone: "amber",
    diet: "Chef's Pick",
    price: 380,
    favourite: true,
    tag: "All-Day Kitchen",
    description: "Seared patty, aged sharp cheddar, caramelized onions, crisp greens, and smoky house sauce on warm brioche.",
    image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=900&q=80",
    alt: "Toasted brioche cheeseburger layered with melted cheddar, crisp lettuce, tomato, and savory sauce."
  },
  {
    id: "crispy-chicken-burger",
    name: "Crispy Buttermilk Chicken Burger",
    category: "burgers",
    tone: "coral",
    diet: "Crispy",
    price: 395,
    favourite: false,
    tag: "Crispy & Warm",
    description: "Crunchy spiced buttermilk chicken fillet with tangy herb slaw, dill pickles, and roasted garlic aioli on brioche.",
    image: "https://images.unsplash.com/photo-1761515397046-44035db91504?auto=format&fit=crop&w=900&q=80",
    alt: "Golden crispy fried chicken burger on a soft bun served with crunchy fries."
  },
  {
    id: "focaccia-sandwich",
    name: "Roasted Pepper & Pesto Melt",
    category: "burgers",
    tone: "pistachio",
    diet: "Veg",
    price: 340,
    favourite: false,
    tag: "Vegetarian",
    description: "House-baked rosemary focaccia pressed with sweet roasted peppers, basil pesto, fresh mozzarella, and wild arugula.",
    image: "https://images.unsplash.com/photo-1762335753259-45f97def5ae8?auto=format&fit=crop&w=900&q=80",
    alt: "Pressed rosemary focaccia melt with herbs and melted cheese beside a cup of coffee."
  },

  // --- 3. Drinks ---
  {
    id: "lemonade",
    name: "House Berry & Mint Lemonade",
    category: "drinks",
    tone: "coral",
    diet: "Veg",
    price: 180,
    favourite: true,
    tag: "Refreshing",
    description: "Fresh-pressed lemon juice shaken with crushed blackberries, raspberries, sparkling water, and garden mint.",
    image: "./images/lemonade.jpg",
    alt: "Tall iced glass of sparkling berry lemonade garnished with lemon slices, fresh berries, and mint."
  },
  {
    id: "iced-latte",
    name: "Iced Caramel Oat Latte",
    category: "drinks",
    tone: "amber",
    diet: "Veg",
    price: 245,
    favourite: false,
    tag: "Cold Espresso",
    description: "Chilled double espresso poured over crystal ice, creamy oat milk, and house-cooked burnt sugar caramel.",
    image: "./images/iced-latte.jpg",
    alt: "Tall glass of iced latte showing dark espresso swirling through creamy oat milk over ice."
  },
  {
    id: "iced-berry-matcha",
    name: "Iced Berry Cream Matcha",
    category: "drinks",
    tone: "pistachio",
    diet: "Veg",
    price: 275,
    favourite: false,
    tag: "Seasonal Hit",
    description: "Layered iced ceremonial matcha poured over chilled oat milk and our signature crushed berry puree.",
    image: "https://images.unsplash.com/photo-1786602181654-202756704a93?auto=format&fit=crop&w=900&q=80",
    alt: "Layered iced matcha and berry drink inside a sunny neighborhood coffee shop."
  },

  // --- 4. Coffee & Tea ---
  {
    id: "cappuccino",
    name: "Velvet Cappuccino",
    category: "coffee-tea",
    tone: "emerald",
    diet: "Veg",
    price: 195,
    favourite: false,
    tag: "Double Espresso",
    description: "Rich espresso from our Chikmagalur medium-roast blend under silky microfoam in a warm ceramic cup.",
    image: "./images/cappuccino.jpg",
    alt: "Speckled ceramic cup holding a freshly poured cappuccino with rosetta latte art on a wooden table."
  },
  {
    id: "matcha-latte",
    name: "Honey Oat Matcha Latte",
    category: "coffee-tea",
    tone: "pistachio",
    diet: "Veg",
    price: 260,
    favourite: false,
    tag: "Ceremonial Grade",
    description: "Stone-ground Japanese green tea whisked to order with creamy oat milk and a drizzle of wildflower honey.",
    image: "https://images.unsplash.com/photo-1749280447307-31a68eb38673?auto=format&fit=crop&w=900&q=80",
    alt: "Glass of layered green matcha latte resting on a sunlit minimalist cafe table."
  },
  {
    id: "spiced-chai",
    name: "House Cardamom Chai",
    category: "coffee-tea",
    tone: "amber",
    diet: "Veg",
    price: 140,
    favourite: false,
    tag: "Warm Spice",
    description: "Slow-simmered Assam black tea with crushed green cardamom, cinnamon bark, fresh ginger, and steamed milk.",
    image: "./images/cappuccino.jpg",
    alt: "Warm spiced tea latte with velvety foam served on a sunlit oak cafe table."
  },

  // --- 5. Snacks ---
  {
    id: "truffle-fries",
    name: "Truffle Parmesan Fries",
    category: "snacks",
    tone: "plum",
    diet: "Veg",
    price: 240,
    favourite: false,
    tag: "Shareable",
    description: "Crisp hand-cut golden fries tossed with aged parmesan, chopped parsley, and roasted garlic herb aioli.",
    image: "./images/truffle-fries.jpg",
    alt: "Bowl of crisp golden parmesan truffle fries served with a small ceramic ramekin of herb aioli."
  },
  {
    id: "brioche-toast-plate",
    name: "Berry & Cream Brioche Toast",
    category: "snacks",
    tone: "coral",
    diet: "Veg",
    price: 250,
    favourite: false,
    tag: "Sweet Snack",
    description: "Thick-cut toasted brioche layered with whipped mascarpone, berry jam, and flaky sea salt.",
    image: "./images/berry-cheesecake.jpg",
    alt: "Sweet cafe pastry plate featuring cream and vibrant berry compote on linen."
  },
  {
    id: "chocolate-tasting-bite",
    name: "Warm Cocoa Brownie Squares",
    category: "snacks",
    tone: "plum",
    diet: "Eggless Option",
    price: 190,
    favourite: false,
    tag: "Fudgy",
    description: "Two bite-sized sea-salt dark chocolate squares baked crisp on the edges and fudgy through the center.",
    image: "./images/chocolate-cake.jpg",
    alt: "Rich dark chocolate layered confection dusted with cocoa on a stoneware plate."
  }
];

/**
 * Interactive "Build Your Craving Box" Mood Presets (15% Bundle Discount)
 */
export const BOX_MOODS = [
  {
    id: "mood-sweet",
    label: "Berry & Bliss",
    note: "Sweet berry cake + cheesy burger + sparkling mint lemonade",
    cakeId: "berry-cheesecake",
    savoryId: "classic-cheeseburger",
    drinkId: "lemonade"
  },
  {
    id: "mood-matcha",
    label: "Botanical Matcha",
    note: "Pistachio rose cake + pesto focaccia melt + iced berry matcha",
    cakeId: "pistachio-tres-leches",
    savoryId: "focaccia-sandwich",
    drinkId: "iced-berry-matcha"
  },
  {
    id: "mood-cozy",
    label: "Midnight Espresso",
    note: "Dark chocolate ganache + truffle fries + caramel oat latte",
    cakeId: "chocolate-cake",
    savoryId: "truffle-fries",
    drinkId: "iced-latte"
  }
];

/**
 * Special Offers & Combos (Prices in ₹ INR)
 */
export const OFFERS = [
  {
    id: "offer-coffee-cake-combo",
    featured: true,
    tone: "emerald",
    badge: "Featured Signature Deal",
    title: "The Slow Afternoon Coffee & Cake Combo",
    description: "Pair any handcrafted Velvet Cappuccino (or Iced Oat Latte) with a generous slice of Dark Chocolate Ganache Cake or Velvet Berry Cheesecake.",
    price: 410,
    originalPrice: 515,
    savingsText: "Save ₹105",
    availability: "Daily · 12:00 PM – Close",
    image: "./images/berry-cheesecake.jpg",
    alt: "A slice of berry cheesecake paired alongside a warm ceramic coffee cup."
  },
  {
    id: "offer-morning-ritual",
    featured: false,
    tone: "amber",
    badge: "Morning Deal",
    title: "Early Bird Pastry & Espresso",
    description: "Start slow with a Twice-Baked Almond Croissant and a double-shot Velvet Cappuccino pulled fresh every morning.",
    price: 330,
    originalPrice: 405,
    savingsText: "Save ₹75",
    availability: "Tue–Sun · Until 11:30 AM",
    image: "./images/cappuccino.jpg",
    alt: "Freshly poured cappuccino in a speckled cream ceramic cup on a sunlit oak table."
  },
  {
    id: "offer-lunch-duo",
    featured: false,
    tone: "coral",
    badge: "All-Day Combo",
    title: "Brioche Burger & Berry Lemonade Box",
    description: "Choose our Classic Brioche Cheeseburger paired with a tall chilled House Berry & Mint Lemonade for pickup or local delivery.",
    price: 480,
    originalPrice: 560,
    savingsText: "Save ₹80",
    availability: "All-Day Kitchen Special",
    image: "./images/lemonade.jpg",
    alt: "Chilled glass of sparkling berry lemonade with fresh lemon and mint on a wooden table."
  }
];
