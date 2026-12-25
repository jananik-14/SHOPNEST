from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand
from cart.models import Cart
from products.models import Product, ProductCategory
from restaurants.models import FoodCategory, FoodItem, Restaurant

User = get_user_model()


class Command(BaseCommand):
    help = 'Seeds initial users, product categories, products, restaurants, food categories, and food items into MySQL.'

    def handle(self, *args, **options):
        self.stdout.write('Seeding SHOPNEST database...')

        # 1. Users
        admin_user, created = User.objects.get_or_create(
            email='admin@shopnest.com',
            defaults={
                'username': 'admin',
                'full_name': 'ShopNest Admin',
                'phone': '+91 9876543210',
                'saved_address': '100 Commerce Tower, MG Road',
                'city': 'Bengaluru',
                'postal_code': '560001',
                'is_staff': True,
                'is_superuser': True,
            },
        )
        if created:
            admin_user.set_password('Admin@123')
            admin_user.save()
        Cart.objects.get_or_create(user=admin_user)

        customer_user, created = User.objects.get_or_create(
            email='customer@shopnest.com',
            defaults={
                'username': 'customer',
                'full_name': 'Aarav Sharma',
                'phone': '+91 9123456780',
                'saved_address': '42 Green Park Residency, Indiranagar',
                'city': 'Bengaluru',
                'postal_code': '560038',
                'is_staff': False,
                'is_superuser': False,
            },
        )
        if created:
            customer_user.set_password('Customer@123')
            customer_user.save()
        Cart.objects.get_or_create(user=customer_user)

        # 2. Product Categories
        categories_data = [
            {
                'name': 'Electronics',
                'icon': 'Laptop',
                'description': 'Smartphones, headphones, smartwatches, and everyday tech essentials.',
                'image_url': 'https://images.unsplash.com/photo-1498049794561-7780e7231661?auto=format&fit=crop&w=800&q=80',
            },
            {
                'name': 'Fashion',
                'icon': 'Shirt',
                'description': 'Modern apparel, footwear, and seasonal wardrobe staples.',
                'image_url': 'https://images.unsplash.com/photo-1445205170230-053b83016050?auto=format&fit=crop&w=800&q=80',
            },
            {
                'name': 'Home Appliances',
                'icon': 'Home',
                'description': 'Smart kitchen appliances, air purifiers, and home comfort gear.',
                'image_url': 'https://images.unsplash.com/photo-1556911220-bff31c812dba?auto=format&fit=crop&w=800&q=80',
            },
            {
                'name': 'Beauty',
                'icon': 'Sparkles',
                'description': 'Skincare, grooming, and clean beauty essentials.',
                'image_url': 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=800&q=80',
            },
            {
                'name': 'Accessories',
                'icon': 'Watch',
                'description': 'Bags, sunglasses, wallets, and everyday carry accessories.',
                'image_url': 'https://images.unsplash.com/photo-1523170335258-f5ed11844a49?auto=format&fit=crop&w=800&q=80',
            },
            {
                'name': 'Grocery',
                'icon': 'ShoppingBasket',
                'description': 'Fresh pantry staples, specialty coffee, organic snacks, and beverages.',
                'image_url': 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=800&q=80',
            },
        ]

        cat_map = {}
        for cdata in categories_data:
            cat, _ = ProductCategory.objects.update_or_create(
                name=cdata['name'],
                defaults={
                    'icon': cdata['icon'],
                    'description': cdata['description'],
                    'image_url': cdata['image_url'],
                },
            )
            cat_map[cdata['name']] = cat

        # 3. Products (14 products)
        products_data = [
            {
                'name': 'AeroSound Pro Wireless Headphones',
                'category': 'Electronics',
                'description': 'Active noise-canceling over-ear Bluetooth 5.3 headphones with 40-hour battery life and studio-grade spatial audio.',
                'price': '4999.00',
                'stock': 25,
                'rating': '4.80',
                'is_featured': True,
                'image_url': 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80',
            },
            {
                'name': 'PulseFit AMOLED Smartwatch',
                'category': 'Electronics',
                'description': '1.43-inch AMOLED display smartwatch with continuous heart-rate, SpO2 tracking, GPS, and 10-day battery.',
                'price': '3499.00',
                'stock': 30,
                'rating': '4.65',
                'is_featured': True,
                'image_url': 'https://images.unsplash.com/photo-1546868871-7041f2a55e12?auto=format&fit=crop&w=800&q=80',
            },
            {
                'name': 'KeyCraft Mechanical Wireless Keyboard',
                'category': 'Electronics',
                'description': 'Compact 75% hot-swappable mechanical keyboard with tactile switches, aluminum frame, and multi-device pairing.',
                'price': '4299.00',
                'stock': 18,
                'rating': '4.75',
                'is_featured': False,
                'image_url': 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=800&q=80',
            },
            {
                'name': 'UrbanStride Classic Running Sneakers',
                'category': 'Fashion',
                'description': 'Breathable knit-mesh athletic sneakers with responsive dual-density cushioning for all-day comfort.',
                'price': '2799.00',
                'stock': 40,
                'rating': '4.70',
                'is_featured': True,
                'image_url': 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80',
            },
            {
                'name': 'NordicTailor Tailored Denim Jacket',
                'category': 'Fashion',
                'description': 'Structured 12oz organic cotton denim jacket with brushed metal buttons and relaxed modern fit.',
                'price': '2499.00',
                'stock': 22,
                'rating': '4.55',
                'is_featured': False,
                'image_url': 'https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=800&q=80',
            },
            {
                'name': 'BaristaBrew Espresso Coffee Maker',
                'category': 'Home Appliances',
                'description': '15-bar pressure compact espresso machine with stainless steel steam wand for cafe-quality lattes at home.',
                'price': '8999.00',
                'stock': 12,
                'rating': '4.85',
                'is_featured': True,
                'image_url': 'https://images.unsplash.com/photo-1517668808822-9ebb02f2a0e6?auto=format&fit=crop&w=800&q=80',
            },
            {
                'name': 'PureAir HEPA-13 Smart Air Purifier',
                'category': 'Home Appliances',
                'description': 'True HEPA-13 filtration capturing 99.97% of dust, allergens, and odors with whisper-quiet sleep mode.',
                'price': '6499.00',
                'stock': 15,
                'rating': '4.60',
                'is_featured': False,
                'image_url': 'https://images.unsplash.com/photo-1585771724684-38269d6639fd?auto=format&fit=crop&w=800&q=80',
            },
            {
                'name': 'CrispChef Digital Air Fryer 5L',
                'category': 'Home Appliances',
                'description': 'Rapid 360-degree hot-air circulation fryer with 8 preset cooking modes and non-stick dishwasher-safe basket.',
                'price': '4599.00',
                'stock': 20,
                'rating': '4.72',
                'is_featured': False,
                'image_url': 'https://images.unsplash.com/photo-1648737966636-2fc3a5fffc8a?auto=format&fit=crop&w=800&q=80',
            },
            {
                'name': 'Lumiere Vitamin C & Hyaluronic Serum',
                'category': 'Beauty',
                'description': 'Dermatologist-tested brightening facial serum formulated with 15% Vitamin C and botanical hyaluronic acid.',
                'price': '899.00',
                'stock': 50,
                'rating': '4.75',
                'is_featured': True,
                'image_url': 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=800&q=80',
            },
            {
                'name': 'Botanica Matte Velvet Lipstick Set',
                'category': 'Beauty',
                'description': 'Set of 3 long-wear hydrating matte lipsticks enriched with shea butter and jojoba oil.',
                'price': '1199.00',
                'stock': 35,
                'rating': '4.50',
                'is_featured': False,
                'image_url': 'https://images.unsplash.com/photo-1586495777744-4413f21062fa?auto=format&fit=crop&w=800&q=80',
            },
            {
                'name': 'Chronos Minimalist Leather Watch',
                'category': 'Accessories',
                'description': 'Sapphire crystal analog wristwatch with brushed stainless steel case and genuine Italian leather strap.',
                'price': '3299.00',
                'stock': 18,
                'rating': '4.82',
                'is_featured': True,
                'image_url': 'https://images.unsplash.com/photo-1524592094714-0f0654e20314?auto=format&fit=crop&w=800&q=80',
            },
            {
                'name': 'NomadPack Water-Resistant Backpack',
                'category': 'Accessories',
                'description': '22L commuter laptop backpack with padded 16-inch sleeve, hidden anti-theft pocket, and luggage strap.',
                'price': '1899.00',
                'stock': 28,
                'rating': '4.68',
                'is_featured': False,
                'image_url': 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=800&q=80',
            },
            {
                'name': 'Highland Estate Arabica Coffee Beans (500g)',
                'category': 'Grocery',
                'description': 'Single-origin medium-roast 100% Arabica whole coffee beans with notes of dark chocolate and toasted hazelnut.',
                'price': '649.00',
                'stock': 60,
                'rating': '4.90',
                'is_featured': True,
                'image_url': 'https://images.unsplash.com/photo-1559056199-641a0ac8b55e?auto=format&fit=crop&w=800&q=80',
            },
            {
                'name': 'GoldenHarvest Extra Virgin Olive Oil (1L)',
                'category': 'Grocery',
                'description': 'Cold-pressed first-harvest Mediterranean extra virgin olive oil ideal for salads, roasting, and dips.',
                'price': '949.00',
                'stock': 45,
                'rating': '4.78',
                'is_featured': False,
                'image_url': 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=800&q=80',
            },
        ]

        for pdata in products_data:
            Product.objects.update_or_create(
                name=pdata['name'],
                defaults={
                    'category': cat_map[pdata['category']],
                    'description': pdata['description'],
                    'price': pdata['price'],
                    'stock': pdata['stock'],
                    'rating': pdata['rating'],
                    'is_featured': pdata['is_featured'],
                    'is_active': True,
                    'image_url': pdata['image_url'],
                },
            )

        # 4. Food Categories
        food_cat_names = [
            'Starters',
            'Main Course',
            'Fast Food',
            'Pizza',
            'Burger',
            'Desserts',
            'Beverages',
        ]
        food_cat_map = {}
        for fc_name in food_cat_names:
            fc, _ = FoodCategory.objects.get_or_create(
                name=fc_name,
                defaults={'description': f'Freshly prepared {fc_name.lower()} items.'},
            )
            food_cat_map[fc_name] = fc

        # 5. Restaurants (6 restaurants) & Menu Items (5 per restaurant = 30 items)
        restaurants_data = [
            {
                'name': 'La Piazza Woodfired Kitchen',
                'cuisine_type': 'Italian & Pizza',
                'location': 'Indiranagar, Bengaluru',
                'description': 'Authentic Neapolitan woodfired pizzas, handmade pastas, and classic Italian tiramisu crafted with imported ingredients.',
                'rating': '4.80',
                'delivery_time': '25-35 mins',
                'is_popular': True,
                'image_url': 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=900&q=80',
                'menu': [
                    ('Garlic Herb Bruschetta', 'Starters', 'Toasted sourdough topped with vine tomatoes, fresh basil, and cold-pressed olive oil.', '220.00', True, 'https://images.unsplash.com/photo-1572695157366-5e585ab2b69f?auto=format&fit=crop&w=800&q=80'),
                    ('Margherita Classica Pizza', 'Pizza', 'San Marzano tomato sauce, fior di latte mozzarella, and fresh basil leaves.', '399.00', True, 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=800&q=80'),
                    ('Pepperoni & Smoked Provolone Pizza', 'Pizza', 'Crispy woodfired crust layered with spiced pepperoni and aged provolone.', '499.00', False, 'https://images.unsplash.com/photo-1628840042765-356cda07504e?auto=format&fit=crop&w=800&q=80'),
                    ('Truffle Mushroom Fettuccine', 'Main Course', 'Silky ribbon pasta tossed in roasted wild mushroom cream and parmesan.', '429.00', True, 'https://images.unsplash.com/photo-1645112411341-6c4fd023714a?auto=format&fit=crop&w=800&q=80'),
                    ('Classic Espresso Tiramisu', 'Desserts', 'Espresso-soaked savoiardi layered with whipped mascarpone and cocoa.', '249.00', True, 'https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?auto=format&fit=crop&w=800&q=80'),
                ],
            },
            {
                'name': 'Spice Route Bistro',
                'cuisine_type': 'North Indian',
                'location': 'Koramangala, Bengaluru',
                'description': 'Rich slow-cooked curries, smoky tandoori platters, and fragrant biryanis inspired by royal Indian kitchens.',
                'rating': '4.75',
                'delivery_time': '30-40 mins',
                'is_popular': True,
                'image_url': 'https://images.unsplash.com/photo-1552566626-52f8b828add9?auto=format&fit=crop&w=900&q=80',
                'menu': [
                    ('Paneer Tikka Angara', 'Starters', 'Char-grilled cottage cheese cubes marinated in yogurt, Kashmiri chili, and carom seeds.', '299.00', True, 'https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?auto=format&fit=crop&w=800&q=80'),
                    ('Old Delhi Butter Chicken', 'Main Course', 'Tender tandoori chicken simmered in velvety tomato-cashew makhani gravy.', '419.00', False, 'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?auto=format&fit=crop&w=800&q=80'),
                    ('Hyderabadi Dum Biryani', 'Main Course', 'Long-grain basmati rice layered with saffron, caramelized onions, and aromatic spices.', '379.00', True, 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=800&q=80'),
                    ('Warm Gulab Jamun (2 pcs)', 'Desserts', 'Golden milk-solid dumplings steeped in cardamom and rose-water syrup.', '149.00', True, 'https://images.unsplash.com/photo-1666190092159-3171cf0fbb12?auto=format&fit=crop&w=800&q=80'),
                    ('Mango Cardamom Lassi', 'Beverages', 'Chilled Alphonso mango yogurt smoothie finished with crushed pistachios.', '139.00', True, 'https://images.unsplash.com/photo-1527661591475-527312dd65f5?auto=format&fit=crop&w=800&q=80'),
                ],
            },
            {
                'name': 'SmashCraft Burger House',
                'cuisine_type': 'American & Burgers',
                'location': 'Church Street, Bengaluru',
                'description': 'Double-seared smash burgers, crispy loaded fries, and hand-spun milkshakes made fresh to order.',
                'rating': '4.65',
                'delivery_time': '20-30 mins',
                'is_popular': True,
                'image_url': 'https://images.unsplash.com/photo-1466978913421-dad2ebd01d17?auto=format&fit=crop&w=900&q=80',
                'menu': [
                    ('Double Cheddar Smash Burger', 'Burger', 'Two crispy-edged patties, melted aged cheddar, pickles, and house burger sauce on brioche.', '329.00', False, 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800&q=80'),
                    ('Crispy Peri-Peri Paneer Burger', 'Burger', 'Golden herb-crusted paneer fillet with spicy peri-peri mayo and crunchy slaw.', '279.00', True, 'https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=800&q=80'),
                    ('Truffle Parmesan Fries', 'Fast Food', 'Shoestring fries tossed in truffle oil, parmesan, and sea salt.', '189.00', True, 'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=800&q=80'),
                    ('Nashville Crispy Chicken Tenders', 'Starters', 'Buttermilk-brined chicken tenders dusted with smoky cayenne spice.', '259.00', False, 'https://images.unsplash.com/photo-1562967914-608f82629710?auto=format&fit=crop&w=800&q=80'),
                    ('Belgian Chocolate Thickshake', 'Beverages', 'Rich dark chocolate ice cream blended with whole milk and cocoa nibs.', '199.00', True, 'https://images.unsplash.com/photo-1572490122747-3968b75cc699?auto=format&fit=crop&w=800&q=80'),
                ],
            },
            {
                'name': 'Sakura Bowl & Wok',
                'cuisine_type': 'Asian & Pan-Asian',
                'location': 'Jayanagar, Bengaluru',
                'description': 'Vibrant ramen bowls, crispy dim sum, and wok-tossed noodles with bold umami flavors.',
                'rating': '4.70',
                'delivery_time': '25-35 mins',
                'is_popular': True,
                'image_url': 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=900&q=80',
                'menu': [
                    ('Crispy Vegetable Spring Rolls', 'Starters', 'Golden rice-paper rolls stuffed with glass noodles, shiitake, and sweet chili dip.', '219.00', True, 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=800&q=80'),
                    ('Spicy Miso Ramen Bowl', 'Main Course', 'Slow-simmered miso broth, springy wheat noodles, charred corn, and soft-boiled egg.', '389.00', False, 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=800&q=80'),
                    ('Wok-Tossed Chili Garlic Noodles', 'Main Course', 'High-flame hakka noodles with bell peppers, scallions, and roasted garlic.', '289.00', True, 'https://images.unsplash.com/photo-1585032226651-759b368d7246?auto=format&fit=crop&w=800&q=80'),
                    ('Crispy Sesame Honey Chicken', 'Fast Food', 'Crunchy bite-sized chicken glazed in toasted sesame and soy-honey reduction.', '319.00', False, 'https://images.unsplash.com/photo-1525755662778-989d0524087e?auto=format&fit=crop&w=800&q=80'),
                    ('Yuzu Sparkling Iced Tea', 'Beverages', 'Refreshing Japanese citrus green tea served over crystal ice.', '149.00', True, 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=800&q=80'),
                ],
            },
            {
                'name': 'GreenLeaf Mediterranean Grill',
                'cuisine_type': 'Mediterranean & Healthy',
                'location': 'HSR Layout, Bengaluru',
                'description': 'Wholesome grain bowls, wood-grilled kebabs, creamy hummus platters, and fresh cold-pressed juices.',
                'rating': '4.55',
                'delivery_time': '25-30 mins',
                'is_popular': False,
                'image_url': 'https://images.unsplash.com/photo-1537047902294-62a40c20a6ae?auto=format&fit=crop&w=900&q=80',
                'menu': [
                    ('Classic Hummus & Warm Pita', 'Starters', 'Silky chickpea tahini dip drizzled with sumac oil and served with pita.', '229.00', True, 'https://images.unsplash.com/photo-1577906096429-f73c2c312435?auto=format&fit=crop&w=800&q=80'),
                    ('Mediterranean Falafel Wrap', 'Fast Food', 'Crispy herb falafel, pickled turnips, lettuce, and garlic toum in flatbread.', '259.00', True, 'https://images.unsplash.com/photo-1529006557810-274b9b2fc783?auto=format&fit=crop&w=800&q=80'),
                    ('Grilled Herb Chicken Mezze Bowl', 'Main Course', 'Quinoa, roasted peppers, feta, olives, and oregano-grilled chicken.', '369.00', False, 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80'),
                    ('Pistachio Baklava Bites', 'Desserts', 'Crisp phyllo pastry layered with roasted pistachios and wildflower honey.', '199.00', True, 'https://images.unsplash.com/photo-1519676867240-f03562e64548?auto=format&fit=crop&w=800&q=80'),
                    ('Mint Cucumber Cooler', 'Beverages', 'Freshly muddled garden mint, cucumber, and lime fizz.', '129.00', True, 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=800&q=80'),
                ],
            },
            {
                'name': 'Velvet Crumb Patisserie & Cafe',
                'cuisine_type': 'Bakery, Desserts & Cafe',
                'location': 'Sadashivanagar, Bengaluru',
                'description': 'Artisanal sourdough sandwiches, French pastries, decadent cheesecakes, and specialty pour-over coffee.',
                'rating': '4.85',
                'delivery_time': '20-30 mins',
                'is_popular': True,
                'image_url': 'https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=900&q=80',
                'menu': [
                    ('Pesto Mozzarella Croissant Melt', 'Fast Food', 'Flaky butter croissant toasted with basil pesto, tomato, and mozzarella.', '249.00', True, 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=800&q=80'),
                    ('Four-Cheese Flatbread Pizza', 'Pizza', 'Thin artisanal crust topped with mozzarella, gouda, cheddar, and parmesan.', '359.00', True, 'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=800&q=80'),
                    ('Blueberry Basque Cheesecake', 'Desserts', 'Caramelized crust cheesecake with creamy center and wild blueberry compote.', '279.00', True, 'https://images.unsplash.com/photo-1533134242443-d4fd215305ad?auto=format&fit=crop&w=800&q=80'),
                    ('Dark Chocolate Molten Lava Cake', 'Desserts', 'Warm Belgian chocolate sponge with a rich flowing ganache center.', '239.00', True, 'https://images.unsplash.com/photo-1624353365286-3f8d62daad51?auto=format&fit=crop&w=800&q=80'),
                    ('Iced Caramel Macchiato', 'Beverages', 'Double espresso poured over chilled milk and house-made salted caramel.', '189.00', True, 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=800&q=80'),
                ],
            },
        ]

        for rdata in restaurants_data:
            restaurant, _ = Restaurant.objects.update_or_create(
                name=rdata['name'],
                defaults={
                    'cuisine_type': rdata['cuisine_type'],
                    'location': rdata['location'],
                    'description': rdata['description'],
                    'rating': rdata['rating'],
                    'delivery_time': rdata['delivery_time'],
                    'is_popular': rdata['is_popular'],
                    'is_active': True,
                    'image_url': rdata['image_url'],
                },
            )
            for fname, fcat, fdesc, fprice, fis_veg, fimg in rdata['menu']:
                FoodItem.objects.update_or_create(
                    restaurant=restaurant,
                    name=fname,
                    defaults={
                        'category': food_cat_map[fcat],
                        'description': fdesc,
                        'price': fprice,
                        'is_available': True,
                        'is_veg': fis_veg,
                        'image_url': fimg,
                    },
                )

        self.stdout.write(self.style.SUCCESS(
            f'Seeded: {User.objects.count()} users, '
            f'{ProductCategory.objects.count()} product categories, '
            f'{Product.objects.count()} products, '
            f'{Restaurant.objects.count()} restaurants, '
            f'{FoodCategory.objects.count()} food categories, '
            f'{FoodItem.objects.count()} food items.'
        ))
