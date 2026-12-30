// ===== CATALOG: общие данные магазина (товары, акции, умный поиск) =====
// Подключается на всех страницах (и в админке) раньше остальных скриптов.
(function () {
    const STATIC_PRODUCTS = [
    {
        "name": "Gucci Marmont Bag",
        "price": 2450,
        "category": "bags",
        "image": "https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&q=75&w=400&h=400&fit=crop"
    },
    {
        "name": "Dior Saddle Bag",
        "price": 3800,
        "category": "bags",
        "image": "https://images.unsplash.com/photo-1566150905458-1bf1fc113f0d?auto=format&q=75&w=400&h=400&fit=crop"
    },
    {
        "name": "Chanel Classic Flap",
        "price": 8500,
        "category": "bags",
        "image": "https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&q=75&w=400&h=400&fit=crop"
    },
    {
        "name": "Louis Vuitton Neverfull",
        "price": 1760,
        "category": "bags",
        "image": "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&q=75&w=400&h=400&fit=crop"
    },
    {
        "name": "Prada Re-Edition",
        "price": 1290,
        "category": "bags",
        "image": "https://images.unsplash.com/photo-1606522754091-a3bbf9ad4cb3?auto=format&q=75&w=400&h=400&fit=crop"
    },
    {
        "name": "Balenciaga City Bag",
        "price": 2150,
        "category": "bags",
        "image": "https://images.unsplash.com/photo-1594223274512-ad4803739b7c?auto=format&q=75&w=400&h=400&fit=crop"
    },
    {
        "name": "Gucci Ophidia Backpack",
        "price": 1590,
        "category": "bags",
        "image": "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&q=75&w=400&h=400&fit=crop"
    },
    {
        "name": "Prada Galleria Tote",
        "price": 2750,
        "category": "bags",
        "image": "https://images.unsplash.com/photo-1591561954557-26941169b49e?auto=format&q=75&w=400&h=400&fit=crop"
    },
    {
        "name": "Balenciaga Triple S",
        "price": 890,
        "category": "shoes",
        "image": "https://images.unsplash.com/photo-1600185365926-3a2ce3cdb9eb?auto=format&q=75&w=400&h=400&fit=crop"
    },
    {
        "name": "Gucci Horsebit Loafers",
        "price": 750,
        "category": "shoes",
        "image": "https://images.unsplash.com/photo-1543163521-1bf539c55dd2?auto=format&q=75&w=400&h=400&fit=crop"
    },
    {
        "name": "Chanel Sneakers",
        "price": 950,
        "category": "shoes",
        "image": "https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&q=75&w=400&h=400&fit=crop"
    },
    {
        "name": "Louis Vuitton Archlight",
        "price": 1190,
        "category": "shoes",
        "image": "https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?auto=format&q=75&w=400&h=400&fit=crop"
    },
    {
        "name": "Prada Cloudbust",
        "price": 690,
        "category": "shoes",
        "image": "https://images.unsplash.com/photo-1608231387042-66d1773070a5?auto=format&q=75&w=400&h=400&fit=crop"
    },
    {
        "name": "Dior B23 High-Top",
        "price": 1100,
        "category": "shoes",
        "image": "https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?auto=format&q=75&w=400&h=400&fit=crop"
    },
    {
        "name": "Louis Vuitton Trainer",
        "price": 1050,
        "category": "shoes",
        "image": "https://images.unsplash.com/photo-1560769629-975ec94e6a86?auto=format&q=75&w=400&h=400&fit=crop"
    },
    {
        "name": "Prada Leather Loafers",
        "price": 680,
        "category": "shoes",
        "image": "https://images.unsplash.com/photo-1614252235316-8c857d38b5f4?auto=format&q=75&w=400&h=400&fit=crop"
    },
    {
        "name": "Chanel Tweed Jacket",
        "price": 5200,
        "category": "clothing",
        "image": "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&q=75&w=400&h=400&fit=crop"
    },
    {
        "name": "Balenciaga Oversized Hoodie",
        "price": 1290,
        "category": "clothing",
        "image": "https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&q=75&w=400&h=400&fit=crop"
    },
    {
        "name": "Gucci Silk Dress",
        "price": 3400,
        "category": "clothing",
        "image": "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&q=75&w=400&h=400&fit=crop"
    },
    {
        "name": "Louis Vuitton Monogram Coat",
        "price": 4800,
        "category": "clothing",
        "image": "https://images.unsplash.com/photo-1539533113208-f6df8cc8b543?auto=format&q=75&w=400&h=400&fit=crop"
    },
    {
        "name": "Prada Nylon Jacket",
        "price": 2100,
        "category": "clothing",
        "image": "https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&q=75&w=400&h=400&fit=crop"
    },
    {
        "name": "Dior Wool Sweater",
        "price": 1650,
        "category": "clothing",
        "image": "https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&q=75&w=400&h=400&fit=crop"
    },
    {
        "name": "Dior Cotton T-Shirt",
        "price": 520,
        "category": "clothing",
        "image": "https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?auto=format&q=75&w=400&h=400&fit=crop"
    },
    {
        "name": "Gucci Wool Blazer",
        "price": 3200,
        "category": "clothing",
        "image": "https://images.unsplash.com/photo-1594938298603-c8148c4dae35?auto=format&q=75&w=400&h=400&fit=crop"
    },
    {
        "name": "Louis Vuitton Wallet",
        "price": 1150,
        "category": "accessories",
        "image": "https://images.unsplash.com/photo-1627123424574-724758594e93?auto=format&q=75&w=400&h=400&fit=crop"
    },
    {
        "name": "Prada Sunglasses",
        "price": 420,
        "category": "accessories",
        "image": "https://images.unsplash.com/photo-1572635196237-14b3f281503f?auto=format&q=75&w=400&h=400&fit=crop"
    },
    {
        "name": "Gucci Belt",
        "price": 450,
        "category": "accessories",
        "image": "https://images.unsplash.com/photo-1624222247344-550fb60583dc?auto=format&q=75&w=400&h=400&fit=crop"
    },
    {
        "name": "Chanel Earrings",
        "price": 890,
        "category": "accessories",
        "image": "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&q=75&w=400&h=400&fit=crop"
    },
    {
        "name": "Balenciaga Watch",
        "price": 1200,
        "category": "accessories",
        "image": "https://images.unsplash.com/photo-1524592094714-0f0654e20314?auto=format&q=75&w=400&h=400&fit=crop"
    },
    {
        "name": "Dior Silk Scarf",
        "price": 550,
        "category": "accessories",
        "image": "https://images.unsplash.com/photo-1601924994987-69e26d50dc26?auto=format&q=75&w=400&h=400&fit=crop"
    },
    {
        "name": "Chanel Oversized Sunglasses",
        "price": 380,
        "category": "accessories",
        "image": "https://images.unsplash.com/photo-1577803645773-f96470509666?auto=format&q=75&w=400&h=400&fit=crop"
    },
    {
        "name": "Louis Vuitton Tambour Watch",
        "price": 4500,
        "category": "accessories",
        "image": "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&q=75&w=400&h=400&fit=crop"
    }
];

    const BRANDS = ['Louis Vuitton', 'Balenciaga', 'Gucci', 'Chanel', 'Prada', 'Dior'];
    const MATERIALS = ['leather', 'silk', 'wool', 'cotton', 'nylon', 'tweed', 'denim', 'cashmere', 'canvas'];
    const SIZE_MAP = {
        clothing: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
        shoes: ['41', '42', '43', '44', '45'],
        bags: ['One Size'],
        accessories: ['One Size']
    };
    const CATEGORY_WORDS = {
        bags: 'bag bags handbag purse',
        shoes: 'shoe shoes sneakers footwear',
        clothing: 'clothing clothes apparel',
        accessories: 'accessory accessories'
    };

    // Товары блока "New Hits" на главной по умолчанию
    const DEFAULT_HITS = [
        { id: 1, name: 'Gucci Handbag', price: 2450, category: 'bags', badge: 'New', image: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&q=75&w=400&h=400&fit=crop', description: '', sizes: [] },
        { id: 2, name: 'Balenciaga Sneakers', price: 890, category: 'shoes', badge: 'Hot', image: 'https://images.unsplash.com/photo-1600185365926-3a2ce3cdb9eb?auto=format&q=75&w=400&h=400&fit=crop', description: '', sizes: [] },
        { id: 3, name: 'Chanel Jacket', price: 5200, category: 'clothing', badge: 'New', image: 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&q=75&w=400&h=400&fit=crop', description: '', sizes: [] },
        { id: 4, name: 'Louis Vuitton Wallet', price: 1150, category: 'accessories', badge: 'Limited', image: 'https://images.unsplash.com/photo-1627123424574-724758594e93?auto=format&q=75&w=400&h=400&fit=crop', description: '', sizes: [] },
        { id: 5, name: 'Prada Sunglasses', price: 420, category: 'accessories', badge: 'Hot', image: 'https://images.unsplash.com/photo-1572635196237-14b3f281503f?auto=format&q=75&w=400&h=400&fit=crop', description: '', sizes: [] }
    ];

    // ---------- helpers ----------
    const norm = s => String(s == null ? '' : s).trim().toLowerCase();
    const cap = s => s ? s.charAt(0).toUpperCase() + s.slice(1) : '';
    const money = n => '$' + Number(n).toLocaleString('en-US');

    function readJSON(key, fallback) {
        try {
            const raw = localStorage.getItem(key);
            return raw === null ? fallback : JSON.parse(raw);
        } catch (e) { return fallback; }
    }

    // ---------- товары ----------
    function normalize(p, source, addedAt) {
        const lower = norm(p.name);
        const brand = p.brand || BRANDS.find(b => lower.startsWith(norm(b))) || '';
        const material = cap(norm(p.material) || MATERIALS.find(m => lower.includes(m)) || '');
        return {
            key: lower,
            name: p.name,
            price: Number(p.price),
            category: p.category,
            image: p.image,
            brand: brand,
            material: material,
            color: cap(norm(p.color)),
            sizes: (p.sizes && p.sizes.length) ? p.sizes : (SIZE_MAP[p.category] || SIZE_MAP.accessories),
            description: p.description || '',
            source: source,
            addedAt: addedAt,
            id: p.id
        };
    }

    function allProducts() {
        const list = STATIC_PRODUCTS.map(p => normalize(p, 'static', 0));
        readJSON('allProducts', []).forEach(p => list.push(normalize(p, 'admin', Number(p.id) || 1)));
        return list;
    }

    function findProduct(name) {
        const k = norm(name);
        const all = allProducts();
        for (let i = all.length - 1; i >= 0; i--) if (all[i].key === k) return all[i];
        return null;
    }

    function getHits() {
        const h = readJSON('homeHits', null);
        return Array.isArray(h) ? h : DEFAULT_HITS;
    }

    // товар каталога или товар из блока New Hits
    function resolve(name) {
        const p = findProduct(name);
        if (p) return p;
        const k = norm(name);
        const hit = getHits().find(h => norm(h.name) === k);
        return hit ? normalize(hit, 'hit', 0) : null;
    }

    function allNames() {
        const set = new Map();
        allProducts().forEach(p => set.set(p.key, p.name));
        getHits().forEach(h => { if (!set.has(norm(h.name))) set.set(norm(h.name), h.name); });
        return Array.from(set.values());
    }

    // ---------- акции ----------
    function getAllSales() {
        const s = readJSON('sales', []);
        return Array.isArray(s) ? s : [];
    }
    function getSales() {
        const now = Date.now();
        return getAllSales().filter(s => s && Number(s.endTs) > now && Number(s.discount) > 0);
    }
    function saleFor(name) {
        const k = norm(name);
        let best = null;
        getSales().forEach(s => {
            if ((s.products || []).some(n => norm(n) === k)) {
                if (!best || Number(s.discount) > Number(best.discount)) best = s;
            }
        });
        return best;
    }
    function priceInfo(name, basePrice) {
        const base = Number(basePrice);
        const s = saleFor(name);
        if (!s) return { price: base, oldPrice: null, discount: 0, endTs: 0, title: '' };
        const discount = Math.min(95, Math.max(1, Number(s.discount)));
        return {
            price: Math.round(base * (100 - discount) / 100),
            oldPrice: base,
            discount: discount,
            endTs: Number(s.endTs),
            title: s.title || ''
        };
    }

    // ---------- умный поиск ----------
    const RU_LAYOUT = {
        'й': 'q', 'ц': 'w', 'у': 'e', 'к': 'r', 'е': 't', 'н': 'y', 'г': 'u', 'ш': 'i', 'щ': 'o', 'з': 'p',
        'ф': 'a', 'ы': 's', 'в': 'd', 'а': 'f', 'п': 'g', 'р': 'h', 'о': 'j', 'л': 'k', 'д': 'l',
        'я': 'z', 'ч': 'x', 'с': 'c', 'м': 'v', 'и': 'b', 'т': 'n', 'ь': 'm'
    };
    const RU_TRANSLIT = {
        'а': 'a', 'б': 'b', 'в': 'v', 'г': 'g', 'д': 'd', 'е': 'e', 'ё': 'e', 'ж': 'zh', 'з': 'z', 'и': 'i',
        'й': 'y', 'к': 'k', 'л': 'l', 'м': 'm', 'н': 'n', 'о': 'o', 'п': 'p', 'р': 'r', 'с': 's', 'т': 't',
        'у': 'u', 'ф': 'f', 'х': 'h', 'ц': 'c', 'ч': 'ch', 'ш': 'sh', 'щ': 'sh', 'ъ': '', 'ы': 'y', 'ь': '',
        'э': 'e', 'ю': 'yu', 'я': 'ya', 'і': 'i', 'ї': 'yi', 'є': 'e', 'ґ': 'g'
    };

    function normText(s) {
        return String(s || '').toLowerCase().replace(/ё/g, 'е').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
    }
    const fixLayout = s => String(s).toLowerCase().split('').map(c => RU_LAYOUT[c] !== undefined ? RU_LAYOUT[c] : c).join('');
    const translit = s => String(s).toLowerCase().replace(/чч/g, 'cc').split('').map(c => RU_TRANSLIT[c] !== undefined ? RU_TRANSLIT[c] : c).join('');

    function lev(a, b) {
        if (a === b) return 0;
        const m = a.length, n = b.length;
        if (!m) return n;
        if (!n) return m;
        let prev = Array.from({ length: n + 1 }, (_, j) => j);
        for (let i = 1; i <= m; i++) {
            const cur = [i];
            for (let j = 1; j <= n; j++) {
                cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
            }
            prev = cur;
        }
        return prev[n];
    }
    const allowedTypos = len => len <= 3 ? 0 : len <= 5 ? 1 : len <= 8 ? 2 : 3;

    function wordsOf(p) {
        return normText([p.name, p.brand, p.category, CATEGORY_WORDS[p.category] || '', p.material, p.color].join(' '))
            .split(' ').filter(Boolean);
    }

    // 4 = точное слово, 3 = начало слова (автодополнение), 2 = часть слова, ~1.3 = опечатка
    function tokenScore(t, words) {
        let best = 0;
        for (const w of words) {
            if (w === t) return 4;
            if (w.startsWith(t)) { best = Math.max(best, 3); continue; }
            if (t.length >= 3 && w.includes(t)) { best = Math.max(best, 2); continue; }
            const a = allowedTypos(t.length);
            if (a > 0) {
                const d = Math.min(lev(t, w), lev(t, w.slice(0, t.length)));
                if (d <= a) best = Math.max(best, 1.6 - 0.3 * d);
            }
        }
        return best;
    }

    function runVariant(variant, entries) {
        const tokens = variant.split(' ').filter(Boolean);
        if (!tokens.length) return { results: [], total: 0, tokens };
        const results = [];
        let total = 0;
        entries.forEach(e => {
            let score = 0;
            for (const t of tokens) {
                const s = tokenScore(t, e.words);
                if (s === 0) { score = 0; break; }
                score += s;
            }
            if (score > 0) { results.push({ product: e.product, score }); total += score; }
        });
        results.sort((a, b) => b.score - a.score || a.product.name.localeCompare(b.product.name));
        return { results, total, tokens };
    }

    function search(query) {
        const base = normText(query);
        if (!base) return { query: '', results: [], corrected: null };

        const entries = allProducts().map(p => ({ product: p, words: wordsOf(p) }));

        const variants = [base];
        if (/[\u0400-\u04FF]/.test(query)) {
            [normText(fixLayout(query)), normText(translit(query))].forEach(v => {
                if (v && !variants.includes(v)) variants.push(v);
            });
        }

        let chosen = null;
        variants.forEach(v => {
            const r = runVariant(v, entries);
            if (!chosen || r.total > chosen.run.total) chosen = { variant: v, run: r };
        });

        // "Возможно, вы имели в виду…": подбор ближайших слов из каталога
        let corrected = null;
        if (chosen.run.results.length) {
            const vocab = new Set();
            entries.forEach(e => e.words.forEach(w => { if (w.length >= 3) vocab.add(w); }));
            let changed = chosen.variant !== base;
            const fixed = chosen.run.tokens.map(t => {
                const direct = entries.some(e => tokenScore(t, e.words) >= 2);
                if (direct) return t;
                let bestW = null, bestD = 99;
                vocab.forEach(w => {
                    const d = Math.min(lev(t, w), lev(t, w.slice(0, t.length)));
                    if (d < bestD) { bestD = d; bestW = w; }
                });
                if (bestW && bestD <= allowedTypos(t.length)) { changed = true; return bestW; }
                return t;
            });
            if (changed) corrected = fixed.map(cap).join(' ');
        }

        return { query: chosen.variant, results: chosen.run.results.map(r => r.product), corrected };
    }

    window.Catalog = {
        BRANDS, SIZE_MAP, DEFAULT_HITS,
        norm, money, readJSON,
        allProducts, findProduct, resolve, allNames, getHits,
        getAllSales, getSales, saleFor, priceInfo,
        search
    };
})();