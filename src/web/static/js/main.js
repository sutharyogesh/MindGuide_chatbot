// Main JavaScript functionality
class MindGuideApp {
    constructor() {
        this.currentTheme = localStorage.getItem('theme') || 'light';
        this.currentLanguage = localStorage.getItem('language') || 'en';
        this.init();
    }

    init() {
        this.setupTheme();
        this.setupLanguage();
        this.setupEventListeners();
        this.setupAOS();
        this.setupAccessibility();
    }

    // Theme Management
    setupTheme() {
        this.applyTheme(this.currentTheme);
        this.updateThemeToggle();
    }

    applyTheme(theme) {
        document.documentElement.setAttribute('data-theme', theme);
        localStorage.setItem('theme', theme);
        this.currentTheme = theme;
        
        // Update meta theme color
        const metaThemeColor = document.querySelector('meta[name="theme-color"]');
        if (metaThemeColor) {
            metaThemeColor.content = theme === 'dark' ? '#1f2937' : '#667eea';
        }
    }

    toggleTheme() {
        const newTheme = this.currentTheme === 'light' ? 'dark' : 'light';
        this.applyTheme(newTheme);
        this.updateThemeToggle();
        this.showToast(`Theme switched to ${newTheme} mode`, 'info');
    }

    updateThemeToggle() {
        const themeToggle = document.getElementById('theme-toggle');
        if (themeToggle) {
            const icon = themeToggle.querySelector('i');
            if (icon) {
                icon.className = this.currentTheme === 'light' ? 'fas fa-moon' : 'fas fa-sun';
            }
            themeToggle.setAttribute('aria-label', `Switch to ${this.currentTheme === 'light' ? 'dark' : 'light'} theme`);
        }
    }

    // Language Management
    setupLanguage() {
        this.updateLanguageDisplay();
    }

    setLanguage(language) {
        localStorage.setItem('language', language);
        this.currentLanguage = language;
        this.updateLanguageDisplay();
        this.translatePage();
    }

    updateLanguageDisplay() {
        const languageDisplay = document.getElementById('current-language');
        if (languageDisplay) {
            languageDisplay.textContent = this.getLanguageName(this.currentLanguage);
        }
    }

    getLanguageName(code) {
        const languages = {
            'en': 'English',
            'es': 'Español',
            'fr': 'Français',
            'de': 'Deutsch',
            'it': 'Italiano',
            'pt': 'Português',
            'ru': 'Русский',
            'zh': '中文',
            'ja': '日本語',
            'ar': 'العربية'
        };
        return languages[code] || code;
    }

    translatePage() {
        // This is a basic implementation - in a real app, you'd use a translation library
        const translations = this.getTranslations(this.currentLanguage);
        document.querySelectorAll('[data-translate]').forEach(element => {
            const key = element.getAttribute('data-translate');
            if (translations[key]) {
                element.textContent = translations[key];
            }
        });
    }

    getTranslations(language) {
        const translations = {
            'en': {
                'welcome': 'Welcome to MindGuide',
                'chat': 'Chat',
                'dashboard': 'Dashboard',
                'assessment': 'Assessment',
                'login': 'Login',
                'logout': 'Logout',
                'profile': 'Profile',
                'settings': 'Settings',
                'theme': 'Theme',
                'language': 'Language',
                'send': 'Send',
                'type_message': 'Type your message...',
                'crisis_help': 'If you\'re in crisis, please reach out for help immediately',
                'emergency': 'Emergency Help',
                'cancel': 'Cancel',
                'save': 'Save',
                'close': 'Close'
            },
            'es': {
                'welcome': 'Bienvenido a MindGuide',
                'chat': 'Chat',
                'dashboard': 'Panel',
                'assessment': 'Evaluación',
                'login': 'Iniciar sesión',
                'logout': 'Cerrar sesión',
                'profile': 'Perfil',
                'settings': 'Configuración',
                'theme': 'Tema',
                'language': 'Idioma',
                'send': 'Enviar',
                'type_message': 'Escribe tu mensaje...',
                'crisis_help': 'Si estás en crisis, por favor busca ayuda inmediatamente',
                'emergency': 'Ayuda de emergencia',
                'cancel': 'Cancelar',
                'save': 'Guardar',
                'close': 'Cerrar'
            }
        };
        return translations[language] || translations['en'];
    }

