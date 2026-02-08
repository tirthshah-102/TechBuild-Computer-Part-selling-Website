/* ===== 🚀 QUICK VIEW MODAL - Product Preview Without Page Navigation ===== */

// Quick View Modal System
window.QuickView = {
  currentProduct: null,
  
  async show(productId) {
    try {
      // Fetch product data
      const response = await fetch(`http://localhost:5000/api/products/${productId}`);
      if (!response.ok) throw new Error('Product not found');
      
      this.currentProduct = await response.json();
      this.render();
    } catch (error) {
      console.error('Quick view error:', error);
      if (window.toast) {
        window.toast.show('Failed to load product preview', 'error');
      }
    }
  },
  
  render() {
    const product = this.currentProduct;
    
    // Create modal HTML
    const modalHTML = `
      <div class="quick-view-overlay" id="quickViewOverlay">
        <div class="quick-view-modal">
          <button class="quick-view-close" onclick="QuickView.close()">
            <i class="fas fa-times"></i>
          </button>
          
          <div class="quick-view-content">
            <!-- Left: Image -->
            <div class="quick-view-image">
              <img src="${this.getImageUrl(product.image || product.images?.[0])}" 
                   alt="${product.name}"
                   onerror="this.src='https://via.placeholder.com/400x400?text=No+Image'">
              ${product.stock <= 0 ? '<div class="out-of-stock-badge">Out of Stock</div>' : ''}
              ${product.stock > 0 && product.stock < 5 ? `<div class="low-stock-badge">Only ${product.stock} left!</div>` : ''}
            </div>
            
            <!-- Right: Details -->
            <div class="quick-view-details">
              <div class="quick-view-header">
                <h2>${product.name}</h2>
                <div class="quick-view-meta">
                  <span class="product-brand">${product.brand || 'Generic'}</span>
                  ${this.renderRating(product.rating || 0, product.numReviews || 0)}
                </div>
              </div>
              
              <div class="quick-view-price">
                <span class="price-current">₹${product.price?.toLocaleString()}</span>
                ${product.originalPrice ? `<span class="price-original">₹${product.originalPrice.toLocaleString()}</span>` : ''}
                ${product.originalPrice ? `<span class="price-discount">${Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)}% OFF</span>` : ''}
              </div>
              
              <div class="quick-view-description">
                <p>${product.description || 'No description available'}</p>
              </div>
              
              ${this.renderKeyFeatures(product)}
              
              <div class="quick-view-stock">
                ${product.stock > 0 
                  ? `<span class="in-stock"><i class="fas fa-check-circle"></i> In Stock (${product.stock} available)</span>`
                  : `<span class="out-of-stock"><i class="fas fa-times-circle"></i> Out of Stock</span>`
                }
              </div>
              
              <div class="quick-view-actions">
                ${product.stock > 0 ? `
                  <div class="quantity-selector">
                    <button onclick="QuickView.decreaseQuantity()" class="qty-btn">
                      <i class="fas fa-minus"></i>
                    </button>
                    <input type="number" id="quickViewQty" value="1" min="1" max="${Math.min(product.stock, 10)}" readonly>
                    <button onclick="QuickView.increaseQuantity(${Math.min(product.stock, 10)})" class="qty-btn">
                      <i class="fas fa-plus"></i>
                    </button>
                  </div>
                  
                  <button class="btn-add-cart" onclick="QuickView.addToCart()">
                    <i class="fas fa-shopping-cart"></i>
                    Add to Cart
                  </button>
                ` : `
                  <button class="btn-stock-alert" onclick="QuickView.subscribeStockAlert()">
                    <i class="fas fa-bell"></i>
                    Notify When Available
                  </button>
                `}
                
                <button class="btn-wishlist" onclick="QuickView.toggleWishlist()" title="Add to Wishlist">
                  <i class="far fa-heart"></i>
                </button>
              </div>
              
              <div class="quick-view-footer">
                <a href="../html/product-details.html?id=${product._id}" class="view-full-details">
                  View Full Details <i class="fas fa-arrow-right"></i>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
    
    // Remove existing modal if any
    const existing = document.getElementById('quickViewOverlay');
    if (existing) existing.remove();
    
    // Add modal to DOM
    document.body.insertAdjacentHTML('beforeend', modalHTML);
    
    // Prevent body scroll
    document.body.style.overflow = 'hidden';
    
    // Close on overlay click
    document.getElementById('quickViewOverlay').addEventListener('click', (e) => {
      if (e.target.id === 'quickViewOverlay') {
        this.close();
      }
    });
    
    // Close on Esc key
    document.addEventListener('keydown', this.handleKeyPress);
  },
  
  renderRating(rating, numReviews) {
    const stars = Math.round(rating);
    let starsHTML = '';
    for (let i = 1; i <= 5; i++) {
      starsHTML += `<i class="fas fa-star ${i <= stars ? 'filled' : ''}"></i>`;
    }
    return `
      <div class="product-rating">
        ${starsHTML}
        <span>(${numReviews} reviews)</span>
      </div>
    `;
  },
  
  renderKeyFeatures(product) {
    const features = [];
    
    if (product.specifications) {
      Object.entries(product.specifications).slice(0, 4).forEach(([key, value]) => {
        features.push(`<li><i class="fas fa-check"></i> ${key}: ${value}</li>`);
      });
    }
    
    if (features.length === 0) {
      return '';
    }
    
    return `
      <div class="quick-view-features">
        <h4>Key Features:</h4>
        <ul>${features.join('')}</ul>
      </div>
    `;
  },
  
  getImageUrl(imgPath) {
    if (!imgPath) return 'https://via.placeholder.com/400x400?text=No+Image';
    if (imgPath.startsWith('http')) return imgPath;
    if (imgPath.startsWith('/')) return `http://localhost:5000${imgPath}`;
    return `http://localhost:5000/uploads/${imgPath}`;
  },
  
  close() {
    const modal = document.getElementById('quickViewOverlay');
    if (modal) modal.remove();
    document.body.style.overflow = '';
    document.removeEventListener('keydown', this.handleKeyPress);
  },
  
  handleKeyPress(e) {
    if (e.key === 'Escape') {
      QuickView.close();
    }
  },
  
  increaseQuantity(max) {
    const qtyInput = document.getElementById('quickViewQty');
    if (qtyInput && parseInt(qtyInput.value) < max) {
      qtyInput.value = parseInt(qtyInput.value) + 1;
    }
  },
  
  decreaseQuantity() {
    const qtyInput = document.getElementById('quickViewQty');
    if (qtyInput && parseInt(qtyInput.value) > 1) {
      qtyInput.value = parseInt(qtyInput.value) - 1;
    }
  },
  
  addToCart() {
    const product = this.currentProduct;
    const quantity = parseInt(document.getElementById('quickViewQty')?.value || 1);
    
    // Get cart from localStorage
    let cart = JSON.parse(localStorage.getItem('cart')) || [];
    
    // Check if product already in cart
    const existingIndex = cart.findIndex(item => item._id === product._id);
    
    if (existingIndex !== -1) {
      // Update quantity
      cart[existingIndex].quantity += quantity;
    } else {
      // Add new item
      cart.push({
        _id: product._id,
        name: product.name,
        price: product.price,
        image: product.image || product.images?.[0],
        quantity: quantity,
        stock: product.stock
      });
    }
    
    // Save cart
    localStorage.setItem('cart', JSON.stringify(cart));
    
    // Update cart count
    if (typeof updateCartCount === 'function') {
      updateCartCount();
    }
    
    // Show success message
    if (window.toast) {
      window.toast.show(`${product.name} added to cart!`, 'success');
    }
    
    // Close modal after a brief delay
    setTimeout(() => {
      this.close();
    }, 1000);
  },
  
  async toggleWishlist() {
    const product = this.currentProduct;
    const user = JSON.parse(localStorage.getItem('techbuildUser')) || 
                 JSON.parse(localStorage.getItem('userInfo'));
    
    if (!user || !user.token) {
      if (window.toast) {
        window.toast.show('Please login to add to wishlist', 'warning');
      }
      return;
    }
    
    try {
      const response = await fetch('http://localhost:5000/api/wishlist/add', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${user.token}`
        },
        body: JSON.stringify({ productId: product._id })
      });
      
      if (!response.ok) throw new Error('Failed to add to wishlist');
      
      if (window.toast) {
        window.toast.show('Added to wishlist!', 'success');
      }
      
      // Update button icon
      const wishlistBtn = document.querySelector('.quick-view-modal .btn-wishlist i');
      if (wishlistBtn) {
        wishlistBtn.className = 'fas fa-heart';
        wishlistBtn.parentElement.style.color = '#e74c3c';
      }
    } catch (error) {
      console.error('Wishlist error:', error);
      if (window.toast) {
        window.toast.show('Failed to add to wishlist', 'error');
      }
    }
  },
  
  async subscribeStockAlert() {
    const product = this.currentProduct;
    const user = JSON.parse(localStorage.getItem('techbuildUser')) || 
                 JSON.parse(localStorage.getItem('userInfo'));
    
    if (!user || !user.token) {
      if (window.toast) {
        window.toast.show('Please login to subscribe', 'warning');
      }
      return;
    }
    
    try {
      const response = await fetch('http://localhost:5000/api/stock-alerts/subscribe', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${user.token}`
        },
        body: JSON.stringify({
          productId: product._id,
          email: user.email
        })
      });
      
      if (!response.ok) throw new Error('Failed to subscribe');
      
      if (window.toast) {
        window.toast.show('You will be notified when available!', 'success');
      }
      
      this.close();
    } catch (error) {
      console.error('Stock alert error:', error);
      if (window.toast) {
        window.toast.show('Failed to subscribe to stock alert', 'error');
      }
    }
  }
};

// Add global function for easy access
window.showQuickView = (productId) => QuickView.show(productId);
