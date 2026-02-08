/* ===== ADVANCED SEARCH WITH AUTOCOMPLETE ===== */

class AdvancedSearch {
  constructor() {
    this.searchInput = null;
    this.searchContainer = null;
    this.resultsContainer = null;
    this.recentSearches = this.getRecentSearches();
    this.products = [];
    this.init();
  }
  
  init() {
    this.searchInput = document.querySelector('.search-input');
    if (!this.searchInput) return;
    
    this.createSearchUI();
    this.attachEventListeners();
    this.loadProducts();
  }
  
  createSearchUI() {
    // Wrap search input in container if not already wrapped
    if (!this.searchInput.parentElement.classList.contains('advanced-search-wrapper')) {
      const wrapper = document.createElement('div');
      wrapper.className = 'advanced-search-wrapper';
      this.searchInput.parentNode.insertBefore(wrapper, this.searchInput);
      wrapper.appendChild(this.searchInput);
      
      // Create results dropdown
      this.resultsContainer = document.createElement('div');
      this.resultsContainer.className = 'search-results-dropdown';
      wrapper.appendChild(this.resultsContainer);
      
      this.searchContainer = wrapper;
    }
  }
  
  attachEventListeners() {
    // Input event for live search
    this.searchInput.addEventListener('input', (e) => {
      const query = e.target.value.trim();
      if (query.length >= 2) {
        this.performSearch(query);
      } else if (query.length === 0) {
        this.showRecentSearches();
      } else {
        this.hideResults();
      }
    });
    
    // Focus event to show recent searches
    this.searchInput.addEventListener('focus', () => {
      if (this.searchInput.value.trim().length === 0) {
        this.showRecentSearches();
      }
    });
    
    // Click outside to close
    document.addEventListener('click', (e) => {
      if (!this.searchContainer.contains(e.target)) {
        this.hideResults();
      }
    });
    
    // Enter key to search
    this.searchInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        const query = this.searchInput.value.trim();
        if (query) {
          this.saveRecentSearch(query);
          this.navigateToSearch(query);
        }
      }
    });
  }
  
  async loadProducts() {
    try {
      const response = await fetch('http://localhost:5000/api/products');
      if (response.ok) {
        const data = await response.json();
        this.products = data.products || [];
      }
    } catch (error) {
      console.log('Could not load products for search');
    }
  }
  
  performSearch(query) {
    const lowerQuery = query.toLowerCase();
    
    // Search in products
    const results = this.products.filter(product => {
      const nameMatch = product.name.toLowerCase().includes(lowerQuery);
      const brandMatch = product.brand?.toLowerCase().includes(lowerQuery);
      const categoryMatch = product.category?.toLowerCase().includes(lowerQuery);
      const specMatch = product.specifications?.some(spec => 
        spec.toLowerCase().includes(lowerQuery)
      );
      
      return nameMatch || brandMatch || categoryMatch || specMatch;
    }).slice(0, 8); // Limit to 8 results
    
    // Show results
    this.displayResults(results, query);
  }
  
  displayResults(results, query) {
    if (results.length === 0) {
      this.resultsContainer.innerHTML = `
        <div class="search-no-results">
          <i class="fas fa-search"></i>
          <p>No products found for "${query}"</p>
          <small>Try searching with different keywords</small>
        </div>
      `;
      this.resultsContainer.classList.add('active');
      return;
    }
    
    const resultsHTML = `
      <div class="search-results-header">
        <span>Search Results (${results.length})</span>
        <a href="products.html?search=${encodeURIComponent(query)}" class="view-all-link">
          View All <i class="fas fa-arrow-right"></i>
        </a>
      </div>
      <div class="search-results-list">
        ${results.map(product => `
          <a href="product-details.html?id=${product._id}" class="search-result-item">
            <div class="result-image">
              <img src="${product.image || 'img/placeholder.jpg'}" alt="${product.name}">
            </div>
            <div class="result-info">
              <div class="result-name">${this.highlightMatch(product.name, query)}</div>
              <div class="result-meta">
                ${product.category ? `<span class="result-category">${product.category}</span>` : ''}
                ${product.brand ? `<span class="result-brand">${product.brand}</span>` : ''}
              </div>
              <div class="result-price">$${product.price.toFixed(2)}</div>
            </div>
          </a>
        `).join('')}
      </div>
      <div class="search-suggestions">
        <div class="search-suggestion-title">Popular Searches:</div>
        <div class="search-suggestion-tags">
          <button class="suggestion-tag" data-query="gaming laptop">Gaming Laptop</button>
          <button class="suggestion-tag" data-query="rtx 4090">RTX 4090</button>
          <button class="suggestion-tag" data-query="ryzen 9">Ryzen 9</button>
          <button class="suggestion-tag" data-query="ddr5 ram">DDR5 RAM</button>
        </div>
      </div>
    `;
    
    this.resultsContainer.innerHTML = resultsHTML;
    this.resultsContainer.classList.add('active');
    
    // Attach click handlers to suggestion tags
    this.resultsContainer.querySelectorAll('.suggestion-tag').forEach(tag => {
      tag.addEventListener('click', (e) => {
        const query = e.target.dataset.query;
        this.searchInput.value = query;
        this.performSearch(query);
      });
    });
  }
  
  showRecentSearches() {
    if (this.recentSearches.length === 0) {
      this.showPopularSearches();
      return;
    }
    
    const recentHTML = `
      <div class="search-results-header">
        <span><i class="fas fa-history"></i> Recent Searches</span>
        <button class="clear-recent-btn" onclick="advancedSearch.clearRecentSearches()">
          Clear All
        </button>
      </div>
      <div class="recent-searches-list">
        ${this.recentSearches.map(search => `
          <div class="recent-search-item">
            <i class="fas fa-clock"></i>
            <span class="recent-search-text" onclick="advancedSearch.selectRecentSearch('${search}')">${search}</span>
            <button class="remove-recent-btn" onclick="advancedSearch.removeRecentSearch('${search}')">
              <i class="fas fa-times"></i>
            </button>
          </div>
        `).join('')}
      </div>
      <div class="search-divider"></div>
      <div class="search-suggestions">
        <div class="search-suggestion-title">Popular Categories:</div>
        <div class="search-suggestion-tags">
          <button class="suggestion-tag" data-query="processors">Processors</button>
          <button class="suggestion-tag" data-query="graphics cards">Graphics Cards</button>
          <button class="suggestion-tag" data-query="motherboards">Motherboards</button>
          <button class="suggestion-tag" data-query="ram">RAM</button>
          <button class="suggestion-tag" data-query="storage">Storage</button>
        </div>
      </div>
    `;
    
    this.resultsContainer.innerHTML = recentHTML;
    this.resultsContainer.classList.add('active');
    
    // Attach click handlers
    this.resultsContainer.querySelectorAll('.suggestion-tag').forEach(tag => {
      tag.addEventListener('click', (e) => {
        const query = e.target.dataset.query;
        this.searchInput.value = query;
        this.performSearch(query);
      });
    });
  }
  
  showPopularSearches() {
    const popularHTML = `
      <div class="search-results-header">
        <span><i class="fas fa-fire"></i> Popular Searches</span>
      </div>
      <div class="search-suggestions">
        <div class="search-suggestion-tags">
          <button class="suggestion-tag" data-query="gaming laptop">🎮 Gaming Laptop</button>
          <button class="suggestion-tag" data-query="rtx 4090">💎 RTX 4090</button>
          <button class="suggestion-tag" data-query="ryzen 9">⚡ Ryzen 9</button>
          <button class="suggestion-tag" data-query="ddr5 ram">🚀 DDR5 RAM</button>
          <button class="suggestion-tag" data-query="nvme ssd">💾 NVMe SSD</button>
          <button class="suggestion-tag" data-query="gaming mouse">🖱️ Gaming Mouse</button>
        </div>
      </div>
      <div class="search-divider"></div>
      <div class="search-suggestions">
        <div class="search-suggestion-title">Browse by Category:</div>
        <div class="category-quick-links">
          <a href="products.html?category=processors" class="category-link">
            <i class="fas fa-microchip"></i> Processors
          </a>
          <a href="products.html?category=graphics-cards" class="category-link">
            <i class="fas fa-tv"></i> Graphics Cards
          </a>
          <a href="products.html?category=motherboards" class="category-link">
            <i class="fas fa-memory"></i> Motherboards
          </a>
          <a href="products.html?category=ram" class="category-link">
            <i class="fas fa-database"></i> RAM
          </a>
        </div>
      </div>
    `;
    
    this.resultsContainer.innerHTML = popularHTML;
    this.resultsContainer.classList.add('active');
    
    // Attach click handlers
    this.resultsContainer.querySelectorAll('.suggestion-tag').forEach(tag => {
      tag.addEventListener('click', (e) => {
        const query = e.target.dataset.query;
        this.searchInput.value = query;
        this.performSearch(query);
      });
    });
  }
  
  hideResults() {
    this.resultsContainer.classList.remove('active');
  }
  
  highlightMatch(text, query) {
    const regex = new RegExp(`(${query})`, 'gi');
    return text.replace(regex, '<mark>$1</mark>');
  }
  
  navigateToSearch(query) {
    window.location.href = `products.html?search=${encodeURIComponent(query)}`;
  }
  
  selectRecentSearch(search) {
    this.searchInput.value = search;
    this.performSearch(search);
  }
  
  saveRecentSearch(query) {
    // Remove if already exists
    this.recentSearches = this.recentSearches.filter(s => s !== query);
    // Add to beginning
    this.recentSearches.unshift(query);
    // Keep only last 10
    this.recentSearches = this.recentSearches.slice(0, 10);
    // Save to localStorage
    localStorage.setItem('TechBuildRecentSearches', JSON.stringify(this.recentSearches));
  }
  
  removeRecentSearch(search) {
    this.recentSearches = this.recentSearches.filter(s => s !== search);
    localStorage.setItem('TechBuildRecentSearches', JSON.stringify(this.recentSearches));
    this.showRecentSearches();
  }
  
  clearRecentSearches() {
    this.recentSearches = [];
    localStorage.removeItem('TechBuildRecentSearches');
    this.showPopularSearches();
  }
  
  getRecentSearches() {
    const stored = localStorage.getItem('TechBuildRecentSearches');
    return stored ? JSON.parse(stored) : [];
  }
}

// Initialize advanced search
let advancedSearch;
document.addEventListener('DOMContentLoaded', () => {
  advancedSearch = new AdvancedSearch();
});
