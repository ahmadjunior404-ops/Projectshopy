from decimal import Decimal

from django.core.management.base import BaseCommand

from api.models import Category, Product

CATEGORIES = [
    {
        'name': 'Smartphones & Tablets',
        'slug': 'smartphones-tablets',
        'description': 'Flagship 5G phones, iPads, and productivity tablets.',
        'image_url': 'https://res.cloudinary.com/zxca8z7r/image/upload/v1797461659/torilo_store/products/iphone-15-pro.jpg',
    },
    {
        'name': 'Laptops & Workstations',
        'slug': 'laptops-workstations',
        'description': 'Ultrabooks, creator machines, and developer laptops.',
        'image_url': 'https://res.cloudinary.com/zxca8z7r/image/upload/v1797461660/torilo_store/products/macbook-air-m3.jpg',
    },
    {
        'name': 'Audio & Headphones',
        'slug': 'audio-headphones',
        'description': 'Active noise-cancelling headphones, studio monitors, and earbuds.',
        'image_url': 'https://res.cloudinary.com/zxca8z7r/image/upload/v1797461660/torilo_store/products/sony-wh-1000xm5.jpg',
    },
    {
        'name': 'Wearables & Power',
        'slug': 'wearables-power',
        'description': 'Smartwatches, GaN fast chargers, and high-capacity power banks.',
        'image_url': 'https://res.cloudinary.com/zxca8z7r/image/upload/v1797461656/torilo_store/products/apple-watch-series-10.jpg',
    },
]

