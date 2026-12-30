// ===== THEME: переключатель светлой / тёмной темы =====
// Подключается в <head> СИНХРОННО, чтобы тема применялась до отрисовки (без "вспышки" белого).
(function () {
    var KEY = 'theme';

    function saved() {
        try { return localStorage.getItem(KEY); } catch (e) { return null; }
    }
    function isDark() {
        return document.documentElement.getAttribute('data-theme') === 'dark';
    }
    function apply(theme) {
        document.documentElement.setAttribute('data-theme', theme === 'dark' ? 'dark' : 'light');
    }
    function syncSwitches() {
        document.querySelectorAll('.theme-toggle').forEach(function (btn) {
            btn.textContent = isDark() ? '☀️' : '🌙';
            btn.setAttribute('aria-label', isDark() ? 'Light theme' : 'Dark theme');
        });
    }
    function set(theme) {
        try { localStorage.setItem(KEY, theme); } catch (e) { /* ignore */ }
        apply(theme);
        syncSwitches();
    }

    var media = window.matchMedia('(prefers-color-scheme: dark)');
    // выбор кнопкой важнее, иначе берём тему устройства
    function current(choice) {
        return choice || (media.matches ? 'dark' : 'light');
    }

    apply(current(saved()));
    media.addEventListener('change', function () {
        if (!saved()) { apply(current()); syncSwitches(); }
    });

    // тема меняется сразу во всех открытых вкладках
    window.addEventListener('storage', function (e) {
        if (e.key === KEY) { apply(current(e.newValue)); syncSwitches(); }
    });

    document.addEventListener('DOMContentLoaded', function () {
        var menu = document.querySelector('.nav-menu');
        if (!menu) return;
        var li = document.createElement('li');
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'theme-toggle';
        btn.addEventListener('click', function () { set(isDark() ? 'light' : 'dark'); });
        li.appendChild(btn);
        menu.appendChild(li);
        syncSwitches();
    });

    window.Theme = { set: set, isDark: isDark, toggle: function () { set(isDark() ? 'light' : 'dark'); } };
})();
// картинки нельзя перетаскивать
document.addEventListener('dragstart', function (e) {
    if (e.target.tagName === 'IMG') e.preventDefault();
});
