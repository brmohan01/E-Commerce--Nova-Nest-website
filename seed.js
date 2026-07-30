import mongoose from "mongoose";
import dotenv from "dotenv";
import colors from "colors";
import Category from "./models/categoryModel.js";
import Product from "./models/productModel.js";

dotenv.config();

const slugify = (text) =>
  text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/[\s\W-]+/g, "-");

const categoriesData = [
  { name: "Men's Fashion", slug: "mens-fashion" },
  { name: "Women's Fashion", slug: "womens-fashion" },
  { name: "Kids' Fashion", slug: "kids-fashion" },
  { name: "Shoes & Footwear", slug: "shoes" },
  { name: "Slippers & Slides", slug: "slippers-slides" },
  { name: "Electronics & Gadgets", slug: "electronics" },
  { name: "Home & Kitchen", slug: "home-kitchen" },
  { name: "Beauty & Personal Care", slug: "beauty-care" },
  { name: "Sports & Fitness", slug: "sports-fitness" },
  { name: "Watches & Jewelry", slug: "watches-jewelry" },
  { name: "Books & Stationery", slug: "books-stationery" },
  { name: "Accessories", slug: "accessories" },
];

const productsData = [
  // --- Men's Fashion ---
  {
    categorySlug: "mens-fashion",
    name: "Classic Denim Jacket for Men",
    description: "Premium quality blue denim jacket with durable stitching and modern fit for casual wear.",
    price: 2499,
    quantity: 45,
    rating: 4.8,
    brand: "UrbanDenim",
    image: "https://images.unsplash.com/photo-1576995853123-5a10305d93c0?auto=format&fit=crop&w=800&q=80",
    featured: true,
  },
  {
    categorySlug: "mens-fashion",
    name: "Men's Slim Fit Cotton Chino Pants",
    description: "Versatile and comfortable stretch cotton chinos suitable for work and weekend outings.",
    price: 1299,
    quantity: 60,
    rating: 4.6,
    brand: "StyleCraft",
    image: "https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?auto=format&fit=crop&w=800&q=80",
    featured: false,
  },
  {
    categorySlug: "mens-fashion",
    name: "Men's Premium Cotton Polo T-Shirt",
    description: "Breathable 100% pique cotton polo t-shirt with ribbed collar and comfortable fit.",
    price: 599,
    quantity: 85,
    rating: 4.7,
    brand: "Gentleman Co.",
    image: "https://images.unsplash.com/photo-1625910513413-7422ed1eb221?auto=format&fit=crop&w=800&q=80",
    featured: true,
  },
  {
    categorySlug: "mens-fashion",
    name: "Men's Genuine Leather Biker Jacket",
    description: "Genuine black leather motorcycle jacket with zip accents and quilted shoulders.",
    price: 3999,
    quantity: 20,
    rating: 4.9,
    brand: "RiderStyle",
    image: "https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=800&q=80",
    featured: true,
  },
  {
    categorySlug: "mens-fashion",
    name: "Men's Formal Cotton Button-Down Shirt",
    description: "Crisp formal shirt designed for business meetings and professional office wear.",
    price: 999,
    quantity: 70,
    rating: 4.6,
    brand: "Gentleman Co.",
    image: "https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=800&q=80",
    featured: false,
  },
  {
    categorySlug: "mens-fashion",
    name: "Men's Traditional Ethnic Kurta Pyjama Set",
    description: "Elegant silk blend ethnic kurta with pyjama for festive occasions and celebrations.",
    price: 1499,
    quantity: 35,
    rating: 4.8,
    brand: "HeritageIndia",
    image: "https://images.unsplash.com/photo-1583391733956-6c78276477e2?auto=format&fit=crop&w=800&q=80",
    featured: true,
  },
  {
    categorySlug: "mens-fashion",
    name: "Men's Hooded Streetwear Sweatshirt",
    description: "Cozy cotton fleece pullover hoodie with elastic cuffs and front pouch pocket.",
    price: 1199,
    quantity: 50,
    rating: 4.7,
    brand: "UrbanDenim",
    image: "https://images.unsplash.com/photo-1556905055-8f358a7a47b2?auto=format&fit=crop&w=800&q=80",
    featured: false,
  },

  // --- Women's Fashion ---
  {
    categorySlug: "womens-fashion",
    name: "Women's Floral Summer Sundress",
    description: "Lightweight and flowy floral dress with adjustable shoulder straps, perfect for warm days.",
    price: 1299,
    quantity: 50,
    rating: 4.8,
    brand: "BloomFashion",
    image: "https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?auto=format&fit=crop&w=800&q=80",
    featured: true,
  },
  {
    categorySlug: "womens-fashion",
    name: "Women's Elegant Evening Blazer",
    description: "Tailored double-breasted blazer ideal for office elegance or evening occasions.",
    price: 2199,
    quantity: 35,
    rating: 4.7,
    brand: "VogueStyle",
    image: "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=800&q=80",
    featured: true,
  },
  {
    categorySlug: "womens-fashion",
    name: "Women's High-Waist Skinny Jeans",
    description: "Stretch denim jeans with body-shaping fit and classic 5-pocket styling.",
    price: 1499,
    quantity: 70,
    rating: 4.6,
    brand: "UrbanDenim",
    image: "https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&w=800&q=80",
    featured: false,
  },
  {
    categorySlug: "womens-fashion",
    name: "Designer Embroidered Anarkali Kurti Set",
    description: "Gorgeous embroidered flared Anarkali suit with dupatta for weddings and festivals.",
    price: 2499,
    quantity: 40,
    rating: 4.9,
    brand: "EthnicVogue",
    image: "https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=800&q=80",
    featured: true,
  },
  {
    categorySlug: "womens-fashion",
    name: "Cozy Oversized Knit Sweater",
    description: "Ultra-soft knit sweater designed for maximum comfort during autumn and winter.",
    price: 1199,
    quantity: 40,
    rating: 4.9,
    brand: "CozyKnits",
    image: "https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?auto=format&fit=crop&w=800&q=80",
    featured: false,
  },
  {
    categorySlug: "womens-fashion",
    name: "Women's Soft Silk Saree with Unstitched Blouse",
    description: "Traditional Zari woven art silk saree with gorgeous border print for festive wear.",
    price: 2999,
    quantity: 30,
    rating: 4.9,
    brand: "EthnicVogue",
    image: "https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=800&q=80",
    featured: true,
  },

  // --- Kids' Fashion ---
  {
    categorySlug: "kids-fashion",
    name: "Kids' Colorful Cotton Hoodie",
    description: "Soft fleece-lined hoodie for boys and girls with front pouch pocket.",
    price: 699,
    quantity: 65,
    rating: 4.8,
    brand: "LittleStars",
    image: "https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?auto=format&fit=crop&w=800&q=80",
    featured: true,
  },
  {
    categorySlug: "kids-fashion",
    name: "Kids' Denim Dungaree Overalls",
    description: "Cute adjustable denim overalls with metal buckle fasteners and durable pockets.",
    price: 899,
    quantity: 40,
    rating: 4.7,
    brand: "JuniorTrend",
    image: "https://images.unsplash.com/photo-1537633552985-df8429e8048b?auto=format&fit=crop&w=800&q=80",
    featured: false,
  },
  {
    categorySlug: "kids-fashion",
    name: "Kids' 3-Piece Graphic Tee Set",
    description: "Pack of 3 breathable cotton graphic t-shirts with fun designs for everyday play.",
    price: 599,
    quantity: 90,
    rating: 4.9,
    brand: "PlayWear",
    image: "https://images.unsplash.com/photo-1622290291468-a28f7a7dc6a8?auto=format&fit=crop&w=800&q=80",
    featured: true,
  },
  {
    categorySlug: "kids-fashion",
    name: "Girls' Floral Party Frock Dress",
    description: "Beautiful cotton-lined party dress with ribbon bow for birthdays and special occasions.",
    price: 999,
    quantity: 50,
    rating: 4.8,
    brand: "LittleStars",
    image: "https://images.unsplash.com/photo-1518831959646-742c3a14ebf7?auto=format&fit=crop&w=800&q=80",
    featured: false,
  },

  // --- Shoes & Footwear ---
  {
    categorySlug: "shoes",
    name: "Men's Performance Running Sneakers",
    description: "Lightweight cushioned mesh running shoes designed for ultimate speed and shock absorption.",
    price: 2299,
    quantity: 50,
    rating: 4.9,
    brand: "RunPro",
    image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80",
    featured: true,
  },
  {
    categorySlug: "shoes",
    name: "Classic Leather Formal Oxfords for Men",
    description: "Handcrafted polished genuine leather dress shoes for business and formal events.",
    price: 2799,
    quantity: 30,
    rating: 4.8,
    brand: "Gentleman Co.",
    image: "https://images.unsplash.com/photo-1614252235316-8c857d38b5f4?auto=format&fit=crop&w=800&q=80",
    featured: true,
  },
  {
    categorySlug: "shoes",
    name: "Women's White Casual Canvas Sneakers",
    description: "Timeless low-top canvas sneakers providing all-day comfort and casual style.",
    price: 1199,
    quantity: 85,
    rating: 4.7,
    brand: "StreetWalk",
    image: "https://images.unsplash.com/photo-1560769629-975ec94e6a86?auto=format&fit=crop&w=800&q=80",
    featured: true,
  },
  {
    categorySlug: "shoes",
    name: "Women's Handcrafted Traditional Ethnic Juttis",
    description: "Premium Punjabi Mojari Juttis with soft inner padding for ethnic wear.",
    price: 899,
    quantity: 45,
    rating: 4.8,
    brand: "HeritageIndia",
    image: "https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?auto=format&fit=crop&w=800&q=80",
    featured: false,
  },
  {
    categorySlug: "shoes",
    name: "Kids' Athletic Light-Up Sneakers",
    description: "Durable velcro strap sneakers with colorful LED soles that light up with every step.",
    price: 999,
    quantity: 55,
    rating: 4.8,
    brand: "LittleStars",
    image: "https://images.unsplash.com/photo-1514989940723-e8e51635b782?auto=format&fit=crop&w=800&q=80",
    featured: false,
  },
  {
    categorySlug: "shoes",
    name: "Trail Hiking Waterproof Outdoor Boots",
    description: "Rugged high-traction ankle boots engineered for tough outdoor trails and trekking.",
    price: 3499,
    quantity: 25,
    rating: 4.9,
    brand: "RunPro",
    image: "https://images.unsplash.com/photo-1520639888713-7851133b1ed0?auto=format&fit=crop&w=800&q=80",
    featured: true,
  },

  // --- Slippers & Slides ---
  {
    categorySlug: "slippers-slides",
    name: "Unisex Comfort Ergonomic Slide Sandals",
    description: "Non-slip waterproof EVA cushion slides designed for indoor pool and outdoor relaxation.",
    price: 399,
    quantity: 120,
    rating: 4.8,
    brand: "CloudWalk",
    image: "https://images.unsplash.com/photo-1603808033192-082d6919d3e1?auto=format&fit=crop&w=800&q=80",
    featured: true,
  },
  {
    categorySlug: "slippers-slides",
    name: "Memory Foam Cozy Plush House Slippers",
    description: "Warm fleece-lined indoor slippers with high-density memory foam footbed.",
    price: 499,
    quantity: 75,
    rating: 4.9,
    brand: "HomeCozy",
    image: "https://images.unsplash.com/photo-1560343090-f0409e92791a?auto=format&fit=crop&w=800&q=80",
    featured: true,
  },
  {
    categorySlug: "slippers-slides",
    name: "Men's Leather Moccasin Slippers",
    description: "Classic suede leather moccasin house shoes with indoor/outdoor rubber sole.",
    price: 999,
    quantity: 40,
    rating: 4.7,
    brand: "Gentleman Co.",
    image: "https://images.unsplash.com/photo-1584735935682-2f2b69dff9d2?auto=format&fit=crop&w=800&q=80",
    featured: false,
  },
  {
    categorySlug: "slippers-slides",
    name: "Waterproof Casual Beach Flip-Flops",
    description: "Durable rubber strap flip-flops for casual beach and everyday home use.",
    price: 199,
    quantity: 150,
    rating: 4.6,
    brand: "CloudWalk",
    image: "https://images.unsplash.com/photo-1543163521-1bf539c55dd2?auto=format&fit=crop&w=800&q=80",
    featured: false,
  },

  // --- Electronics & Gadgets ---
  {
    categorySlug: "electronics",
    name: "Ultra Wireless Active Noise-Canceling Headphones",
    description: "Studio quality Bluetooth headphones with ANC, 40-hour battery life, and deep bass boost.",
    price: 2499,
    quantity: 35,
    rating: 4.8,
    brand: "AudioPro",
    image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=80",
    featured: true,
  },
  {
    categorySlug: "electronics",
    name: "Smart Watch Series Ultra HD Display",
    description: "SpO2 monitor, heart rate tracker, Bluetooth calling, and 100+ fitness workout modes.",
    price: 2999,
    quantity: 45,
    rating: 4.9,
    brand: "TechGear",
    image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&auto=format&fit=crop&q=80",
    featured: true,
  },
  {
    categorySlug: "electronics",
    name: "Pro Wireless Gaming Earbuds with Low Latency",
    description: "ENC dual mic for crystal-clear calls, touch controls, and 30-hour total playback.",
    price: 1299,
    quantity: 60,
    rating: 4.7,
    brand: "HyperDrive",
    image: "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=800&auto=format&fit=crop&q=80",
    featured: true,
  },
  {
    categorySlug: "electronics",
    name: "20000mAh Fast Charging Power Bank",
    description: "22.5W Fast Charging dual USB ports power bank for smartphones, tablets, and devices.",
    price: 1499,
    quantity: 80,
    rating: 4.8,
    brand: "TechGear",
    image: "https://images.unsplash.com/photo-1583863788434-e58a36330cf0?w=800&auto=format&fit=crop&q=80",
    featured: false,
  },
  {
    categorySlug: "electronics",
    name: "Portable Waterproof Bluetooth Speaker 20W",
    description: "360-degree surround sound outdoor speaker with RGB dynamic lights and 12-hour battery life.",
    price: 1899,
    quantity: 40,
    rating: 4.8,
    brand: "AudioPro",
    image: "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=800&auto=format&fit=crop&q=80",
    featured: true,
  },
  {
    categorySlug: "electronics",
    name: "High-Speed Mechanical RGB Gaming Keyboard",
    description: "Tactile blue switches, customized RGB backlit modes, and anti-ghosting full key rollover.",
    price: 2199,
    quantity: 30,
    rating: 4.9,
    brand: "HyperDrive",
    image: "https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=800&auto=format&fit=crop&q=80",
    featured: false,
  },

  // --- Home & Kitchen ---
  {
    categorySlug: "home-kitchen",
    name: "Multi-Function Digital Electric Air Fryer 4.5L",
    description: "Rapid air circulation oil-free air fryer with 8 preset touch modes for healthy cooking.",
    price: 4499,
    quantity: 25,
    rating: 4.8,
    brand: "HomeChef",
    image: "https://images.unsplash.com/photo-1585515320310-259814833e62?w=800&auto=format&fit=crop&q=80",
    featured: true,
  },
  {
    categorySlug: "home-kitchen",
    name: "Stainless Steel Vacuum Insulated Water Flask 1000ml",
    description: "Double wall vacuum insulation keeps beverages hot for 12 hours and cold for 24 hours.",
    price: 699,
    quantity: 90,
    rating: 4.7,
    brand: "HydroSteel",
    image: "https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=800&auto=format&fit=crop&q=80",
    featured: true,
  },
  {
    categorySlug: "home-kitchen",
    name: "Non-Stick Granite Cookware Set 3-Piece",
    description: "Scratch-resistant PFOA-free frying pan, kadai, and saucepan set with induction bottom.",
    price: 1999,
    quantity: 35,
    rating: 4.6,
    brand: "HomeChef",
    image: "https://images.unsplash.com/photo-1584992236310-6edddc08acff?w=800&auto=format&fit=crop&q=80",
    featured: false,
  },
  {
    categorySlug: "home-kitchen",
    name: "Automatic Espresso & Cappuccino Coffee Maker Machine",
    description: "15 Bar high pressure pump coffee maker with milk frother wand for rich espresso at home.",
    price: 6999,
    quantity: 15,
    rating: 4.9,
    brand: "BrewMaster",
    image: "https://images.unsplash.com/photo-1517668808822-9ebb02f2a0e6?w=800&auto=format&fit=crop&q=80",
    featured: true,
  },
  {
    categorySlug: "home-kitchen",
    name: "Soft Microfiber 300 TC Double Bed Sheet with Pillow Covers",
    description: "Breathable, fade-resistant king size bedsheet with vibrant floral print pattern.",
    price: 899,
    quantity: 65,
    rating: 4.7,
    brand: "HomeCozy",
    image: "https://images.unsplash.com/photo-1616627547584-bf28cee262db?w=800&auto=format&fit=crop&q=80",
    featured: false,
  },

  // --- Beauty & Personal Care ---
  {
    categorySlug: "beauty-care",
    name: "Hydrating Hyaluronic Acid & Vitamin C Face Serum 30ml",
    description: "Intense hydrating formula for glowing, plump skin and anti-aging protection.",
    price: 499,
    quantity: 100,
    rating: 4.9,
    brand: "GlowNatural",
    image: "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=800&auto=format&fit=crop&q=80",
    featured: true,
  },
  {
    categorySlug: "beauty-care",
    name: "Organic Pure Argan Oil Hair Repair Mask",
    description: "Nourishing deep conditioning hair mask for frizzy, damaged, and color-treated hair.",
    price: 649,
    quantity: 50,
    rating: 4.8,
    brand: "GlowNatural",
    image: "https://images.unsplash.com/photo-1526947425960-945c6e72858f?w=800&auto=format&fit=crop&q=80",
    featured: false,
  },
  {
    categorySlug: "beauty-care",
    name: "Professional Ionic Salon Hair Dryer 2000W",
    description: "Quick dry silent motor hairdryer with hot & cold air settings and diffuser attachment.",
    price: 1299,
    quantity: 40,
    rating: 4.7,
    brand: "StyleCraft",
    image: "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=800&auto=format&fit=crop&q=80",
    featured: true,
  },
  {
    categorySlug: "beauty-care",
    name: "Matte Finish Waterproof Lipstick Set (Pack of 4)",
    description: "Long-lasting non-drying smudge-proof matte liquid lipsticks in vibrant everyday shades.",
    price: 799,
    quantity: 70,
    rating: 4.8,
    brand: "VogueStyle",
    image: "https://images.unsplash.com/photo-1586495777744-4413f21062fa?w=800&auto=format&fit=crop&q=80",
    featured: true,
  },

  // --- Sports & Fitness ---
  {
    categorySlug: "sports-fitness",
    name: "Premium Non-Slip Yoga Mat 6mm with Carrying Strap",
    description: "Eco-friendly TPE alignment line yoga mat for home workouts, pilates, and meditation.",
    price: 799,
    quantity: 80,
    rating: 4.9,
    brand: "FitFlex",
    image: "https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?w=800&auto=format&fit=crop&q=80",
    featured: true,
  },
  {
    categorySlug: "sports-fitness",
    name: "Adjustable Dumbbell Set 20kg with Connector Bar",
    description: "Versatile weight plates set convertible into barbell for strength training at home.",
    price: 2899,
    quantity: 30,
    rating: 4.8,
    brand: "FitFlex",
    image: "https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?w=800&auto=format&fit=crop&q=80",
    featured: true,
  },
  {
    categorySlug: "sports-fitness",
    name: "High-Density Muscle Roller for Deep Tissue Massage",
    description: "Foam roller designed for muscle recovery, soreness relief, and back trigger point massage.",
    price: 499,
    quantity: 60,
    rating: 4.7,
    brand: "FitFlex",
    image: "https://images.unsplash.com/photo-1518611012118-696072aa579a?w=800&auto=format&fit=crop&q=80",
    featured: false,
  },
  {
    categorySlug: "sports-fitness",
    name: "Professional Badminton Racket Set with Shuttlecocks",
    description: "Lightweight carbon fiber twin rackets with full cover bag and nylon shuttlecock box.",
    price: 1199,
    quantity: 45,
    rating: 4.8,
    brand: "ProSport",
    image: "https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?w=800&auto=format&fit=crop&q=80",
    featured: false,
  },

  // --- Watches & Jewelry ---
  {
    categorySlug: "watches-jewelry",
    name: "Men's Minimalist Stainless Steel Analog Watch",
    description: "Water-resistant Japanese quartz movement wrist watch with slim mesh strap.",
    price: 1899,
    quantity: 40,
    rating: 4.8,
    brand: "ChronoCraft",
    image: "https://images.unsplash.com/photo-1524805444758-089113d48a6d?w=800&auto=format&fit=crop&q=80",
    featured: true,
  },
  {
    categorySlug: "watches-jewelry",
    name: "Women's Rose Gold Crystal Embedded Wristwatch",
    description: "Elegant mother-of-pearl dial fashion watch with diamond stud markers.",
    price: 2199,
    quantity: 35,
    rating: 4.9,
    brand: "ChronoCraft",
    image: "https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?w=800&auto=format&fit=crop&q=80",
    featured: true,
  },
  {
    categorySlug: "watches-jewelry",
    name: "925 Sterling Silver Pendant Necklace for Women",
    description: "Hypoallergenic cubic zirconia heart pendant necklace with rhodium polishing.",
    price: 1299,
    quantity: 50,
    rating: 4.9,
    brand: "LuxeJewels",
    image: "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=800&auto=format&fit=crop&q=80",
    featured: false,
  },

  // --- Books & Stationery ---
  {
    categorySlug: "books-stationery",
    name: "Premium Hardcover Leather Journal Notebook",
    description: "200 pages 100 GSM thick unruled paper diary for journaling, sketching, and notes.",
    price: 399,
    quantity: 110,
    rating: 4.9,
    brand: "PaperLux",
    image: "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=800&auto=format&fit=crop&q=80",
    featured: true,
  },
  {
    categorySlug: "books-stationery",
    name: "Aesthetic Pastel Highlighter Pens Set of 6",
    description: "Soft quick-dry chisel tip highlighters in soft aesthetic pastel colors.",
    price: 249,
    quantity: 150,
    rating: 4.8,
    brand: "PaperLux",
    image: "https://images.unsplash.com/photo-1585336261026-6757c5b636f7?w=800&auto=format&fit=crop&q=80",
    featured: false,
  },
  {
    categorySlug: "books-stationery",
    name: "Acrylic Desk Organizer with Drawer Storage",
    description: "Clear multi-compartment pen holder and stationery organizer for office and home desk.",
    price: 599,
    quantity: 45,
    rating: 4.7,
    brand: "PaperLux",
    image: "https://images.unsplash.com/photo-1507842217343-583bb7270b66?w=800&auto=format&fit=crop&q=80",
    featured: false,
  },

  // --- Accessories ---
  {
    categorySlug: "accessories",
    name: "Men's Genuine Leather Wallet & Belt Gift Set",
    description: "Handcrafted RFID-blocking bi-fold leather wallet paired with formal reversible buckle belt.",
    price: 899,
    quantity: 50,
    rating: 4.8,
    brand: "UrbanCraft",
    image: "https://images.unsplash.com/photo-1627123424574-724758594e93?w=800&auto=format&fit=crop&q=80",
    featured: true,
  },
  {
    categorySlug: "accessories",
    name: "Polarized Retro Sunglasses Premium",
    description: "UV400 protection lens, lightweight metal frame, and anti-glare polarization for driving.",
    price: 699,
    quantity: 60,
    rating: 4.6,
    brand: "Soleil",
    image: "https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=800&auto=format&fit=crop&q=80",
    featured: false,
  },
  {
    categorySlug: "accessories",
    name: "Minimalist Water-Resistant Laptop Backpack",
    description: "Ergonomic 15.6-inch laptop bag with USB charging port and anti-theft hidden pocket.",
    price: 1799,
    quantity: 40,
    rating: 4.9,
    brand: "UrbanCraft",
    image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&auto=format&fit=crop&q=80",
    featured: true,
  },
];

