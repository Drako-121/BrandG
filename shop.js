// ===== SHOP UI: избранное, умный поиск, акции и таймеры (все страницы) =====
(function () {
    const C = window.Catalog;
    if (!C) { console.error('catalog.js must be loaded before shop.js'); return; }

    const $ = id => document.getElementById(id);
    const esc = str => String(str == null ? '' : str).replace(/[&<>"']/g, c => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[c]));
    const money = C.money;
    const toast = msg => { if (typeof window.showToast === 'function') window.showToast(msg); };

    const HEART_PATH = 'M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z';
    const SEARCH_PATH = 'M15.5 14h-.79l-.28-.27A6.471 6.471 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z';

    function priceHtml(info) {
        return info.discount
            ? `<span class="price-old">${money(info.oldPrice)}</span><span class="price-new">${money(info.price)}</span>`
            : money(info.price);
    }

    // =====================================================
    // ИЗБРАННОЕ
    // =====================================================
    const WL_KEY = 'wishlist';

    function getWish() {
        const a = C.readJSON(WL_KEY, []);
        return Array.isArray(a) ? a : [];
    }
    function saveWish(list) {
        try { localStorage.setItem(WL_KEY, JSON.stringify(list)); } catch (e) { /* ignore */ }
        refreshWishUI();
    }
    function isWished(name) {
        const k = C.norm(name);
        return getWish().some(w => C.norm(w.name) === k);
    }
    function toggleWish(product) {
        const k = C.norm(product.name);
        let list = getWish();
        if (list.some(w => C.norm(w.name) === k)) {
            list = list.filter(w => C.norm(w.name) !== k);
            toast(`${product.name} removed from wishlist`);
        } else {
            list.push({ name: product.name, price: product.price, image: product.image, category: product.category, addedAt: Date.now() });
            toast(`${product.name} added to wishlist ♥`);
        }
        saveWish(list);
    }

    function refreshWishUI() {
        const list = getWish();
        const badge = $('wishCount');
        if (badge) {
            badge.textContent = list.length;
            badge.style.display = list.length ? 'flex' : 'none';
        }
        document.querySelectorAll('.product-card').forEach(card => {
            const h3 = card.querySelector('h3');
            const heart = card.querySelector('.wish-btn');
            if (h3 && heart) heart.classList.toggle('active', isWished(h3.textContent.trim()));
        });
        if ($('wishlistModal') && $('wishlistModal').style.display === 'block') renderWishlist();
    }

    function renderWishlist() {
        const box = $('wishlistItems');
        const list = getWish();
        if (!list.length) {
            box.innerHTML = `<div class="cart-empty"><svg viewBox="0 0 24 24"><path d="${HEART_PATH}"/></svg><p>Your wishlist is empty</p></div>`;
            return;
        }
        box.innerHTML = list.map(w => {
            const info = C.priceInfo(w.name, w.price);
            const found = C.findProduct(w.name);
            const href = found
                ? `products.html?product=${encodeURIComponent(w.name)}`
                : `products.html?category=${encodeURIComponent(w.category || 'all')}`;
            return `
                <div class="cart-item">
                    <img loading="lazy" decoding="async" src="${esc(w.image)}" alt="${esc(w.name)}" class="cart-item-image">
                    <div class="cart-item-details">
                        <h4>${esc(w.name)}</h4>
                        <p class="cart-item-price">${priceHtml(info)}</p>
                        <a class="wish-view" href="${href}">Choose size &amp; add to cart →</a>
                        <button class="remove-item" data-wish-remove="${esc(w.name)}">Remove</button>
                    </div>
                </div>`;
        }).join('');
    }

    function openWishlist() {
        renderWishlist();
        $('wishlistModal').style.display = 'block';
        $('overlay').style.display = 'block';
        document.body.style.overflow = 'hidden';
    }
    function closeWishlist() {
        $('wishlistModal').style.display = 'none';
        $('overlay').style.display = 'none';
        document.body.style.overflow = 'auto';
    }

    // =====================================================
    // УМНЫЙ ПОИСК
    // =====================================================
    const RECENT_KEY = 'recentSearches';
    let activeIdx = -1;

    function getRecent() {
        const r = C.readJSON(RECENT_KEY, []);
        return Array.isArray(r) ? r : [];
    }
    function saveRecent(q) {
        q = q.trim();
        if (!q) return;
        const list = [q, ...getRecent().filter(x => C.norm(x) !== C.norm(q))].slice(0, 5);
        try { localStorage.setItem(RECENT_KEY, JSON.stringify(list)); } catch (e) { /* ignore */ }
    }

    function chips(title, items) {
        if (!items.length) return '';
        return `<div class="search-group"><div class="search-group-title">${title}</div>` +
            items.map(t => `<a class="chip" href="products.html?search=${encodeURIComponent(t)}">${esc(t)}</a>`).join('') +
            '</div>';
    }

    function renderSearch(q) {
        const box = $('searchResults');
        activeIdx = -1;
        q = q.trim();
        if (!q) {
            box.innerHTML = chips('Recent searches', getRecent()) + chips('Popular brands', C.BRANDS);
            return;
        }
        const res = C.search(q);
        if (!res.results.length) {
            box.innerHTML = `<div class="search-empty">Nothing found for «${esc(q)}»</div>` + chips('Try a brand', C.BRANDS);
            return;
        }
        const top = res.results.slice(0, 6);
        box.innerHTML =
            (res.corrected ? `<div class="search-note">Showing results for <b>${esc(res.corrected)}</b></div>` : '') +
            top.map(p => {
                const info = C.priceInfo(p.name, p.price);
                const meta = [p.brand, p.category].filter(Boolean).join(' · ');
                return `
                    <a class="search-item" href="products.html?product=${encodeURIComponent(p.name)}">
                        <img loading="lazy" decoding="async" src="${esc(p.image)}" alt="">
                        <div class="search-item-text">
                            <div class="search-item-name">${esc(p.name)}</div>
                            <div class="search-item-meta">${esc(meta)}</div>
                        </div>
                        <div class="search-item-price">${priceHtml(info)}</div>
                    </a>`;
            }).join('') +
            `<a class="search-all" href="products.html?search=${encodeURIComponent(q)}">See all ${res.results.length} result${res.results.length > 1 ? 's' : ''} →</a>`;
    }

    function openSearch() {
        $('searchPanel').classList.add('open');
        $('searchBackdrop').classList.add('open');
        const input = $('searchInput');
        input.value = '';
        renderSearch('');
        document.body.style.overflow = 'hidden';
        setTimeout(() => input.focus(), 50);
    }
    function closeSearch() {
        $('searchPanel').classList.remove('open');
        $('searchBackdrop').classList.remove('open');
        document.body.style.overflow = 'auto';
    }

    function setActive(idx) {
        const items = Array.from(document.querySelectorAll('#searchResults .search-item'));
        if (!items.length) return;
        activeIdx = (idx + items.length) % items.length;
        items.forEach((el, i) => el.classList.toggle('active', i === activeIdx));
        items[activeIdx].scrollIntoView({ block: 'nearest' });
    }

    // =====================================================
    // ВНЕДРЕНИЕ UI (навбар, панели)
    // =====================================================
    function injectUI() {
        const cartIcon = $('cartIcon');
        if (cartIcon && !$('searchIcon')) {
            const parent = cartIcon.parentElement;

            const search = document.createElement('li');
            search.className = 'cart-icon nav-tool';
            search.id = 'searchIcon';
            search.title = 'Search';
            search.innerHTML = `<svg viewBox="0 0 24 24"><path d="${SEARCH_PATH}"/></svg>`;

            const wish = document.createElement('li');
            wish.className = 'cart-icon nav-tool';
            wish.id = 'wishIcon';
            wish.title = 'Wishlist';
            wish.innerHTML = `<svg viewBox="0 0 24 24"><path d="${HEART_PATH}"/></svg><span class="cart-count" id="wishCount">0</span>`;

            parent.insertBefore(search, cartIcon);
            parent.insertBefore(wish, cartIcon);

            search.addEventListener('click', openSearch);
            wish.addEventListener('click', openWishlist);
        }

        if (!$('wishlistModal')) {
            const wl = document.createElement('div');
            wl.id = 'wishlistModal';
            wl.className = 'cart-modal';
            wl.innerHTML = `
                <div class="cart-header">
                    <h2>Wishlist</h2>
                    <button class="close-cart" id="closeWishlist">&times;</button>
                </div>
                <div class="cart-items" id="wishlistItems"></div>`;
            document.body.appendChild(wl);

            $('closeWishlist').addEventListener('click', closeWishlist);
            wl.addEventListener('click', e => {
                const rm = e.target.closest('[data-wish-remove]');
                if (rm) {
                    const k = C.norm(rm.dataset.wishRemove);
                    saveWish(getWish().filter(w => C.norm(w.name) !== k));
                }
            });
            const overlay = $('overlay');
            if (overlay) overlay.addEventListener('click', () => {
                if (wl.style.display === 'block') closeWishlist();
            });
        }

        if (!$('searchPanel')) {
            const backdrop = document.createElement('div');
            backdrop.id = 'searchBackdrop';
            backdrop.className = 'search-backdrop';
            const panel = document.createElement('div');
            panel.id = 'searchPanel';
            panel.className = 'search-panel';
            panel.innerHTML = `
                <div class="container">
                    <div class="search-box">
                        <svg viewBox="0 0 24 24"><path d="${SEARCH_PATH}"/></svg>
                        <input type="text" id="searchInput" placeholder="Search products, brands…" autocomplete="off" spellcheck="false">
                        <button type="button" class="search-close" id="searchClose">&times;</button>
                    </div>
                    <div class="search-results" id="searchResults"></div>
                </div>`;
            document.body.appendChild(backdrop);
            document.body.appendChild(panel);

            backdrop.addEventListener('click', closeSearch);
            $('searchClose').addEventListener('click', closeSearch);

            const input = $('searchInput');
            input.addEventListener('input', () => renderSearch(input.value));
            input.addEventListener('keydown', e => {
                if (e.key === 'ArrowDown') { e.preventDefault(); setActive(activeIdx + 1); }
                else if (e.key === 'ArrowUp') { e.preventDefault(); setActive(activeIdx - 1); }
                else if (e.key === 'Enter') {
                    e.preventDefault();
                    const q = input.value.trim();
                    if (!q) return;
                    saveRecent(q);
                    const items = document.querySelectorAll('#searchResults .search-item');
                    if (activeIdx >= 0 && items[activeIdx]) window.location.href = items[activeIdx].href;
                    else window.location.href = 'products.html?search=' + encodeURIComponent(q);
                }
            });
            $('searchResults').addEventListener('click', e => {
                if (e.target.closest('a')) saveRecent(input.value);
            });
        }

        document.addEventListener('keydown', e => {
            if (e.key !== 'Escape') return;
            if ($('searchPanel') && $('searchPanel').classList.contains('open')) closeSearch();
            else if ($('wishlistModal') && $('wishlistModal').style.display === 'block') closeWishlist();
        });
    }

    // Клик по сердечку: перехватываем раньше остальных обработчиков карточки
    document.addEventListener('click', e => {
        const heart = e.target.closest('.wish-btn');
        if (!heart) return;
        e.preventDefault();
        e.stopPropagation();
        const card = heart.closest('.product-card');
        if (!card) return;
        const img = card.querySelector('img');
        toggleWish({
            name: card.querySelector('h3').textContent.trim(),
            price: Number(card.dataset.basePrice) || 0,
            image: img ? img.src : '',
            category: card.dataset.category || ''
        });
    }, true);

    // =====================================================
    // КАРТОЧКИ: сердечко, акционная цена, бейдж, таймер
    // =====================================================
    const parsePrice = t => parseInt(String(t).replace(/[^0-9]/g, ''), 10) || 0;

    function decorateCard(card) {
        const nameEl = card.querySelector('h3');
        const priceEl = card.querySelector('.price');
        const imgBox = card.querySelector('.product-image');
        if (!nameEl || !priceEl || !imgBox) return;

        const name = nameEl.textContent.trim();
        if (!card.dataset.basePrice) card.dataset.basePrice = parsePrice(priceEl.textContent);
        const base = Number(card.dataset.basePrice);

        let heart = imgBox.querySelector('.wish-btn');
        if (!heart) {
            heart = document.createElement('button');
            heart.type = 'button';
            heart.className = 'wish-btn';
            heart.setAttribute('aria-label', 'Add to wishlist');
            heart.innerHTML = `<svg viewBox="0 0 24 24"><path d="${HEART_PATH}"/></svg>`;
            imgBox.appendChild(heart);
        }
        heart.classList.toggle('active', isWished(name));

        card.querySelectorAll('.sale-badge, .sale-timer').forEach(el => el.remove());
        const info = C.priceInfo(name, base);
        card.dataset.price = info.price;
        card.dataset.sale = info.discount ? '1' : '';

        if (info.discount) {
            priceEl.innerHTML = priceHtml(info);
            const badge = document.createElement('span');
            badge.className = 'sale-badge';
            badge.textContent = '-' + info.discount + '%';
            imgBox.appendChild(badge);

            const timer = document.createElement('div');
            timer.className = 'sale-timer';
            timer.dataset.countdown = info.endTs;
            timer.dataset.style = 'compact';
            priceEl.after(timer);
        } else {
            priceEl.textContent = money(base);
        }
    }

    function decorateAll() {
        document.querySelectorAll('.product-card').forEach(decorateCard);
        tick();
    }

    // =====================================================
    // БЛОК АКЦИЙ НА ГЛАВНОЙ
    // =====================================================
    function buildSaleSections() {
        const anchor = document.querySelector('.brands-section');
        if (!anchor) return;
        document.querySelectorAll('.sale-section').forEach(el => el.remove());

        C.getSales().sort((a, b) => a.endTs - b.endTs).forEach(sale => {
            const items = (sale.products || []).map(C.resolve).filter(Boolean);
            if (!items.length) return;

            const section = document.createElement('section');
            section.className = 'sale-section';
            section.innerHTML = `
                <div class="container">
                    <div class="sale-header">
                        <div>
                            <span class="sale-label">SALE</span>
                            <h2 class="sale-title">${esc(sale.title)} — up to -${Number(sale.discount)}%</h2>
                        </div>
                        <div class="sale-countdown" data-countdown="${Number(sale.endTs)}" data-style="big">
                            <div><b data-u="d">00</b><span>days</span></div>
                            <div><b data-u="h">00</b><span>hours</span></div>
                            <div><b data-u="m">00</b><span>min</span></div>
                            <div><b data-u="s">00</b><span>sec</span></div>
                        </div>
                    </div>
                    <div class="products-grid">
                        ${items.map(p => `
                            <div class="product-card" data-category="${esc(p.category)}">
                                <div class="product-image">
                                    <img loading="lazy" decoding="async" src="${esc(p.image)}" alt="${esc(p.name)}">
                                </div>
                                <div class="product-info">
                                    <h3>${esc(p.name)}</h3>
                                    <p class="price">${money(p.price)}</p>
                                    <button class="btn-add">Add to Cart</button>
                                </div>
                            </div>`).join('')}
                    </div>
                </div>`;
            anchor.before(section);
        });
    }

    // =====================================================
    // ТАЙМЕРЫ
    // =====================================================
    const pad = n => String(n).padStart(2, '0');

    function tick() {
        const now = Date.now();
        let expired = false;
        document.querySelectorAll('[data-countdown]').forEach(el => {
            const left = Number(el.dataset.countdown) - now;
            if (left <= 0) { expired = true; return; }
            const s = Math.floor(left / 1000);
            const d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60), sec = s % 60;
            if (el.dataset.style === 'big') {
                el.querySelector('[data-u="d"]').textContent = pad(d);
                el.querySelector('[data-u="h"]').textContent = pad(h);
                el.querySelector('[data-u="m"]').textContent = pad(m);
                el.querySelector('[data-u="s"]').textContent = pad(sec);
            } else {
                el.textContent = '⏱ Ends in ' + (d ? d + 'd ' : '') + pad(h) + ':' + pad(m) + ':' + pad(sec);
            }
        });
        if (expired) location.reload(); // акция закончилась -> цены возвращаются
    }

    // =====================================================
    // ЗАПУСК
    // =====================================================
    function init() {
        injectUI();
        buildSaleSections();
        decorateAll();
        refreshWishUI();
        setInterval(tick, 1000);
    }

    window.Shop = { decorate: decorateAll, isWished, toggleWish };

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
    else init();
})();