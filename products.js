// ===== PRODUCTS: карточки, мини-окно, фильтры, сортировка, поиск =====
const defaultSizeMap = {
    clothing: 'M',
    shoes: '42',
    bags: 'One Size',
    accessories: 'One Size'
};

function getAdminProducts() {
    try { return JSON.parse(localStorage.getItem('allProducts')) || []; } catch (e) { return []; }
}

function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, c => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[c]));
}

// Полные данные для карточки: товар из админки или хит с главной (для статичных карточек — null)
function getProductForCard(card) {
    const hitId = card.dataset.hitId;
    if (hitId) {
        try {
            const hits = JSON.parse(localStorage.getItem('homeHits')) || Catalog.DEFAULT_HITS;
            return hits.find(h => String(h.id) === hitId) || null;
        } catch (e) { return null; }
    }
    const id = card.dataset.productId;
    if (!id) return null;
    return getAdminProducts().find(p => String(p.id) === id) || null;
}

// Добавляем товары из админки в сетку, не трогая статичные карточки (только страница Products)
function appendAdminProducts() {
    const grid = document.querySelector('.products-grid');
    if (!grid) return;
    if (!document.querySelector('.filter-btn')) return;
    getAdminProducts().forEach(product => {
        const card = document.createElement('div');
        card.className = 'product-card';
        card.setAttribute('data-category', product.category);
        card.setAttribute('data-admin', 'true');
        card.dataset.productId = product.id;
        card.innerHTML = `
            <div class="product-image">
                <img loading="lazy" decoding="async" src="${product.image}" alt="${escapeHtml(product.name)}">
                <span class="badge">New</span>
            </div>
            <div class="product-info">
                <h3>${escapeHtml(product.name)}</h3>
                <p class="price">$${Number(product.price).toLocaleString('en-US')}</p>
                <button class="btn-add">Add to Cart</button>
            </div>`;
        grid.appendChild(card);
    });
}

function cardPrice(card) {
    // итоговая цена (с учётом акции), которую посчитал shop.js
    return Number(card.dataset.price) || parseInt(card.querySelector('.price').textContent.replace(/[^0-9]/g, ''), 10);
}

function quickAddFromCard(card) {
    const name = card.querySelector('h3').textContent.trim();
    const price = cardPrice(card);
    const image = card.querySelector('img').src;
    const category = card.getAttribute('data-category');
    let size = defaultSizeMap[category] || 'One Size';
    const p = getProductForCard(card);
    if (p && p.sizes && p.sizes.length) size = p.sizes[0];
    addToCart({ name, price, image, category, size });
}

function openModalFromCard(card) {
    const name = card.querySelector('h3').textContent.trim();
    const price = cardPrice(card);
    const oldPrice = card.dataset.sale ? Number(card.dataset.basePrice) : null;
    const image = card.querySelector('img').src;
    const category = card.getAttribute('data-category');
    let sizes = null, description = null;
    const p = getProductForCard(card);
    if (p) { sizes = p.sizes; description = p.description; }
    openProductModal({ name, price, oldPrice, image, category, sizes, description });
}

