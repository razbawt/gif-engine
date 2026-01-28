// Raz's AI GIF Engine - Main JavaScript
class GIFEngine {
    constructor() {
        // API Configuration
        this.apis = {
            tenor: {
                key: 'LIVE-GIF-SEARCH-ENGINE', // Replace with actual Tenor API key
                baseUrl: 'https://tenor.googleapis.com/v2/search'
            },
            giphy: {
                key: 'LIVE-GIF-SEARCH-ENGINE', // Replace with actual Giphy API key  
                baseUrl: 'https://api.giphy.com/v1/gifs/search'
            }
        };

        // State management
        this.state = {
            currentQuery: '',
            results: [],
            offset: 0,
            isLoading: false,
            isPremium: false,
            usageCount: this.getUsageCount(),
            usageLimit: 10,
            searchHistory: []
        };

        // Stripe configuration
        this.stripe = Stripe('pk_live_your_stripe_publishable_key'); // Replace with actual Stripe key

        // Initialize the application
        this.init();
    }

    init() {
        this.bindEvents();
        this.updateUsageDisplay();
        this.checkPremiumStatus();
        this.loadSearchHistory();
    }

    bindEvents() {
        // Search functionality
        document.getElementById('search-input').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.handleSearch();
        });
        
        document.getElementById('search-btn').addEventListener('click', () => this.handleSearch());
        
        // Modal events
        document.getElementById('upgrade-btn').addEventListener('click', () => this.showPremiumModal());
        document.getElementById('upgrade-modal-btn').addEventListener('click', () => this.showPremiumModal());
        document.getElementById('close-modal').addEventListener('click', () => this.hideModal('limit-modal'));
        document.getElementById('close-premium-modal').addEventListener('click', () => this.hideModal('premium-modal'));
        
        // Other controls
        document.getElementById('clear-results').addEventListener('click', () => this.clearResults());
        document.getElementById('load-more').addEventListener('click', () => this.loadMore());

        // Click outside modal to close
        document.querySelectorAll('.modal').forEach(modal => {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    this.hideModal(modal.id);
                }
            });
        });
    }

    async handleSearch() {
        const query = document.getElementById('search-input').value.trim();
        if (!query) {
            this.showToast('Please enter a search term!', 'warning');
            return;
        }

        // Check usage limits for free users
        if (!this.state.isPremium && this.state.usageCount >= this.state.usageLimit) {
            this.showModal('limit-modal');
            return;
        }

        this.state.currentQuery = query;
        this.state.offset = 0;
        this.state.results = [];

        await this.performSearch();
    }

    async performSearch() {
        this.setLoading(true);
        
        try {
            const apiSelector = document.getElementById('api-selector').value;
            const hqOnly = document.getElementById('hq-only').checked;
            const safeSearch = document.getElementById('safe-search').checked;
            const category = document.getElementById('category-filter').value;

            let results = [];

            // Search APIs based on selection
            if (apiSelector === 'both' || apiSelector === 'tenor') {
                const tenorResults = await this.searchTenor(this.state.currentQuery, {
                    hq: hqOnly,
                    safesearch: safeSearch,
                    category,
                    pos: this.state.offset
                });
                results = results.concat(tenorResults);
            }

            if (apiSelector === 'both' || apiSelector === 'giphy') {
                const giphyResults = await this.searchGiphy(this.state.currentQuery, {
                    rating: safeSearch ? 'pg' : 'r',
                    offset: this.state.offset
                });
                results = results.concat(giphyResults);
            }

            // Shuffle and limit results
            results = this.shuffleArray(results).slice(0, 20);

            this.state.results = this.state.results.concat(results);
            this.displayResults();

            // Update usage count for free users
            if (!this.state.isPremium) {
                this.state.usageCount++;
                this.saveUsageCount();
                this.updateUsageDisplay();
            }

            // Add to search history
            this.addToSearchHistory(this.state.currentQuery);

        } catch (error) {
            console.error('Search error:', error);
            this.showToast('Search failed. Please try again.', 'error');
        } finally {
            this.setLoading(false);
        }
    }

    async searchTenor(query, options = {}) {
        try {
            const params = new URLSearchParams({
                q: query,
                key: this.apis.tenor.key,
                limit: 10,
                pos: options.pos || 0,
                contentfilter: options.safesearch ? 'high' : 'medium',
                media_filter: 'gif'
            });

            const response = await fetch(`${this.apis.tenor.baseUrl}?${params}`);
            
            if (!response.ok) {
                throw new Error(`Tenor API error: ${response.status}`);
            }
            
            const data = await response.json();
            
            return data.results.map(gif => ({
                id: gif.id,
                title: gif.content_description || query,
                url: gif.media_formats.gif.url,
                preview: gif.media_formats.tinygif?.url || gif.media_formats.gif.url,
                width: gif.media_formats.gif.dims[0],
                height: gif.media_formats.gif.dims[1],
                source: 'tenor'
            }));
        } catch (error) {
            console.error('Tenor search error:', error);
            return [];
        }
    }

    async searchGiphy(query, options = {}) {
        try {
            const params = new URLSearchParams({
                q: query,
                api_key: this.apis.giphy.key,
                limit: 10,
                offset: options.offset || 0,
                rating: options.rating || 'pg',
                lang: 'en'
            });

            const response = await fetch(`${this.apis.giphy.baseUrl}?${params}`);
            
            if (!response.ok) {
                throw new Error(`Giphy API error: ${response.status}`);
            }
            
            const data = await response.json();
            
            return data.data.map(gif => ({
                id: gif.id,
                title: gif.title || query,
                url: gif.images.original.url,
                preview: gif.images.fixed_height_small.url,
                width: parseInt(gif.images.original.width),
                height: parseInt(gif.images.original.height),
                source: 'giphy'
            }));
        } catch (error) {
            console.error('Giphy search error:', error);
            return [];
        }
    }

    displayResults() {
        const grid = document.getElementById('results-grid');
        const resultsTitle = document.getElementById('results-title');
        const clearButton = document.getElementById('clear-results');
        const loadMoreButton = document.getElementById('load-more');

        if (this.state.results.length === 0) {
            resultsTitle.textContent = `No GIFs found for "${this.state.currentQuery}"`;
            grid.innerHTML = '<div style="text-align: center; padding: 40px; color: #666;">Try a different search term!</div>';
            clearButton.style.display = 'none';
            loadMoreButton.style.display = 'none';
            return;
        }

        resultsTitle.textContent = `Found ${this.state.results.length} GIFs for "${this.state.currentQuery}"`;
        clearButton.style.display = 'block';
        loadMoreButton.style.display = 'block';

        // Clear previous results if this is a new search
        if (this.state.offset === 0) {
            grid.innerHTML = '';
        }

        this.state.results.forEach((gif, index) => {
            const gifElement = this.createGifElement(gif, index);
            grid.appendChild(gifElement);
        });
    }

    createGifElement(gif, index) {
        const div = document.createElement('div');
        div.className = 'gif-item fade-in';
        
        div.innerHTML = `
            <img src="${gif.preview}" alt="${gif.title}" loading="lazy" />
            <div class="gif-overlay">
                <div class="gif-actions">
                    <button class="gif-action" onclick="gifEngine.copyToClipboard('${gif.url}')" title="Copy to Clipboard">
                        <i class="fas fa-copy"></i>
                    </button>
                    <button class="gif-action" onclick="gifEngine.downloadGif('${gif.url}', '${gif.title}')" title="Download">
                        <i class="fas fa-download"></i>
                    </button>
                    <button class="gif-action" onclick="gifEngine.shareGif('${gif.url}')" title="Share">
                        <i class="fas fa-share"></i>
                    </button>
                </div>
            </div>
            <div class="gif-info">
                <div>${gif.title}</div>
                <div style="font-size: 0.8em; opacity: 0.7;">${gif.source.toUpperCase()} • ${gif.width}×${gif.height}</div>
            </div>
        `;

        return div;
    }

    async copyToClipboard(url) {
        try {
            // Method 1: Try to copy the image directly
            const response = await fetch(url);
            const blob = await response.blob();
            
            if (navigator.clipboard && window.ClipboardItem) {
                const item = new ClipboardItem({ [blob.type]: blob });
                await navigator.clipboard.write([item]);
                this.showToast('GIF copied to clipboard!', 'success');
            } else {
                // Fallback: copy URL
                await navigator.clipboard.writeText(url);
                this.showToast('GIF URL copied to clipboard!', 'success');
            }
        } catch (error) {
            console.error('Copy failed:', error);
            // Ultimate fallback
            try {
                await navigator.clipboard.writeText(url);
                this.showToast('GIF URL copied to clipboard!', 'success');
            } catch (fallbackError) {
                this.showToast('Copy failed. Try right-clicking the GIF.', 'error');
            }
        }
    }

    downloadGif(url, title) {
        const link = document.createElement('a');
        link.href = url;
        link.download = `${title.replace(/[^a-zA-Z0-9]/g, '_')}.gif`;
        link.target = '_blank';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        this.showToast('Download started!', 'success');
    }

    shareGif(url) {
        if (navigator.share) {
            navigator.share({
                title: 'Check out this GIF!',
                url: url
            });
        } else {
            this.copyToClipboard(url);
            this.showToast('GIF URL copied for sharing!', 'success');
        }
    }

    async loadMore() {
        this.state.offset += 20;
        await this.performSearch();
    }

    clearResults() {
        this.state.results = [];
        this.state.offset = 0;
        document.getElementById('results-grid').innerHTML = '';
        document.getElementById('results-title').textContent = 'Ready to search for GIFs!';
        document.getElementById('clear-results').style.display = 'none';
        document.getElementById('load-more').style.display = 'none';
    }

    setLoading(isLoading) {
        this.state.isLoading = isLoading;
        const loading = document.getElementById('loading');
        const searchBtn = document.getElementById('search-btn');

        if (isLoading) {
            loading.style.display = 'block';
            searchBtn.disabled = true;
            searchBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Searching...';
        } else {
            loading.style.display = 'none';
            searchBtn.disabled = false;
            searchBtn.innerHTML = '<i class="fas fa-search"></i> Search';
        }
    }

    showModal(modalId) {
        document.getElementById(modalId).classList.add('active');
    }

    hideModal(modalId) {
        document.getElementById(modalId).classList.remove('active');
    }

    showPremiumModal() {
        this.showModal('premium-modal');
        this.initializeStripe();
    }

    async initializeStripe() {
        // Initialize Stripe checkout
        const checkoutButton = document.getElementById('stripe-checkout');
        checkoutButton.innerHTML = `
            <button class="premium-btn" id="stripe-pay-btn">
                <i class="fas fa-credit-card"></i> Subscribe Now
            </button>
        `;

        document.getElementById('stripe-pay-btn').addEventListener('click', async () => {
            try {
                const { error } = await this.stripe.redirectToCheckout({
                    lineItems: [{
                        price: 'price_premium_subscription', // Replace with actual Stripe price ID
                        quantity: 1,
                    }],
                    mode: 'subscription',
                    successUrl: window.location.origin + '?success=true',
                    cancelUrl: window.location.origin + '?canceled=true',
                });

                if (error) {
                    this.showToast('Payment failed. Please try again.', 'error');
                }
            } catch (error) {
                console.error('Stripe error:', error);
                this.showToast('Payment system error. Please try again.', 'error');
            }
        });
    }

    checkPremiumStatus() {
        // Check if user is premium (you'd implement this based on your backend)
        const urlParams = new URLSearchParams(window.location.search);
        if (urlParams.get('success') === 'true') {
            this.state.isPremium = true;
            localStorage.setItem('isPremium', 'true');
            this.showToast('Welcome to Premium! Enjoy unlimited searches!', 'success');
            this.updateUsageDisplay();
        }

        // Check stored premium status
        if (localStorage.getItem('isPremium') === 'true') {
            this.state.isPremium = true;
            this.updateUsageDisplay();
        }
    }

    updateUsageDisplay() {
        const usageCount = document.getElementById('usage-count');
        const usageLimit = document.getElementById('usage-limit');
        const upgradeBtn = document.getElementById('upgrade-btn');

        if (this.state.isPremium) {
            usageCount.textContent = '∞';
            usageLimit.textContent = '∞';
            upgradeBtn.innerHTML = '<i class="fas fa-crown"></i> Premium Active';
            upgradeBtn.style.background = 'linear-gradient(45deg, #2ecc71, #27ae60)';
        } else {
            usageCount.textContent = this.state.usageCount;
            usageLimit.textContent = this.state.usageLimit;
        }
    }

    getUsageCount() {
        const today = new Date().toDateString();
        const stored = localStorage.getItem('gifSearchUsage');
        if (stored) {
            const data = JSON.parse(stored);
            if (data.date === today) {
                return data.count;
            }
        }
        return 0;
    }

    saveUsageCount() {
        const today = new Date().toDateString();
        localStorage.setItem('gifSearchUsage', JSON.stringify({
            date: today,
            count: this.state.usageCount
        }));
    }

    addToSearchHistory(query) {
        if (!this.state.searchHistory.includes(query)) {
            this.state.searchHistory.unshift(query);
            this.state.searchHistory = this.state.searchHistory.slice(0, 10); // Keep last 10
            localStorage.setItem('gifSearchHistory', JSON.stringify(this.state.searchHistory));
        }
    }

    loadSearchHistory() {
        const stored = localStorage.getItem('gifSearchHistory');
        if (stored) {
            this.state.searchHistory = JSON.parse(stored);
        }
    }

    shuffleArray(array) {
        const shuffled = [...array];
        for (let i = shuffled.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
        }
        return shuffled;
    }

    showToast(message, type = 'info') {
        const toast = document.getElementById('toast');
        toast.textContent = message;
        toast.className = `toast ${type}`;
        toast.classList.add('show');

        setTimeout(() => {
            toast.classList.remove('show');
        }, 3000);
    }
}

// Initialize the GIF Engine when page loads
let gifEngine;
document.addEventListener('DOMContentLoaded', () => {
    gifEngine = new GIFEngine();
});

// Service Worker for offline functionality (optional)
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js')
            .then((registration) => {
                console.log('SW registered: ', registration);
            })
            .catch((registrationError) => {
                console.log('SW registration failed: ', registrationError);
            });
    });
}