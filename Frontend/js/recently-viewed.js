// Recently Viewed Products Tracker

class RecentlyViewed {
  constructor(maxItems = 10) {
    this.maxItems = maxItems;
    this.storageKey = 'recentlyViewed';
  }

  // Add product to recently viewed
  add(productId) {
    let recent = this.getAll();
    
    // Remove if already exists
    recent = recent.filter(id => id !== productId);
    
    // Add to beginning
    recent.unshift(productId);
    
    // Limit to maxItems
    if (recent.length > this.maxItems) {
      recent = recent.slice(0, this.maxItems);
    }
    
    localStorage.setItem(this.storageKey, JSON.stringify(recent));
  }

  // Get all recently viewed product IDs
  getAll() {
    const data = localStorage.getItem(this.storageKey);
    return data ? JSON.parse(data) : [];
  }

  // Clear all
  clear() {
    localStorage.removeItem(this.storageKey);
  }

  // Get count
  getCount() {
    return this.getAll().length;
  }
}

// Create global instance
window.recentlyViewed = new RecentlyViewed();

// Auto-track on product details page
if (window.location.pathname.includes('product-details.html')) {
  const urlParams = new URLSearchParams(window.location.search);
  const productId = urlParams.get('id');
  if (productId) {
    window.recentlyViewed.add(productId);
  }
}
