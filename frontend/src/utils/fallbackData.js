const createSvgPlaceholder = (label, bg = '#EBF3F0', accent = '#397C78') => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600"><rect width="800" height="600" fill="${bg}"/><circle cx="400" cy="260" r="72" fill="${accent}" fill-opacity="0.14"/><path d="M368 250h64l-8 46h-48l-8-46zm14-14a18 18 0 0 1 36 0" fill="none" stroke="${accent}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><text x="400" y="382" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="26" font-weight="700" fill="${accent}">${label}</text></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
};

export const FALLBACK_IMAGES = {
  category: createSvgPlaceholder('SHOPNEST Category', '#EBF3F0', '#397C78'),
  product: createSvgPlaceholder('SHOPNEST Product', '#F5F0E6', '#397C78'),
  restaurant: createSvgPlaceholder('SHOPNEST Restaurant', '#EBF3F0', '#23504D'),
  food: createSvgPlaceholder('SHOPNEST Dish', '#F5F0E6', '#397C78'),
};

export const getFallbackImage = (type = 'product') =>
  FALLBACK_IMAGES[type] || FALLBACK_IMAGES.product;

export const handleImageError = (type = 'product') => (e) => {
  const img = e.currentTarget;
  if (img.dataset.fallbackApplied) return;
  img.dataset.fallbackApplied = '1';
  img.src = getFallbackImage(type);
};

export const FALLBACK_CATEGORIES = [
  {
    id: 1,
    name: 'Electronics',
    slug: 'electronics',
    display_image: 'https://images.unsplash.com/photo-1498049794561-7780e7231661?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 2,
    name: 'Fashion',
    slug: 'fashion',
    display_image: 'https://images.unsplash.com/photo-1445205170230-053b83016050?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 3,
    name: 'Home Appliances',
    slug: 'home-appliances',
    display_image: 'https://images.unsplash.com/photo-1556911220-bff31c812dba?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 4,
    name: 'Beauty',
    slug: 'beauty',
    display_image: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 5,
    name: 'Accessories',
    slug: 'accessories',
    display_image: 'https://images.unsplash.com/photo-1523170335258-f5ed11844a49?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 6,
    name: 'Grocery',
    slug: 'grocery',
    display_image: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=800&q=80',
  },
];

export const FALLBACK_PRODUCTS = [
  {
    id: 1,
    name: 'AeroSound Pro Wireless Headphones',
    category: 1,
    category_name: 'Electronics',
    description: 'Active noise-canceling over-ear Bluetooth 5.3 headphones with 40-hour battery life.',
    price: '4999.00',
    stock: 25,
    rating: '4.80',
    is_featured: true,
    display_image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 2,
    name: 'PulseFit AMOLED Smartwatch',
    category: 1,
    category_name: 'Electronics',
    description: '1.43-inch AMOLED display smartwatch with continuous heart-rate and GPS tracking.',
    price: '3499.00',
    stock: 30,
    rating: '4.65',
    is_featured: true,
    display_image: 'https://images.unsplash.com/photo-1546868871-7041f2a55e12?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 4,
    name: 'UrbanStride Classic Running Sneakers',
    category: 2,
    category_name: 'Fashion',
    description: 'Breathable knit-mesh athletic sneakers with responsive dual-density cushioning.',
    price: '2799.00',
    stock: 40,
    rating: '4.70',
    is_featured: true,
    display_image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 6,
    name: 'BaristaBrew Espresso Coffee Maker',
    category: 3,
    category_name: 'Home Appliances',
    description: '15-bar pressure compact espresso machine with stainless steel steam wand.',
    price: '8999.00',
    stock: 12,
    rating: '4.85',
    is_featured: true,
    display_image: 'https://images.unsplash.com/photo-1517668808822-9ebb02f2a0e6?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 9,
    name: 'Lumiere Vitamin C & Hyaluronic Serum',
    category: 4,
    category_name: 'Beauty',
    description: 'Brightening facial serum formulated with 15% Vitamin C and botanical hyaluronic acid.',
    price: '899.00',
    stock: 50,
    rating: '4.75',
    is_featured: true,
    display_image: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 11,
    name: 'Chronos Minimalist Leather Watch',
    category: 5,
    category_name: 'Accessories',
    description: 'Sapphire crystal analog wristwatch with brushed stainless steel case and leather strap.',
    price: '3299.00',
    stock: 18,
    rating: '4.82',
    is_featured: true,
    display_image: 'https://images.unsplash.com/photo-1524592094714-0f0654e20314?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 13,
    name: 'Highland Estate Arabica Coffee Beans (500g)',
    category: 6,
    category_name: 'Grocery',
    description: 'Single-origin medium-roast 100% Arabica whole coffee beans.',
    price: '649.00',
    stock: 60,
    rating: '4.90',
    is_featured: true,
    display_image: 'https://images.unsplash.com/photo-1559056199-641a0ac8b55e?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 12,
    name: 'NomadPack Water-Resistant Backpack',
    category: 5,
    category_name: 'Accessories',
    description: '22L commuter laptop backpack with padded 16-inch sleeve.',
    price: '1899.00',
    stock: 28,
    rating: '4.68',
    is_featured: true,
    display_image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=800&q=80',
  },
];