    // Event Listeners
    setupEventListeners() {
        // Theme toggle
        const themeToggle = document.getElementById('theme-toggle');
        if (themeToggle) {
            themeToggle.addEventListener('click', () => this.toggleTheme());
        }

        // Language selector
        const languageSelector = document.getElementById('language-selector');
        if (languageSelector) {
            languageSelector.addEventListener('change', (e) => this.setLanguage(e.target.value));
        }

        // Logout button
        const logoutBtn = document.getElementById('logout-btn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', () => this.logout());
        }

        // Crisis help button
        const crisisHelpBtn = document.getElementById('crisis-help-btn');
        if (crisisHelpBtn) {
            crisisHelpBtn.addEventListener('click', () => this.showCrisisModal());
        }

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => this.handleKeyboardShortcuts(e));

        // Window resize
        window.addEventListener('resize', () => this.handleResize());

        // Online/offline detection
        window.addEventListener('online', () => this.handleOnlineStatus(true));
        window.addEventListener('offline', () => this.handleOnlineStatus(false));
    }

    // AOS (Animate On Scroll) Setup
    setupAOS() {
        if (typeof AOS !== 'undefined') {
            AOS.init({
                duration: 800,
                easing: 'ease-in-out',
                once: true,
                offset: 100,
                delay: 100
            });
        }
    }

    // Accessibility
    setupAccessibility() {
        // Skip to main content link
        const skipLink = document.createElement('a');
        skipLink.href = '#main-content';
        skipLink.textContent = 'Skip to main content';
        skipLink.className = 'sr-only sr-only-focusable btn btn-primary';
        skipLink.style.cssText = `
            position: absolute;
            top: -40px;
            left: 6px;
            z-index: 1000;
            padding: 8px 16px;
            transition: top 0.3s;
        `;
        skipLink.addEventListener('focus', () => {
            skipLink.style.top = '6px';
        });
        skipLink.addEventListener('blur', () => {
            skipLink.style.top = '-40px';
        });
        document.body.insertBefore(skipLink, document.body.firstChild);

        // Focus management
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Tab') {
                document.body.classList.add('keyboard-navigation');
            }
        });

        document.addEventListener('mousedown', () => {
            document.body.classList.remove('keyboard-navigation');
        });

        // Add styles for keyboard navigation
        const style = document.createElement('style');
        style.textContent = `
            .keyboard-navigation *:focus {
                outline: 2px solid var(--primary-color) !important;
                outline-offset: 2px !important;
            }
            .sr-only {
                position: absolute;
                width: 1px;
                height: 1px;
                padding: 0;
                margin: -1px;
                overflow: hidden;
                clip: rect(0, 0, 0, 0);
                white-space: nowrap;
                border: 0;
            }
            .sr-only-focusable:focus {
                position: static;
                width: auto;
                height: auto;
                padding: inherit;
                margin: inherit;
                overflow: visible;
                clip: auto;
                white-space: normal;
            }
        `;
        document.head.appendChild(style);
    }

    // Authentication
    async checkAuth() {
        try {
            const token = localStorage.getItem('token');
            if (!token) return false;

            const response = await fetch('/api/check-auth', {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (response.ok) {
                const userData = await response.json();
                this.updateUserInterface(userData);
                return true;
            } else {
                this.logout();
                return false;
            }
        } catch (error) {
            console.error('Auth check failed:', error);
            return false;
        }
    }

    updateUserInterface(userData) {
        // Update user display name
        const userDisplay = document.getElementById('user-display');
        if (userDisplay) {
            userDisplay.textContent = userData.name || userData.email;
        }

        // Update user menu
        const userMenu = document.getElementById('user-menu');
        if (userMenu) {
            userMenu.style.display = 'block';
        }

        // Update login/logout buttons
        const loginBtn = document.getElementById('login-btn');
        const logoutBtn = document.getElementById('logout-btn');
        if (loginBtn) loginBtn.style.display = 'none';
        if (logoutBtn) logoutBtn.style.display = 'block';
    }

    logout() {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = '/login';
    }

    // Utility Functions
    showToast(message, type = 'info', duration = 3000) {
        // Create toast container if it doesn't exist
        let toastContainer = document.getElementById('toast-container');
        if (!toastContainer) {
            toastContainer = document.createElement('div');
            toastContainer.id = 'toast-container';
            toastContainer.className = 'toast-container position-fixed top-0 end-0 p-3';
            toastContainer.style.zIndex = '9999';
            document.body.appendChild(toastContainer);
        }

        const toastId = `toast-${Date.now()}`;
        const toast = document.createElement('div');
        toast.id = toastId;
        toast.className = `toast align-items-center text-white bg-${type} border-0`;
        toast.setAttribute('role', 'alert');
        toast.setAttribute('aria-live', 'assertive');
        toast.setAttribute('aria-atomic', 'true');
        
        toast.innerHTML = `
            <div class="d-flex">
                <div class="toast-body">
                    ${message}
                </div>
                <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast" aria-label="Close"></button>
            </div>
        `;

        toastContainer.appendChild(toast);

        // Show toast
        const bsToast = new bootstrap.Toast(toast, { delay: duration });
        bsToast.show();

        // Remove toast after hiding
        toast.addEventListener('hidden.bs.toast', () => {
            toast.remove();
        });
    }

    showCrisisModal() {
        const modal = new bootstrap.Modal(document.getElementById('crisis-modal'));
        modal.show();
    }

    handleKeyboardShortcuts(e) {
        // Ctrl/Cmd + / for theme toggle
        if ((e.ctrlKey || e.metaKey) && e.key === '/') {
            e.preventDefault();
            this.toggleTheme();
        }

        // Ctrl/Cmd + L for language selector
        if ((e.ctrlKey || e.metaKey) && e.key === 'l') {
            e.preventDefault();
            const languageSelector = document.getElementById('language-selector');
            if (languageSelector) {
                languageSelector.focus();
            }
        }

        // Escape to close modals
        if (e.key === 'Escape') {
            const openModals = document.querySelectorAll('.modal.show');
            openModals.forEach(modal => {
                const bsModal = bootstrap.Modal.getInstance(modal);
                if (bsModal) {
                    bsModal.hide();
                }
            });
        }
    }

    handleResize() {
        // Handle responsive behavior
        const width = window.innerWidth;
        const navbarCollapse = document.querySelector('.navbar-collapse');
        
        if (width >= 992 && navbarCollapse && navbarCollapse.classList.contains('show')) {
            // Bootstrap's navbar collapse breakpoint is 992px
            const bsCollapse = new bootstrap.Collapse(navbarCollapse, { toggle: false });
            bsCollapse.hide();
        }
    }

    handleOnlineStatus(isOnline) {
        const message = isOnline ? 'You are back online' : 'You are offline';
        const type = isOnline ? 'success' : 'warning';
        this.showToast(message, type, 2000);
    }

    // Crisis Resources
    getCrisisResources() {
        return [
            {
                name: "National Suicide Prevention Lifeline",
                phone: "988",
                description: "24/7 crisis support",
                url: "https://988lifeline.org/"
            },
            {
                name: "Crisis Text Line",
                phone: "741741",
                description: "Text HOME to 741741",
                url: "https://www.crisistextline.org/"
            },
            {
                name: "SAMHSA National Helpline",
                phone: "1-800-662-4357",
                description: "Treatment referral service",
                url: "https://www.samhsa.gov/find-help/national-helpline"
            },
            {
                name: "National Domestic Violence Hotline",
                phone: "1-800-799-7233",
                description: "24/7 confidential support",
                url: "https://www.thehotline.org/"
            }
        ];
    }

    // Data Export
    exportData(format = 'json') {
        const data = {
            exportDate: new Date().toISOString(),
            userData: this.getUserData(),
            chatHistory: this.getChatHistory(),
            moodData: this.getMoodData(),
            assessmentData: this.getAssessmentData()
        };

        let content, filename, mimeType;

        switch (format.toLowerCase()) {
            case 'csv':
                content = this.convertToCSV(data);
                filename = `mindguide-data-${new Date().toISOString().split('T')[0]}.csv`;
                mimeType = 'text/csv';
                break;
            case 'pdf':
                this.generatePDF(data);
                return;
            default:
                content = JSON.stringify(data, null, 2);
                filename = `mindguide-data-${new Date().toISOString().split('T')[0]}.json`;
                mimeType = 'application/json';
        }

        this.downloadFile(content, filename, mimeType);
    }

    downloadFile(content, filename, mimeType) {
        const blob = new Blob([content], { type: mimeType });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        this.showToast(`Data exported as ${filename.split('.').pop().toUpperCase()}`, 'success');
    }

    convertToCSV(data) {
        // Basic CSV conversion - implement based on your data structure
        const rows = [];
        rows.push(['Date', 'Type', 'Data']);
        
        // Add mood data
        if (data.moodData && Array.isArray(data.moodData)) {
            data.moodData.forEach(item => {
                rows.push([item.date, 'Mood', item.mood]);
            });
        }

        return rows.map(row => row.join(',')).join('\n');
    }

    generatePDF(data) {
        // This would require a PDF library like jsPDF
        // For now, show a message
        this.showToast('PDF export coming soon!', 'info');
    }

    // Data getters (implement based on your app)
    getUserData() {
        return JSON.parse(localStorage.getItem('user') || '{}');
    }

    getChatHistory() {
        return JSON.parse(localStorage.getItem('chatHistory') || '[]');
    }

    getMoodData() {
        return JSON.parse(localStorage.getItem('moodData') || '[]');
    }

    getAssessmentData() {
        return JSON.parse(localStorage.getItem('assessmentData') || '[]');
    }

    // Utility methods
    formatDate(date, format = 'full') {
        const d = new Date(date);
        const options = {
            full: { 
                weekday: 'long', 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            },
            date: { 
                year: 'numeric', 
                month: 'short', 
                day: 'numeric' 
            },
            time: { 
                hour: '2-digit', 
                minute: '2-digit' 
            }
        };
        
        return d.toLocaleDateString(this.currentLanguage, options[format]);
    }

    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }

    throttle(func, limit) {
        let inThrottle;
        return function() {
            const args = arguments;
            const context = this;
            if (!inThrottle) {
                func.apply(context, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        };
    }

    // Error handling
    handleError(error, context = '') {
        console.error(`Error in ${context}:`, error);
        this.showToast(`An error occurred: ${error.message || error}`, 'danger');
    }

    // Performance monitoring
    measurePerformance(name, fn) {
        const start = performance.now();
        const result = fn();
        const end = performance.now();
        console.log(`${name} took ${end - start} milliseconds`);
        return result;
    }
}

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.mindGuideApp = new MindGuideApp();
    
    // Add loading animation
    const loadingOverlay = document.createElement('div');
    loadingOverlay.id = 'loading-overlay';
    loadingOverlay.innerHTML = `
        <div class="loading-spinner">
            <div class="spinner-border text-primary" role="status">
                <span class="visually-hidden">Loading...</span>
            </div>
            <p class="mt-3">Loading MindGuide...</p>
        </div>
    `;
    loadingOverlay.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: var(--bg-color);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 9999;
        transition: opacity 0.3s ease;
    `;
    document.body.appendChild(loadingOverlay);

    // Hide loading overlay after page loads
    window.addEventListener('load', () => {
        setTimeout(() => {
            loadingOverlay.style.opacity = '0';
            setTimeout(() => {
                loadingOverlay.remove();
            }, 300);
        }, 500);
    });
});

// Global utility functions
window.showToast = function(message, type = 'info', duration = 3000) {
    if (window.mindGuideApp) {
        window.mindGuideApp.showToast(message, type, duration);
    }
};

window.exportData = function(format = 'json') {
    if (window.mindGuideApp) {
        window.mindGuideApp.exportData(format);
    }
};

window.formatDate = function(date, format = 'full') {
    if (window.mindGuideApp) {
        return window.mindGuideApp.formatDate(date, format);
    }
    return new Date(date).toLocaleDateString();
};