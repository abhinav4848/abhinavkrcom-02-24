const linksEl = document.getElementById('links');
const viewer = document.getElementById('viewer');
const search = document.getElementById('search');
const status = document.getElementById('status');
const openPage = document.getElementById('openPage');
const viewerHint = document.getElementById('viewerHint');
let currentViewedUrl = '';

function selectPage(url) {
    currentViewedUrl = url;
    openPage.href = url;
    openPage.hidden = false;
}

let conditions = window.CONDITIONS || [];

async function loadConditions(condition) {
    try {
        const res = await fetch(condition);
        if (!res.ok) throw new Error('Failed to load JSON');
        conditions = await res.json();
        if (!Array.isArray(conditions)) throw new Error('Invalid condition list');
        console.log(`Loaded ${conditions.length} conditions`);
        renderLinks(condition, search.value);
    } catch (err) {
        status.textContent = 'The condition list could not be loaded. Please reload this page to try again.';
        console.error(err);
    }
}

function renderLinks(condition, filter = '') {
    linksEl.innerHTML = '';
    const matches = conditions.filter(c => c.name.toLowerCase().includes(filter.toLowerCase()));
    status.textContent = matches.length ? `${matches.length} conditions` : 'No matching conditions.';
    matches.forEach(c => {
            const li = document.createElement('li');
            const a = document.createElement('a');
            a.textContent = c.name;

            // For PCDS conditions, load in embedded viewer
            if (condition === 'url_list/pcds_conditions.json') {
                a.href = c.url;
                a.onclick = event => {
                    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
                    event.preventDefault();
                    viewer.src = c.url;
                    viewerHint.hidden = true;
                    selectPage(c.url);
                };
            }

            // For NHS conditions, open in new tab with text highlight
            // as it doesn't work in embedded viewer due to X-Frame-Options
            if (condition === 'url_list/nhs_conditions.json') {
                const textToHighlight = '999';
                const finalUrl = `${c.url}#:~:text=${encodeURIComponent(textToHighlight)}`;
                a.href = finalUrl;
                a.target = '_blank';
                a.rel = 'noopener noreferrer';

                // update button ONLY on click
                a.onclick = () => {
                    selectPage(finalUrl);
                };
            }

            a.title = c.url + (c.last_updated ? ' (Last updated: ' + c.last_updated + ')' : '');
            li.appendChild(a);
            linksEl.appendChild(li);
        });
}

// Function to get query parameters from URL
function getQueryParam(param) {
    const urlParams = new URLSearchParams(window.location.search);
    return urlParams.get(param);
}

// Determine which JSON file to load based on `s` parameter
const s = getQueryParam('s'); // will be '1', '2', or null

let what_to_load = '';
if (s === '1') {
    what_to_load = 'url_list/nhs_conditions.json';
} else if (s === '2') {
    what_to_load = 'url_list/pcds_conditions.json';
} else {
    console.warn('Unknown or missing s parameter, loading default conditions');
    what_to_load = 'url_list/pcds_conditions.json'; // default
}

// Filter links as user types
// Everytime the input changes, re-render the links with the filter applied
search.addEventListener('input', e => {
    clearBtn.style.display = e.target.value ? 'block' : 'none';
    renderLinks(what_to_load, e.target.value);
});

// Initial load of conditions
loadConditions(what_to_load);


// js to hide or show the sidebar
const sidebar = document.getElementById('sidebar');
const toggleBtn = document.getElementById('sidebarToggle');

toggleBtn.addEventListener('click', () => {
    sidebar.classList.toggle('closed');
});

// Optional: close sidebar when a link is clicked (mobile UX)
sidebar.addEventListener('click', e => {
    if (e.target.tagName === 'A' && window.innerWidth <= 768) {
        sidebar.classList.add('closed');
    }
});

// manage clear button for search input
const clearBtn = document.getElementById('clearSearch');

clearBtn.addEventListener('click', () => {
    search.value = '';
    clearBtn.style.display = 'none';
    renderLinks(what_to_load);
    search.focus();
});

// one touch copy
const copyBtn = document.getElementById('copyUrl');
copyBtn.addEventListener('click', async () => {
    if (!currentViewedUrl) {
        alert('No page loaded yet');
        return;
    }

    try {
        await navigator.clipboard.writeText(currentViewedUrl);
        copyBtn.textContent = 'Copied!';
        setTimeout(() => copyBtn.textContent = 'Copy link', 1200);
    } catch {
        alert('Copy failed');
    }
});
