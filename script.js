// ========================================
// Theme Toggle Functionality
// ========================================

/**
 * Initializes theme based on user preference or system setting
 * Saves preference to localStorage for persistence
 */
function initTheme() {
    const savedTheme = localStorage.getItem('theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    
    // Use saved preference, otherwise use system preference
    const theme = savedTheme || (prefersDark ? 'dark' : 'light');
    document.documentElement.setAttribute('data-theme', theme);
    updateThemeIcon(theme);
}

/**
 * Updates the theme toggle button icon
 */
function updateThemeIcon(theme) {
    const toggleBtn = document.getElementById('theme-toggle');
    if (toggleBtn) {
        toggleBtn.textContent = theme === 'dark' ? '☀️' : '🌙';
    }
}

/**
 * Toggles between light and dark theme
 */
function toggleTheme() {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
    updateThemeIcon(newTheme);
}

// Attach event listener to theme toggle button
document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    
    const toggleBtn = document.getElementById('theme-toggle');
    if (toggleBtn) {
        toggleBtn.addEventListener('click', toggleTheme);
    }
});

// ========================================
// PDF Reader Page Functionality
// ========================================

/**
 * Extracts URL parameter value
 * Example: ?book=books/sample.pdf returns "books/sample.pdf"
 */
function getUrlParameter(name) {
    const urlParams = new URLSearchParams(window.location.search);
    return urlParams.get(name);
}

/**
 * Extracts filename from path for display
 * Example: "books/sample.pdf" returns "sample.pdf"
 */
function getFilenameFromPath(path) {
    if (!path) return 'Unknown';
    return path.split('/').pop().replace('.pdf', '');
}

/**
 * Loads PDF into the viewer
 * Uses <object> tag with <iframe> fallback for maximum compatibility
 */
function loadPDF() {
    const bookPath = getUrlParameter('book');
    
    if (!bookPath) {
        alert('No book specified. Redirecting to library.');
        window.location.href = 'index.html';
        return;
    }
    
    // Update page title
    const bookTitle = getFilenameFromPath(bookPath);
    document.getElementById('book-title').textContent = bookTitle;
    document.title = bookTitle + ' - PDF Reader';
    
    // HIDE LOADING OVERLAY IMMEDIATELY
    // The pre-built viewer has its own loading bar, so we don't need yours to block the view.
    const loadingOverlay = document.getElementById('loading');
    if (loadingOverlay) {
        loadingOverlay.style.display = 'none';
    }
    
    // CONSTRUCT THE VIEWER URL
    // We are in root. The viewer is in 'web/viewer.html'.
    // The viewer needs to find the book relative to itself.
    // If bookPath is "books/sample.pdf", the viewer (inside 'web') needs "../books/sample.pdf"
    
    // Check if the path is absolute (http) or relative
    let finalPath = bookPath;
    if (!bookPath.startsWith('http') && !bookPath.startsWith('../')) {
        // Add '../' because the viewer is one folder deep
        finalPath = '../' + bookPath;
    }

    const iframe = document.getElementById('pdf-iframe');
    if (iframe) {
        // Point the iframe to the viewer and pass the file parameter
        iframe.src = 'web/viewer.html?file=' + encodeURIComponent(finalPath);
    }
}

// Initialize PDF reader if on reader page
if (window.location.pathname.includes('reader.html')) {
    document.addEventListener('DOMContentLoaded', loadPDF);
}

// ========================================
// Touch Gesture Support for Mobile
// ========================================

/**
 * Prevents double-tap zoom on mobile while allowing browser PDF controls
 * This improves UX without interfering with native PDF navigation
 */
if ('ontouchstart' in window) {
    let lastTouchEnd = 0;
    document.addEventListener('touchend', (e) => {
        const now = Date.now();
        if (now - lastTouchEnd <= 300) {
            e.preventDefault();
        }
        lastTouchEnd = now;
    }, false);
}

// ========================================
// Offline Support Detection (Optional)
// ========================================

/**
 * Monitors online/offline status
 * Useful for showing user connection state in poor connectivity environments
 */
window.addEventListener('online', () => {
    console.log('Connection restored');
});

window.addEventListener('offline', () => {
    console.log('Connection lost - PDFs will still work if already loaded');
});