const seedDatabase = async () => {
  try {
    const mongoUri = process.env.MONGO_URL || "mongodb://127.0.0.1:27017/ecommerce";
    await mongoose.connect(mongoUri);
    console.log("Connected to MongoDB for seeding...".bgYellow.black);

    // Upsert Categories
    const categoryMap = {};
    for (const cat of categoriesData) {
      let existing = await Category.findOne({ name: cat.name });
      if (!existing) {
        existing = await new Category({ name: cat.name, slug: cat.slug }).save();
        console.log(`Created Category: ${cat.name}`.green);
      } else {
        console.log(`Category exists: ${cat.name}`.cyan);
      }
      categoryMap[cat.slug] = existing._id;
    }

    // Clear and re-populate product collection with expansive product catalog
    await Product.deleteMany({});
    console.log("Cleared old product data.".yellow);

    let insertedCount = 0;
    for (const prod of productsData) {
      const categoryId = categoryMap[prod.categorySlug];
      const pSlug = slugify(prod.name);

      await new Product({
        name: prod.name,
        slug: pSlug,
        description: prod.description,
        price: prod.price,
        category: categoryId,
        quantity: prod.quantity,
        image: prod.image,
        rating: prod.rating,
        brand: prod.brand,
        featured: prod.featured,
        shipping: true,
      }).save();
      insertedCount++;
      console.log(`Inserted [₹${prod.price}]: ${prod.name}`.green);
    }

    console.log(
      `\nSuccess! Seeded ${insertedCount} products across ${categoriesData.length} categories with real Indian rates (INR ₹).`.bgGreen.white
    );
    process.exit(0);
  } catch (error) {
    console.error("Error Seeding Database:".bgRed.white, error);
    process.exit(1);
  }
};

seedDatabase();
