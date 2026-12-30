// ===== HOME PAGE: banners / popular brands / new hits (управляются из админки) =====
// Если админ ничего не менял — остаётся исходный HTML из index.html.
(function () {
    function load(key) {
        try {
            const raw = localStorage.getItem(key);
            return raw === null ? null : JSON.parse(raw);
        } catch (e) { return null; }
    }
    function esc(str) {
        return String(str ?? '').replace(/[&<>"']/g, c => ({
            '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
        }[c]));
    }

    // --- Banners ---
    const banners = load('homeBanners');
    const sliderContainer = document.querySelector('.slider-container');
    const dotsContainer = document.querySelector('.slider-dots');
    if (banners && banners.length && sliderContainer && dotsContainer) {
        sliderContainer.innerHTML = banners.map((b, i) => `
            <div class="slide${i === 0 ? ' active' : ''}">
                <img src="${esc(b.image)}" alt="${esc(b.title)}">
                <div class="slide-content">
                    <h2>${esc(b.title)}</h2>
                    <p>${esc(b.subtitle)}</p>
                </div>
            </div>`).join('');
        dotsContainer.innerHTML = banners.map((b, i) => `<span class="dot${i === 0 ? ' active' : ''}"></span>`).join('');
    }

    // --- Popular Brands ---
    const brands = load('homeBrands');
    const brandsGrid = document.querySelector('.brands-grid');
    if (brands && brandsGrid) {
        brandsGrid.innerHTML = brands.map(b => `
            <a href="products.html?category=${encodeURIComponent(b.category)}" class="brand-card">
                <img loading="lazy" decoding="async" src="${esc(b.image)}" alt="${esc(b.name)}">
                <h3>${esc(b.name)}</h3>
            </a>`).join('');
    }

    // --- New Hits ---
    const hits = load('homeHits') || (window.Catalog ? Catalog.DEFAULT_HITS : null);
    const hitsGrid = document.querySelector('.bestsellers-section .products-grid');
    if (hits && hitsGrid) {
        hitsGrid.innerHTML = hits.map(h => `
            <div class="product-card" data-category="${esc(h.category)}" data-hit-id="${esc(h.id)}">
                <div class="product-image">
                    <img loading="lazy" decoding="async" src="${esc(h.image)}" alt="${esc(h.name)}">
                    ${h.badge ? `<span class="badge">${esc(h.badge)}</span>` : ''}
                </div>
                <div class="product-info">
                    <h3>${esc(h.name)}</h3>
                    <p class="price">$${Number(h.price).toLocaleString()}</p>
                    <button class="btn-add">Add to Cart</button>
                </div>
            </div>`).join('');
    }

    // --- Slider (раньше script.js не был подключён к index.html) ---
    const slides = Array.from(document.querySelectorAll('.slide'));
    const dots = Array.from(document.querySelectorAll('.dot'));
    if (slides.length) {
        let current = 0;
        let timer = null;

        const show = i => {
            slides.forEach(s => s.classList.remove('active'));
            dots.forEach(d => d.classList.remove('active'));
            slides[i].classList.add('active');
            if (dots[i]) dots[i].classList.add('active');
        };
        const next = () => { current = (current + 1) % slides.length; show(current); };
        const start = () => { stop(); if (slides.length > 1) timer = setInterval(next, 4000); };
        const stop = () => { if (timer) clearInterval(timer); timer = null; };

        dots.forEach((dot, i) => dot.addEventListener('click', () => {
            stop(); current = i; show(current); start();
        }));

        let startX = 0;
        const container = document.querySelector('.slider-container');
        if (container) {
            container.addEventListener('touchstart', e => { startX = e.changedTouches[0].screenX; stop(); }, { passive: true });
            container.addEventListener('touchend', e => {
                const diff = startX - e.changedTouches[0].screenX;
                if (Math.abs(diff) >= 50) {
                    current = diff > 0 ? (current + 1) % slides.length : (current - 1 + slides.length) % slides.length;
                    show(current);
                }
                start();
            }, { passive: true });
        }
        document.addEventListener('visibilitychange', () => document.hidden ? stop() : start());
        start();
    }
})();