// ===================== ФИЛЬТРЫ / СОРТИРОВКА / ПОИСК (страница Products) =====================
function initFilters() {
    const grid = document.querySelector('.products-grid');
    const catBar = document.querySelector('.filter-buttons');
    if (!grid || !catBar) return;

    const params = new URLSearchParams(window.location.search);
    const state = {
        category: 'all',
        brands: new Set(), materials: new Set(), colors: new Set(), sizes: new Set(),
        min: null, max: null, sale: false, sort: 'default',
        searchKeys: null
    };

    const getCards = () => Array.from(grid.querySelectorAll('.product-card'));

    function metaOf(card, index, map) {
        const name = card.querySelector('h3').textContent.trim();
        const key = Catalog.norm(name);
        const found = map.get(key);
        const category = card.getAttribute('data-category');
        const base = Number(card.dataset.basePrice) || cardPrice(card);
        const price = cardPrice(card);
        return {
            key, name, category,
            brand: found ? found.brand : '',
            material: found ? found.material : '',
            color: found ? found.color : '',
            sizes: found ? found.sizes : (Catalog.SIZE_MAP[category] || ['One Size']),
            price,
            onSale: !!card.dataset.sale,
            discount: card.dataset.sale && base ? Math.round((base - price) / base * 100) : 0,
            addedAt: found ? found.addedAt : 0,
            index
        };
    }

    const buildMap = () => new Map(Catalog.allProducts().map(p => [p.key, p]));

    // ---------- разметка панели ----------
    const metas0 = getCards().map((c, i) => metaOf(c, i, buildMap()));
    const uniq = (arr) => Array.from(new Set(arr.filter(Boolean)));
    const sizeOrder = ['XS', 'S', 'M', 'L', 'XL', 'XXL', '41', '42', '43', '44', '45', 'One Size'];

    const brands = uniq(metas0.map(m => m.brand)).sort();
    const materials = uniq(metas0.map(m => m.material)).sort();
    const colors = uniq(metas0.map(m => m.color)).sort();
    const sizes = uniq(metas0.flatMap(m => m.sizes)).sort((a, b) => {
        const ia = sizeOrder.indexOf(a), ib = sizeOrder.indexOf(b);
        return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib) || String(a).localeCompare(b);
    });
    const prices = metas0.map(m => m.price).filter(Boolean);
    const minP = prices.length ? Math.min(...prices) : 0;
    const maxP = prices.length ? Math.max(...prices) : 0;

    function group(title, values, set) {
        if (!values.length) return '';
        return `<div class="filter-group" data-set="${title}">
            <h4>${title}</h4>
            ${values.map(v => `<label class="chip-check"><input type="checkbox" value="${escapeHtml(v)}"><span>${escapeHtml(v)}</span></label>`).join('')}
        </div>`;
    }

    const toolbar = document.createElement('div');
    toolbar.className = 'shop-toolbar';
    toolbar.innerHTML = `
        <button type="button" class="toolbar-btn" id="toggleFilters">⚙ Filters<span class="filters-count" id="filtersCount" style="display:none;">0</span></button>
        <label class="toolbar-sort">Sort by
            <select id="sortSelect">
                <option value="default">Featured</option>
                <option value="price-asc">Price: low to high</option>
                <option value="price-desc">Price: high to low</option>
                <option value="name-asc">Name: A–Z</option>
                <option value="newest">Newest first</option>
                <option value="discount">Biggest discount</option>
            </select>
        </label>
        <span class="toolbar-count" id="resultCount"></span>`;

    const panel = document.createElement('div');
    panel.className = 'filters-panel';
    panel.id = 'filtersPanel';
    panel.innerHTML = `
        ${group('Brand', brands)}
        ${group('Material', materials)}
        ${group('Color', colors)}
        ${group('Size', sizes)}
        <div class="filter-group">
            <h4>Price ($)</h4>
            <div class="price-inputs">
                <input type="number" id="priceMin" min="0" placeholder="${minP}">
                <span>–</span>
                <input type="number" id="priceMax" min="0" placeholder="${maxP}">
            </div>
        </div>
        <div class="filter-group">
            <h4>Offers</h4>
            <label class="sale-toggle"><input type="checkbox" id="saleOnly"> On sale only</label>
        </div>
        <div class="filters-actions"><button type="button" class="filters-reset" id="filtersReset">Reset filters</button></div>`;

    const noResults = document.createElement('div');
    noResults.className = 'no-results';
    noResults.innerHTML = `<p>No products match your filters.</p><button type="button" id="noResultsReset">Reset filters</button>`;

    catBar.after(toolbar);
    toolbar.after(panel);
    grid.after(noResults);

    // ---------- баннер результатов поиска ----------
    const searchQuery = (params.get('search') || '').trim();
    if (searchQuery) {
        const res = Catalog.search(searchQuery);
        state.searchKeys = new Set(res.results.map(p => p.key));
        const banner = document.createElement('div');
        banner.className = 'search-banner';
        banner.innerHTML = `
            <span>${res.corrected
                ? `Showing results for <b>${escapeHtml(res.corrected)}</b> <small>(you searched for «${escapeHtml(searchQuery)}»)</small>`
                : `Results for <b>«${escapeHtml(searchQuery)}»</b>`}</span>
            <a href="products.html" id="clearSearch">✕ Clear search</a>`;
        toolbar.before(banner);
    }

    // ---------- применение фильтров ----------
    function apply() {
        const map = buildMap();
        const visible = [];

        getCards().forEach((card, index) => {
            const m = metaOf(card, index, map);
            const ok =
                (state.category === 'all' || m.category === state.category) &&
                (!state.brands.size || state.brands.has(m.brand)) &&
                (!state.materials.size || state.materials.has(m.material)) &&
                (!state.colors.size || state.colors.has(m.color)) &&
                (!state.sizes.size || m.sizes.some(s => state.sizes.has(s))) &&
                (state.min === null || m.price >= state.min) &&
                (state.max === null || m.price <= state.max) &&
                (!state.sale || m.onSale) &&
                (!state.searchKeys || state.searchKeys.has(m.key));
            card.style.display = ok ? '' : 'none';
            if (ok) visible.push({ card, m });
        });

        const sorters = {
            'price-asc': (a, b) => a.m.price - b.m.price,
            'price-desc': (a, b) => b.m.price - a.m.price,
            'name-asc': (a, b) => a.m.name.localeCompare(b.m.name),
            'newest': (a, b) => b.m.addedAt - a.m.addedAt || a.m.index - b.m.index,
            'discount': (a, b) => b.m.discount - a.m.discount || a.m.index - b.m.index
        };
        if (sorters[state.sort]) visible.sort(sorters[state.sort]);
        getCards().forEach(c => { c.style.order = ''; });
        if (state.sort !== 'default') visible.forEach((v, i) => { v.card.style.order = i; });

        $count.textContent = `${visible.length} product${visible.length === 1 ? '' : 's'}`;
        noResults.style.display = visible.length ? 'none' : 'block';

        const active = state.brands.size + state.materials.size + state.colors.size + state.sizes.size +
            (state.min !== null || state.max !== null ? 1 : 0) + (state.sale ? 1 : 0);
        $badge.textContent = active;
        $badge.style.display = active ? 'inline-block' : 'none';
    }

    const $count = document.getElementById('resultCount');
    const $badge = document.getElementById('filtersCount');

    function resetAdvanced() {
        state.brands.clear(); state.materials.clear(); state.colors.clear(); state.sizes.clear();
        state.min = null; state.max = null; state.sale = false;
        panel.querySelectorAll('input[type="checkbox"]').forEach(i => { i.checked = false; });
        document.getElementById('priceMin').value = '';
        document.getElementById('priceMax').value = '';
        apply();
    }

    // ---------- события ----------
    document.getElementById('toggleFilters').addEventListener('click', function () {
        panel.classList.toggle('open');
        this.classList.toggle('open');
    });
    document.getElementById('sortSelect').addEventListener('change', e => { state.sort = e.target.value; apply(); });

    const setByTitle = { Brand: state.brands, Material: state.materials, Color: state.colors, Size: state.sizes };
    panel.querySelectorAll('.filter-group[data-set]').forEach(g => {
        const set = setByTitle[g.dataset.set];
        g.addEventListener('change', e => {
            if (e.target.type !== 'checkbox') return;
            if (e.target.checked) set.add(e.target.value); else set.delete(e.target.value);
            apply();
        });
    });
    const numOrNull = v => (v === '' || isNaN(parseInt(v, 10))) ? null : parseInt(v, 10);
    document.getElementById('priceMin').addEventListener('input', e => { state.min = numOrNull(e.target.value); apply(); });
    document.getElementById('priceMax').addEventListener('input', e => { state.max = numOrNull(e.target.value); apply(); });
    document.getElementById('saleOnly').addEventListener('change', e => { state.sale = e.target.checked; apply(); });
    document.getElementById('filtersReset').addEventListener('click', resetAdvanced);
    document.getElementById('noResultsReset').addEventListener('click', () => {
        resetAdvanced();
        state.category = 'all';
        document.querySelectorAll('.filter-btn').forEach(b => b.classList.toggle('active', b.dataset.filter === 'all'));
        apply();
    });

    // категории (кнопки сверху)
    const catButtons = document.querySelectorAll('.filter-btn');
    catButtons.forEach(button => {
        button.addEventListener('click', () => {
            catButtons.forEach(b => b.classList.remove('active'));
            button.classList.add('active');
            state.category = button.getAttribute('data-filter');
            apply();
        });
    });

    // ?category=...
    const cat = params.get('category');
    if (cat) {
        const btn = document.querySelector(`.filter-btn[data-filter="${cat}"]`);
        if (btn) btn.click();
    }

    apply();
}

