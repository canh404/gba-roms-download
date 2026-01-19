// ===== Configuration =====
const CONFIG = {
    GAMES_PER_PAGE: 50,
    DATA_FILE: 'games.json',
    FALLBACK_FILES: ['gbaroms.json', 'backup-games.json'],
    RETRY_DELAY: 2000,
    MAX_RETRIES: 3
};

// ===== State =====
let allGames = [];
let filteredGames = [];
let displayedCount = 0;
let isLoading = false;
let currentView = 'grid'; // 'grid' or 'list'

// ===== Popular Games (prioritized in display) =====
const POPULAR_TITLES = [
    'pokemon emerald', 'pokemon fire red', 'pokemon leaf green',
    'pokemon ruby', 'pokemon sapphire', 'pokemon crystal',
    'pokemon gold', 'pokemon silver', 'pokemon yellow',
    'pokemon red', 'pokemon blue', 'super mario',
    'mario kart', 'zelda', 'metroid', 'kirby',
    'final fantasy', 'dragon ball', 'naruto', 'sonic'
];

// ===== DOM Elements =====
const elements = {
    gameList: document.getElementById('gameList'),
    searchInput: document.getElementById('searchInput'),
    platformFilter: document.getElementById('platformFilter'),
    regionFilter: document.getElementById('regionFilter'),
    loadMoreBtn: document.getElementById('loadMoreBtn'),
    loadingOverlay: document.getElementById('loadingOverlay'),
    errorMessage: document.getElementById('errorMessage'),
    viewToggle: document.getElementById('viewToggle')
};

// ===== Initialize =====
document.addEventListener('DOMContentLoaded', init);

async function init() {
    setupEventListeners();
    await loadGames();
}

// ===== Event Listeners =====
function setupEventListeners() {
    // Search with debounce
    let searchTimeout;
    elements.searchInput.addEventListener('input', (e) => {
        clearTimeout(searchTimeout);
        searchTimeout = setTimeout(() => {
            filterAndDisplayGames();
        }, 300);
    });

    // Filters
    elements.platformFilter.addEventListener('change', filterAndDisplayGames);
    elements.regionFilter.addEventListener('change', filterAndDisplayGames);

    // Load More
    elements.loadMoreBtn.addEventListener('click', loadMoreGames);

    // View Toggle
    elements.viewToggle.addEventListener('click', toggleView);

    // Prevent context menu on game cards (for mobile)
    elements.gameList.addEventListener('contextmenu', (e) => e.preventDefault());

    // Network status
    window.addEventListener('online', () => {
        if (allGames.length === 0) loadGames();
    });
}

// ===== Load Games Data =====
async function loadGames() {
    isLoading = true;
    showLoading(true);

    const files = [CONFIG.DATA_FILE, ...CONFIG.FALLBACK_FILES];

    for (const file of files) {
        try {
            const response = await fetchWithRetry(file);
            if (response.ok) {
                const data = await response.json();
                allGames = processGames(data);
                console.log(`Loaded ${allGames.length} games from ${file}`);
                filterAndDisplayGames();
                showLoading(false);
                isLoading = false;
                return;
            }
        } catch (error) {
            console.warn(`Failed to load ${file}:`, error);
        }
    }

    // All files failed
    showError(true);
    showLoading(false);
    isLoading = false;
}

async function fetchWithRetry(url, retries = CONFIG.MAX_RETRIES) {
    for (let i = 0; i < retries; i++) {
        try {
            const response = await fetch(url);
            if (response.ok) return response;
        } catch (error) {
            if (i < retries - 1) {
                await new Promise(resolve => setTimeout(resolve, CONFIG.RETRY_DELAY));
            }
        }
    }
    throw new Error(`Failed to fetch ${url} after ${retries} retries`);
}

// ===== Process Games Data =====
function processGames(data) {
    // Handle both array and object with games property
    const games = Array.isArray(data) ? data : (data.games || []);

    return games
        .filter(game => game && game.title && game.download_link)
        .map((game, index) => ({
            id: game.id || index,
            title: game.title || 'Unknown Game',
            download_link: game.download_link,
            thumbnail: game.thumbnail || null,
            platform: game.platform || 'Unknown',
            region: game.region || 'Unknown',
            version: game.version || '',
            date: game.date || '',
            isPopular: isPopularGame(game.title)
        }))
        .sort((a, b) => {
            // Popular games first
            if (a.isPopular && !b.isPopular) return -1;
            if (!a.isPopular && b.isPopular) return 1;
            // Then by title
            return a.title.localeCompare(b.title);
        });
}

function isPopularGame(title) {
    if (!title) return false;
    const lowerTitle = title.toLowerCase();
    return POPULAR_TITLES.some(popular => lowerTitle.includes(popular));
}

