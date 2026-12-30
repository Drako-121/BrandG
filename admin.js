// ===== ADMIN PANEL =====
// currentUser, isAdminUser() объявлены в auth.js (подключён раньше)

if (!isAdminUser(currentUser)) {
    alert('Access denied! Please login as admin.');
    window.location.href = 'index.html';
} else {
    initAdmin();
}

function initAdmin() {
    // ---------- helpers ----------
    const $ = id => document.getElementById(id);

    function escapeHtml(str) {
        return String(str ?? '').replace(/[&<>"']/g, c => ({
            '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
        }[c]));
    }

    function loadList(key, defaults) {
        try {
            const raw = localStorage.getItem(key);
            if (raw !== null) return JSON.parse(raw);
        } catch (e) { /* fall through */ }
        return JSON.parse(JSON.stringify(defaults));
    }

    function compressImage(file, maxSize, quality) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onerror = () => reject(reader.error);
            reader.onload = () => {
                const img = new Image();
                img.onerror = () => reject(new Error('Bad image'));
                img.onload = () => {
                    const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
                    const canvas = document.createElement('canvas');
                    canvas.width = Math.round(img.width * scale);
                    canvas.height = Math.round(img.height * scale);
                    const ctx = canvas.getContext('2d');
                    ctx.fillStyle = '#fff';
                    ctx.fillRect(0, 0, canvas.width, canvas.height);
                    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
                    resolve(canvas.toDataURL('image/jpeg', quality));
                };
                img.src = reader.result;
            };
            reader.readAsDataURL(file);
        });
    }

    // ---------- default content (то, что сейчас захардкожено на главной) ----------
    const DEFAULT_BANNERS = [
        { id: 1, title: 'New Collection 2026', subtitle: 'Discover the latest luxury trends', image: 'https://images.unsplash.com/photo-1558769132-cb1aea458c5e?auto=format&q=75&w=1600' },
        { id: 2, title: 'Exclusive Brands', subtitle: 'Gucci, Balenciaga, Chanel and more', image: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&q=75&w=1600' },
        { id: 3, title: 'Premium Quality', subtitle: 'Handcrafted luxury items', image: 'https://images.unsplash.com/photo-1445205170230-053b83016050?auto=format&q=75&w=1600' },
        { id: 4, title: 'Limited Edition', subtitle: 'Rare pieces for collectors', image: 'https://images.unsplash.com/photo-1469334031218-e382a71b716b?auto=format&q=75&w=1600' }
    ];
    const DEFAULT_BRANDS = [
        { id: 1, name: 'Gucci', category: 'bags', image: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&q=75&w=400' },
        { id: 2, name: 'Balenciaga', category: 'shoes', image: 'https://images.unsplash.com/photo-1600185365926-3a2ce3cdb9eb?auto=format&q=75&w=400' },
        { id: 3, name: 'Chanel', category: 'clothing', image: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&q=75&w=400' },
        { id: 4, name: 'Louis Vuitton', category: 'bags', image: 'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&q=75&w=400' },
        { id: 5, name: 'Prada', category: 'accessories', image: 'https://images.unsplash.com/photo-1572635196237-14b3f281503f?auto=format&q=75&w=400' },
        { id: 6, name: 'Dior', category: 'bags', image: 'https://images.unsplash.com/photo-1566150905458-1bf1fc113f0d?auto=format&q=75&w=400' }
    ];
    const DEFAULT_HITS = Catalog.DEFAULT_HITS;

    // ---------- универсальный менеджер списка (добавить / изменить / удалить) ----------
    function createManager(cfg) {
        let items = loadList(cfg.key, cfg.defaults);
        let editingId = null;

        const form = $(cfg.form);
        const tbody = $(cfg.tbody);
        const card = form.closest('.admin-card');
        const heading = card.querySelector('h3');
        const addTitle = heading.textContent;
        const submitBtn = form.querySelector('button[type="submit"]');
        const addLabel = submitBtn.textContent;
        const cancelBtn = form.querySelector('.cancel-edit');
        const imageInput = form.querySelector('input[type="file"]'); // null у форм без картинки (Sales)

        function persist() {
            try {
                localStorage.setItem(cfg.key, JSON.stringify(items));
                return true;
            } catch (err) {
                alert('❌ Не удалось сохранить: память браузера заполнена. Удали что-нибудь ненужное или выбери картинку поменьше.');
                return false;
            }
        }

        function render() {
            if (!items.length) {
                tbody.innerHTML = `<tr><td colspan="${cfg.cols}" style="text-align:center;color:#888;padding:30px;">Пока пусто. Добавь первый элемент!</td></tr>`;
                return;
            }
            tbody.innerHTML = items.map(it => `
                <tr>
                    ${cfg.row(it)}
                    <td class="actions">
                        <button type="button" class="edit-btn" data-id="${escapeHtml(it.id)}">Edit</button>
                        <button type="button" class="delete-btn" data-id="${escapeHtml(it.id)}">Delete</button>
                    </td>
                </tr>`).join('');
        }

        function readField(f) {
            const el = $(f.id);
            if (f.type === 'checks') {
                return Array.from(el.querySelectorAll('input:checked')).map(i => i.value);
            }
            const v = el.value;
            if (f.type === 'number') return parseInt(v, 10);
            if (f.type === 'datetime') return v ? new Date(v).getTime() : NaN;
            if (f.type === 'list') return v.split(',').map(s => s.trim()).filter(Boolean);
            return v.trim();
        }

        function renderChecks(f, selected) {
            const chosen = new Set((selected || []).map(n => n.toLowerCase()));
            $(f.id).innerHTML = f.options().map(name =>
                `<label><input type="checkbox" value="${escapeHtml(name)}" ${chosen.has(name.toLowerCase()) ? 'checked' : ''}> ${escapeHtml(name)}</label>`
            ).join('');
        }

        function fillField(f, item) {
            const v = item[f.prop];
            if (f.type === 'checks') { renderChecks(f, v); return; }
            if (f.type === 'datetime') {
                const d = new Date(v);
                const pad = n => String(n).padStart(2, '0');
                $(f.id).value = isNaN(d) ? '' : `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
                return;
            }
            $(f.id).value = f.type === 'list' ? (v || []).join(', ') : (v ?? '');
        }

        // обновить список вариантов (например, после добавления нового товара), не теряя выбор
        function refreshChecks() {
            cfg.fields.filter(f => f.type === 'checks').forEach(f => renderChecks(f, readField(f)));
        }

        function stopEdit() {
            editingId = null;
            form.reset();
            if (imageInput) imageInput.required = true;
            submitBtn.textContent = addLabel;
            heading.textContent = addTitle;
            cancelBtn.style.display = 'none';
        }

        function startEdit(id) {
            const item = items.find(x => String(x.id) === id);
            if (!item) return;
            editingId = item.id;
            form.reset();
            cfg.fields.forEach(f => fillField(f, item));
            if (imageInput) imageInput.required = false;
            submitBtn.textContent = 'Save changes';
            heading.textContent = 'Edit: ' + (item[cfg.titleProp] || '');
            cancelBtn.style.display = 'block';
            card.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }

        form.addEventListener('submit', async (e) => {
            e.preventDefault();

            const values = {};
            cfg.fields.forEach(f => { values[f.prop] = readField(f); });

            const error = cfg.validate ? cfg.validate(values) : null;
            if (error) { alert(error); return; }

            const file = imageInput ? imageInput.files[0] : null;
            if (imageInput && editingId === null && !file) { alert('❌ Выбери картинку!'); return; }

            let image = null;
            if (file) {
                try {
                    image = await compressImage(file, cfg.imageMax, cfg.imageQuality);
                } catch (err) {
                    alert('❌ Ошибка чтения картинки');
                    return;
                }
            }

            const backup = JSON.stringify(items);
            const wasEditing = editingId !== null;

            if (wasEditing) {
                items = items.map(it => it.id === editingId
                    ? { ...it, ...values, ...(imageInput ? { image: image || it.image } : {}) }
                    : it);
            } else {
                items.push({ id: Date.now(), ...values, ...(imageInput ? { image } : {}) });
            }

            if (!persist()) {
                items = JSON.parse(backup);
                return;
            }

            alert(wasEditing ? '✅ Изменения сохранены!' : '✅ Добавлено!');
            stopEdit();
            render();
        });

        cancelBtn.addEventListener('click', stopEdit);

        tbody.addEventListener('click', (e) => {
            const btn = e.target.closest('button[data-id]');
            if (!btn) return;
            const id = btn.dataset.id;
            if (btn.classList.contains('edit-btn')) {
                startEdit(id);
            } else if (btn.classList.contains('delete-btn')) {
                if (!confirm('Delete?')) return;
                items = items.filter(x => String(x.id) !== id);
                if (editingId !== null && String(editingId) === id) stopEdit();
                persist();
                render();
            }
        });

        cfg.fields.filter(f => f.type === 'checks').forEach(f => renderChecks(f, []));
        render();

        // Возврат к стандартному содержимому (удаляет свои данные -> сайт показывает исходный HTML)
        return {
            refreshChecks,
            reset() {
                localStorage.removeItem(cfg.key);
                items = JSON.parse(JSON.stringify(cfg.defaults));
                stopEdit();
                render();
            }
        };
    }

    const thumb = it => `<td><img loading="lazy" decoding="async" src="${escapeHtml(it.image)}" alt=""></td>`;

    const managers = {};

    managers.products = createManager({
        key: 'allProducts', defaults: [], form: 'addProductForm', tbody: 'productsTableBody',
        cols: 5, titleProp: 'name', imageMax: 800, imageQuality: 0.8,
        fields: [
            { id: 'pName', prop: 'name' },
            { id: 'pPrice', prop: 'price', type: 'number' },
            { id: 'pCategory', prop: 'category' },
            { id: 'pBrand', prop: 'brand' },
            { id: 'pMaterial', prop: 'material' },
            { id: 'pColor', prop: 'color' },
            { id: 'pDesc', prop: 'description' },
            { id: 'pSizes', prop: 'sizes', type: 'list' }
        ],
        validate: v => {
            if (!v.name) return '❌ Введи название товара';
            if (!v.price || v.price <= 0) return '❌ Введи цену';
            if (!v.sizes.length) return '❌ Введи размеры через запятую (S, M, L)';
            return null;
        },
        row: it => `${thumb(it)}<td>${escapeHtml(it.name)}</td><td>${escapeHtml(it.category)}</td><td>$${Number(it.price).toLocaleString()}</td>`
    });

    managers.banners = createManager({
        key: 'homeBanners', defaults: DEFAULT_BANNERS, form: 'bannerForm', tbody: 'bannersTableBody',
        cols: 4, titleProp: 'title', imageMax: 1400, imageQuality: 0.75,
        fields: [
            { id: 'bTitle', prop: 'title' },
            { id: 'bSubtitle', prop: 'subtitle' }
        ],
        validate: v => v.title ? null : '❌ Введи заголовок баннера',
        row: it => `${thumb(it)}<td>${escapeHtml(it.title)}</td><td>${escapeHtml(it.subtitle)}</td>`
    });

    managers.brands = createManager({
        key: 'homeBrands', defaults: DEFAULT_BRANDS, form: 'brandForm', tbody: 'brandsTableBody',
        cols: 4, titleProp: 'name', imageMax: 500, imageQuality: 0.8,
        fields: [
            { id: 'brName', prop: 'name' },
            { id: 'brCategory', prop: 'category' }
        ],
        validate: v => v.name ? null : '❌ Введи название бренда',
        row: it => `${thumb(it)}<td>${escapeHtml(it.name)}</td><td>${escapeHtml(it.category)}</td>`
    });

    managers.hits = createManager({
        key: 'homeHits', defaults: DEFAULT_HITS, form: 'hitForm', tbody: 'hitsTableBody',
        cols: 5, titleProp: 'name', imageMax: 800, imageQuality: 0.8,
        fields: [
            { id: 'hName', prop: 'name' },
            { id: 'hPrice', prop: 'price', type: 'number' },
            { id: 'hCategory', prop: 'category' },
            { id: 'hBadge', prop: 'badge' },
            { id: 'hDesc', prop: 'description' },
            { id: 'hSizes', prop: 'sizes', type: 'list' }
        ],
        validate: v => {
            if (!v.name) return '❌ Введи название товара';
            if (!v.price || v.price <= 0) return '❌ Введи цену';
            return null;
        },
        row: it => `${thumb(it)}<td>${escapeHtml(it.name)}</td><td>${escapeHtml(it.badge || '—')}</td><td>$${Number(it.price).toLocaleString()}</td>`
    });

    managers.sales = createManager({
        key: 'sales', defaults: [], form: 'saleForm', tbody: 'salesTableBody',
        cols: 5, titleProp: 'title',
        fields: [
            { id: 'sTitle', prop: 'title' },
            { id: 'sDiscount', prop: 'discount', type: 'number' },
            { id: 'sEnd', prop: 'endTs', type: 'datetime' },
            { id: 'sProducts', prop: 'products', type: 'checks', options: () => Catalog.allNames() }
        ],
        validate: v => {
            if (!v.title) return '❌ Введи название акции';
            if (!v.discount || v.discount < 1 || v.discount > 90) return '❌ Скидка должна быть от 1 до 90%';
            if (isNaN(v.endTs) || v.endTs <= Date.now()) return '❌ Укажи дату окончания в будущем';
            if (!v.products.length) return '❌ Отметь хотя бы один товар';
            return null;
        },
        row: it => {
            const active = Number(it.endTs) > Date.now();
            return `<td>${escapeHtml(it.title)}</td>
                    <td>-${Number(it.discount)}%</td>
                    <td>${new Date(it.endTs).toLocaleString()}<br><span class="${active ? 'status-active' : 'status-ended'}">${active ? 'Active' : 'Ended'}</span></td>
                    <td>${(it.products || []).length}</td>`;
        }
    });

    // фильтр списка товаров в форме акции
    $('sFilter').addEventListener('input', e => {
        const q = e.target.value.trim().toLowerCase();
        document.querySelectorAll('#sProducts label').forEach(l => {
            l.style.display = l.textContent.toLowerCase().includes(q) ? '' : 'none';
        });
    });

    // Кнопки "вернуть по умолчанию"
    document.querySelectorAll('.reset-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            if (confirm('Вернуть стандартное содержимое? Твои изменения в этом разделе будут удалены.')) {
                managers[btn.dataset.reset].reset();
            }
        });
    });

    // Вкладки
    const tabs = document.querySelectorAll('.admin-tab');
    function showTab(name) {
        if (name === 'sales') managers.sales.refreshChecks(); // подтянуть новые товары в список
        tabs.forEach(t => t.classList.toggle('active', t.dataset.tab === name));
        document.querySelectorAll('.admin-panel').forEach(p => p.classList.toggle('active', p.id === 'tab-' + name));
        history.replaceState(null, '', '#' + name);
    }
    tabs.forEach(t => t.addEventListener('click', () => showTab(t.dataset.tab)));
    const startTab = location.hash.replace('#', '');
    if (document.getElementById('tab-' + startTab)) showTab(startTab);
}