export const FALLBACK_RESTAURANTS = [
  {
    id: 1,
    name: 'La Piazza Woodfired Kitchen',
    cuisine_type: 'Italian & Pizza',
    location: 'Indiranagar, Bengaluru',
    description: 'Authentic Neapolitan woodfired pizzas, handmade pastas, and classic Italian tiramisu.',
    rating: '4.80',
    delivery_time: '25-35 mins',
    is_popular: true,
    display_image: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 2,
    name: 'Spice Route Bistro',
    cuisine_type: 'North Indian',
    location: 'Koramangala, Bengaluru',
    description: 'Rich slow-cooked curries, smoky tandoori platters, and fragrant biryanis.',
    rating: '4.75',
    delivery_time: '30-40 mins',
    is_popular: true,
    display_image: 'https://images.unsplash.com/photo-1552566626-52f8b828add9?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 3,
    name: 'SmashCraft Burger House',
    cuisine_type: 'American & Burgers',
    location: 'Church Street, Bengaluru',
    description: 'Double-seared smash burgers, crispy loaded fries, and hand-spun milkshakes.',
    rating: '4.65',
    delivery_time: '20-30 mins',
    is_popular: true,
    display_image: 'https://images.unsplash.com/photo-1466978913421-dad2ebd01d17?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 4,
    name: 'Sakura Bowl & Wok',
    cuisine_type: 'Asian & Pan-Asian',
    location: 'Jayanagar, Bengaluru',
    description: 'Vibrant ramen bowls, crispy dim sum, and wok-tossed noodles with bold umami flavors.',
    rating: '4.70',
    delivery_time: '25-35 mins',
    is_popular: true,
    display_image: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 5,
    name: 'GreenLeaf Mediterranean Grill',
    cuisine_type: 'Mediterranean & Healthy',
    location: 'HSR Layout, Bengaluru',
    description: 'Wholesome grain bowls, wood-grilled kebabs, and creamy hummus platters.',
    rating: '4.55',
    delivery_time: '25-30 mins',
    is_popular: true,
    display_image: 'https://images.unsplash.com/photo-1537047902294-62a40c20a6ae?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 6,
    name: 'Velvet Crumb Patisserie & Cafe',
    cuisine_type: 'Bakery, Desserts & Cafe',
    location: 'Sadashivanagar, Bengaluru',
    description: 'Artisanal sourdough sandwiches, French pastries, decadent cheesecakes, and coffee.',
    rating: '4.85',
    delivery_time: '20-30 mins',
    is_popular: true,
    display_image: 'https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=900&q=80',
  },
];