// ===== Filter & Display =====
function filterAndDisplayGames() {
    const searchTerm = elements.searchInput.value.toLowerCase().trim();
    const platform = elements.platformFilter.value;
    const region = elements.regionFilter.value;

    filteredGames = allGames.filter(game => {
        const matchesSearch = !searchTerm ||
            game.title.toLowerCase().includes(searchTerm);
        const matchesPlatform = !platform ||
            game.platform === platform;
        const matchesRegion = !region ||
            game.region === region;

        return matchesSearch && matchesPlatform && matchesRegion;
    });

    displayedCount = 0;
    elements.gameList.innerHTML = '';
    displayGames(CONFIG.GAMES_PER_PAGE);
    updateLoadMoreButton();
}

function displayGames(count) {
    const startIndex = displayedCount;
    const endIndex = Math.min(startIndex + count, filteredGames.length);

    const fragment = document.createDocumentFragment();

    for (let i = startIndex; i < endIndex; i++) {
        const game = filteredGames[i];
        const card = createGameCard(game);
        fragment.appendChild(card);
    }

    elements.gameList.appendChild(fragment);
    displayedCount = endIndex;
    updateLoadMoreButton();
}

function loadMoreGames() {
    displayGames(CONFIG.GAMES_PER_PAGE);
}

// ===== Create Game Card =====
function createGameCard(game) {
    const card = document.createElement('div');
    card.className = 'game-card';
    card.dataset.id = game.id;

    const isDownloaded = checkIfDownloaded(game.download_link);

    card.innerHTML = `
        <div class="game-image-container">
            ${game.thumbnail
                ? `<img class="game-image" src="${game.thumbnail}" alt="${game.title}" loading="lazy" onerror="this.parentElement.innerHTML='<div class=\\'game-image-placeholder\\'>No Image</div>'">`
                : '<div class="game-image-placeholder">No Image</div>'
            }
            ${game.isPopular ? '<span class="popular-badge">Popular</span>' : ''}
            ${isDownloaded ? '<span class="downloaded-badge">Downloaded</span>' : ''}
        </div>
        <div class="game-info">
            <h3 class="game-title">${escapeHtml(game.title)}</h3>
            ${game.version ? `<p class="game-meta">Version: ${escapeHtml(game.version)}</p>` : ''}
            <span class="game-platform">${escapeHtml(game.platform)}</span>
            <a href="${game.download_link}"
               class="download-btn ${isDownloaded ? 'downloaded' : ''}"
               onclick="handleDownload(event, '${game.download_link}')"
               download>
                ${isDownloaded ? 'Downloaded' : 'Download'}
            </a>
        </div>
    `;

    return card;
}

// ===== Download Handling =====
function handleDownload(event, downloadLink) {
    // Don't prevent default - let the download happen
    saveDownloadedGame(downloadLink);

    // Update the button
    const btn = event.target;
    btn.classList.add('downloaded');
    btn.textContent = 'Downloaded';

    // Add downloaded badge to card
    const card = btn.closest('.game-card');
    if (card && !card.querySelector('.downloaded-badge')) {
        const imageContainer = card.querySelector('.game-image-container');
        const badge = document.createElement('span');
        badge.className = 'downloaded-badge';
        badge.textContent = 'Downloaded';
        imageContainer.appendChild(badge);
    }
}

// ===== Session Storage for Downloads =====
function saveDownloadedGame(downloadLink) {
    try {
        const downloaded = JSON.parse(sessionStorage.getItem('downloadedGames') || '[]');
        if (!downloaded.includes(downloadLink)) {
            downloaded.push(downloadLink);
            sessionStorage.setItem('downloadedGames', JSON.stringify(downloaded));
        }
    } catch (e) {
        console.warn('Failed to save download status:', e);
    }
}

function checkIfDownloaded(downloadLink) {
    try {
        const downloaded = JSON.parse(sessionStorage.getItem('downloadedGames') || '[]');
        return downloaded.includes(downloadLink);
    } catch (e) {
        return false;
    }
}

// ===== View Toggle =====
function toggleView() {
    currentView = currentView === 'grid' ? 'list' : 'grid';
    elements.gameList.className = `game-list ${currentView}`;
    elements.viewToggle.innerHTML = currentView === 'grid'
        ? '<span class="grid-icon">&#9783;</span>'
        : '<span class="list-icon">&#9776;</span>';
}

// ===== UI Helpers =====
function showLoading(show) {
    if (show) {
        elements.loadingOverlay.classList.remove('hidden');
    } else {
        elements.loadingOverlay.classList.add('hidden');
    }
}

function showError(show) {
    elements.errorMessage.style.display = show ? 'block' : 'none';
}

function updateLoadMoreButton() {
    const hasMore = displayedCount < filteredGames.length;
    elements.loadMoreBtn.style.display = hasMore ? 'block' : 'none';

    if (filteredGames.length === 0 && allGames.length > 0) {
        elements.gameList.innerHTML = '<div class="no-results">No games found matching your search.</div>';
    }
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// ===== Expose handleDownload globally =====
window.handleDownload = handleDownload;
