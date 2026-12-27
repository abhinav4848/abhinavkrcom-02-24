(() => {
    'use strict';

    function savePreference(key, value) {
        try {
            localStorage.setItem(key, value);
        } catch {
            // The controls also work when the browser disables storage.
        }
    }

    function initAppearance() {
        const root = document.documentElement;
        const themeButton = document.getElementById('theme-toggle');
        const themeColour = document.querySelector('meta[name="theme-color"]');
        const picker = document.getElementById('palette-picker');
        const trigger = picker.querySelector('summary');
        const choices = Array.from(picker.querySelectorAll('input[name="palette"]'));

        function syncTheme() {
            const dark = root.dataset.theme === 'dark';
            themeButton.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
            themeColour.content = getComputedStyle(root).getPropertyValue('--page').trim();
            const kitBrand = document.querySelector('.formkit-powered-by-convertkit');
            if (kitBrand) kitBrand.dataset.variant = dark ? 'light' : 'dark';
        }

        function applyPalette(choice) {
            choice.checked = true;
            root.dataset.palette = choice.value;
            const name = choice.labels[0].textContent.trim().replace('+', ' Plus');
            trigger.setAttribute('aria-label', 'Change accent colour, currently ' + name);
            syncTheme();
        }

        applyPalette(choices.find(choice => choice.value === root.dataset.palette) || choices[0]);
        themeButton.addEventListener('click', () => {
            root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
            savePreference('abhinavkr-theme', root.dataset.theme);
            syncTheme();
        });
        picker.addEventListener('change', event => {
            applyPalette(event.target);
            savePreference('abhinavkr-palette', event.target.value);
        });
        picker.addEventListener('keydown', event => {
            if (event.key === 'Escape' && picker.open) {
                picker.open = false;
                trigger.focus();
            }
        });

        function dismissPicker(event) {
            if (picker.open && !picker.contains(event.target)) picker.open = false;
        }
        document.addEventListener('click', dismissPicker);
        document.addEventListener('focusin', dismissPicker);
    }

    function initGallery() {
        const photo = document.getElementById('hero-photo');
        const caption = document.getElementById('photo-caption');
        const counter = document.getElementById('photo-index');
        const buttons = document.querySelectorAll('.photo-choice');

        buttons.forEach((button, index) => {
            button.addEventListener('click', () => {
                const entry = button.dataset;
                photo.src = entry.photo;
                photo.alt = entry.alt;
                photo.style.objectPosition = entry.position;
                caption.textContent = entry.caption;
                counter.textContent = String(index + 1).padStart(2, '0');
                buttons.forEach(choice => choice.setAttribute('aria-pressed', String(choice === button)));
            });
        });
    }

    function initNewsletter() {
        const newsletter = document.getElementById('newsletter');

        // Cached elements prevent repeat loads. A failed request may retry on reopening.
        function appendOnce(id, tag, attributes) {
            if (document.getElementById(id)) return;
            const element = document.createElement(tag);
            element.id = id;
            Object.assign(element, attributes);
            element.onerror = () => element.remove();
            document.head.append(element);
        }

        function loadKit() {
            if (!newsletter.open) return;
            appendOnce('kit-styles', 'link', { rel: 'stylesheet', href: 'css/formkit.css?v=2' });
            appendOnce('kit-script', 'script', { src: 'https://f.convertkit.com/ckjs/ck.5.js' });
        }

        newsletter.addEventListener('toggle', loadKit);
        loadKit();
    }

    function openLinkedSection() {
        const target = document.getElementById(location.hash.slice(1));
        if (target instanceof HTMLDetailsElement) target.open = true;
    }

    initAppearance();
    initGallery();
    initNewsletter();
    document.getElementById('current-year').textContent = new Date().getFullYear();
    if (location.hash) openLinkedSection();
})();