PRODUCTS = [
    {
        'category_slug': 'smartphones-tablets',
        'name': 'iPhone 15 Pro 256GB',
        'slug': 'iphone-15-pro-256gb',
        'brand': 'Apple',
        'sku': 'APL-IP15P-256',
        'description': 'Aerospace-grade titanium design, A17 Pro chip, 48MP Pro camera system, and USB-C fast data transfer.',
        'price': Decimal('1680000.00'),
        'stock': 14,
        'image_url': 'https://res.cloudinary.com/zxca8z7r/image/upload/v1797461659/torilo_store/products/iphone-15-pro.jpg',
        'specs': {'Display': '6.1" Super Retina XDR 120Hz', 'Storage': '256GB', 'Chip': 'A17 Pro', 'Connectivity': '5G / USB-C'},
        'is_featured': True,
    },
    {
        'category_slug': 'smartphones-tablets',
        'name': 'Samsung Galaxy S24 Ultra 512GB',
        'slug': 'samsung-galaxy-s24-ultra-512gb',
        'brand': 'Samsung',
        'sku': 'SAM-S24U-512',
        'description': '6.8-inch QHD+ AMOLED display with integrated S Pen, 200MP quad camera, and 5000mAh all-day battery.',
        'price': Decimal('1540000.00'),
        'stock': 11,
        'image_url': 'https://res.cloudinary.com/zxca8z7r/image/upload/v1797461658/torilo_store/products/galaxy-s24-ultra.jpg',
        'specs': {'Display': '6.8" Dynamic AMOLED 2X', 'Storage': '512GB', 'RAM': '12GB', 'Battery': '5000mAh'},
        'is_featured': True,
    },
    {
        'category_slug': 'smartphones-tablets',
        'name': 'iPad Air M2 11-inch 128GB',
        'slug': 'ipad-air-m2-11-128gb',
        'brand': 'Apple',
        'sku': 'APL-IPA-M2-128',
        'description': 'Lightweight aluminum tablet powered by Apple M2 silicon with Liquid Retina display and Apple Pencil Pro support.',
        'price': Decimal('920000.00'),
        'stock': 9,
        'image_url': 'https://res.cloudinary.com/zxca8z7r/image/upload/v1797461658/torilo_store/products/ipad-air-m2.jpg',
        'specs': {'Display': '11" Liquid Retina', 'Chip': 'Apple M2', 'Storage': '128GB', 'Wi-Fi': 'Wi-Fi 6E'},
        'is_featured': False,
    },
    {
        'category_slug': 'laptops-workstations',
        'name': 'MacBook Air 13" M3 16GB / 512GB',
        'slug': 'macbook-air-13-m3-16gb-512gb',
        'brand': 'Apple',
        'sku': 'APL-MBA-M3-512',
        'description': 'Silent fanless ultrabook with Apple M3 chip, 18-hour battery life, MagSafe 3 charging, and Liquid Retina display.',
        'price': Decimal('1950000.00'),
        'stock': 7,
        'image_url': 'https://res.cloudinary.com/zxca8z7r/image/upload/v1797461660/torilo_store/products/macbook-air-m3.jpg',
        'specs': {'Processor': 'Apple M3 8-Core', 'Memory': '16GB Unified', 'Storage': '512GB SSD', 'Battery': 'Up to 18 hrs'},
        'is_featured': True,
    },
    {
        'category_slug': 'laptops-workstations',
        'name': 'Dell XPS 13 OLED Core Ultra 7',
        'slug': 'dell-xps-13-oled-ultra-7',
        'brand': 'Dell',
        'sku': 'DEL-XPS13-U7',
        'description': 'CNC-machined aluminum Windows ultrabook featuring a 3K OLED touch display, 16GB LPDDR5x RAM, and 1TB NVMe SSD.',
        'price': Decimal('1720000.00'),
        'stock': 5,
        'image_url': 'https://res.cloudinary.com/zxca8z7r/image/upload/v1797461657/torilo_store/products/dell-xps-13.jpg',
        'specs': {'Processor': 'Intel Core Ultra 7', 'Memory': '16GB RAM', 'Storage': '1TB NVMe SSD', 'Display': '13.4" 3K OLED'},
        'is_featured': False,
    },
    {
        'category_slug': 'audio-headphones',
        'name': 'Sony WH-1000XM5 Wireless ANC',
        'slug': 'sony-wh-1000xm5-anc',
        'brand': 'Sony',
        'sku': 'SNY-XM5-BLK',
        'description': 'Industry-leading active noise cancellation, 8 microphones for crystal-clear calls, and 30 hours of battery life.',
        'price': Decimal('465000.00'),
        'stock': 18,
        'image_url': 'https://res.cloudinary.com/zxca8z7r/image/upload/v1797461660/torilo_store/products/sony-wh-1000xm5.jpg',
        'specs': {'Battery': '30 Hours (ANC On)', 'Drivers': '30mm Carbon Fiber', 'Bluetooth': '5.2 Multipoint', 'Charging': 'USB-C Fast Charge'},
        'is_featured': True,
    },
    {
        'category_slug': 'audio-headphones',
        'name': 'Apple AirPods Pro (2nd Gen USB-C)',
        'slug': 'airpods-pro-2nd-gen-usbc',
        'brand': 'Apple',
        'sku': 'APL-APP2-USBC',
        'description': 'H2-powered active noise cancellation, Adaptive Audio, Personalized Spatial Audio, and MagSafe USB-C charging case.',
        'price': Decimal('355000.00'),
        'stock': 22,
        'image_url': 'https://res.cloudinary.com/zxca8z7r/image/upload/v1797461655/torilo_store/products/airpods-pro-2.jpg',
        'specs': {'Chip': 'Apple H2', 'Water Resistance': 'IP54', 'Listening Time': 'Up to 30 hrs w/ case', 'Port': 'USB-C'},
        'is_featured': False,
    },
    {
        'category_slug': 'wearables-power',
        'name': 'Apple Watch Series 10 GPS 46mm',
        'slug': 'apple-watch-series-10-46mm',
        'brand': 'Apple',
        'sku': 'APL-AWS10-46',
        'description': 'Thinnest Apple Watch ever with wide-angle OLED display, sleep apnea notifications, and fast 30-minute charging.',
        'price': Decimal('640000.00'),
        'stock': 10,
        'image_url': 'https://res.cloudinary.com/zxca8z7r/image/upload/v1797461656/torilo_store/products/apple-watch-series-10.jpg',
        'specs': {'Case Size': '46mm Aluminum', 'Water Resistance': '50m', 'Sensors': 'ECG, Blood Oxygen, Temp', 'Battery': 'Up to 18 hrs'},
        'is_featured': True,
    },
    {
        'category_slug': 'wearables-power',
        'name': 'Anker Prime 27,650mAh 250W Power Bank',
        'slug': 'anker-prime-27650mah-250w',
        'brand': 'Anker',
        'sku': 'ANK-PRM-250W',
        'description': 'High-output multi-device power bank capable of fast-charging laptops, tablets, and phones simultaneously with smart app telemetry.',
        'price': Decimal('215000.00'),
        'stock': 25,
        'image_url': 'https://res.cloudinary.com/zxca8z7r/image/upload/v1797461656/torilo_store/products/anker-prime-powerbank.jpg',
        'specs': {'Capacity': '27,650mAh (99.54Wh)', 'Total Output': '250W Max', 'Ports': '2x USB-C + 1x USB-A', 'Airline Safe': 'Yes'},
        'is_featured': False,
    },
]


class Command(BaseCommand):
    help = 'Seeds electronics categories and products priced in Nigerian Naira (NGN).'

    def handle(self, *args, **options):
        category_map = {}
        for item in CATEGORIES:
            cat, _ = Category.objects.update_or_create(
                slug=item['slug'],
                defaults={
                    'name': item['name'],
                    'description': item['description'],
                    'image_url': item['image_url'],
                },
            )
            category_map[cat.slug] = cat

        created_count = 0
        updated_count = 0
        for item in PRODUCTS:
            category = category_map[item['category_slug']]
            _, created = Product.objects.update_or_create(
                slug=item['slug'],
                defaults={
                    'category': category,
                    'name': item['name'],
                    'brand': item['brand'],
                    'sku': item['sku'],
                    'description': item['description'],
                    'price': item['price'],
                    'stock': item['stock'],
                    'image_url': item['image_url'],
                    'specs': item['specs'],
                    'is_featured': item['is_featured'],
                    'is_active': True,
                },
            )
            if created:
                created_count += 1
            else:
                updated_count += 1

        self.stdout.write(
            self.style.SUCCESS(
                f'Seeded {len(category_map)} categories and {created_count} new / {updated_count} updated products.'
            )
        )