// ===================== ЗАПУСК =====================
document.addEventListener('DOMContentLoaded', () => {
    appendAdminProducts();
    if (window.Shop) Shop.decorate();   // сердечки, акционные цены, таймеры
    initFilters();

    // Делегирование кликов для всех сеток (статичные + динамические карточки)
    document.querySelectorAll('.products-grid').forEach(grid => {
        grid.addEventListener('click', (e) => {
            const card = e.target.closest('.product-card');
            if (!card) return;
            if (e.target.closest('.btn-add')) {
                const btn = e.target.closest('.btn-add');
                quickAddFromCard(card);
                btn.textContent = 'Added!';
                btn.style.background = '#28a745'; btn.style.color = '#fff';
                setTimeout(() => { btn.textContent = 'Add to Cart'; btn.style.background = ''; btn.style.color = ''; }, 1500);
            } else {
                openModalFromCard(card);
            }
        });
    });

    // ?product=... (ссылки из поиска, избранного и главной)
    const prod = new URLSearchParams(window.location.search).get('product');
    if (prod) {
        setTimeout(() => {
            document.querySelectorAll('.product-card').forEach(card => {
                if (card.querySelector('h3').textContent.trim() === prod) {
                    card.scrollIntoView({ behavior: 'smooth', block: 'center' });
                    card.style.boxShadow = '0 0 0 4px #ff4444';
                    setTimeout(() => card.style.boxShadow = '', 2000);
                    setTimeout(() => openModalFromCard(card), 400);
                }
            });
        }, 300);
    }
});