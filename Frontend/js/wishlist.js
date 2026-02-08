// Wishlist JavaScript

const API_URL = 'http://localhost:5000/api';
let wishlistData = null;
let cart = [];

document.addEventListener('DOMContentLoaded', () => {
  checkAuth();
  loadWishlist();
  updateCartCount();
  setupEventListeners();
});

function checkAuth() {
  const user = JSON.parse(localStorage.getItem('techbuildUser'));
  const token = localStorage.getItem('techbuildToken');

  if (!user || !token) {
    alert('Please login to view your wishlist');
    window.location.href = '../html/login.html';
    return;
  }

  // Update auth button
  const authBtn = document.getElementById('authBtn');
  if (authBtn) {
    authBtn.querySelector('span').textContent = user.name || 'Profile';
    authBtn.href = '../html/dashboard.html';
  }
}

function setupEventListeners() {
  const clearBtn = document.getElementById('clearWishlistBtn');
  if (clearBtn) {
    clearBtn.addEventListener('click', clearWishlist);
  }

  // Search functionality
  const searchBtn = document.querySelector('.search-btn');
  const searchBar = document.querySelector('.search-bar');
  
  if (searchBtn && searchBar) {
    searchBtn.addEventListener('click', () => {
      const query = searchBar.value.trim();
      if (query) {
        window.location.href = `../html/products.html?search=${encodeURIComponent(query)}`;
      }
    });

    searchBar.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') {
        const query = searchBar.value.trim();
        if (query) {
          window.location.href = `../html/products.html?search=${encodeURIComponent(query)}`;
        }
      }
    });
  }
}

async function loadWishlist() {
  const token = localStorage.getItem('techbuildToken');
  const content = document.getElementById('wishlistContent');

  try {
    const response = await fetch(`${API_URL}/wishlist`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    if (!response.ok) {
      throw new Error('Failed to load wishlist');
    }

    wishlistData = await response.json();
    renderWishlist();
    
  } catch (error) {
    console.error('Error loading wishlist:', error);
    content.innerHTML = `
      <div class="empty-wishlist">
        <i class="fas fa-exclamation-triangle"></i>
        <h2>Error Loading Wishlist</h2>
        <p>Failed to load your wishlist. Please try again.</p>
        <a href="../html/products.html" class="btn-primary">Continue Shopping</a>
      </div>
    `;
  }
}

function renderWishlist() {
  const content = document.getElementById('wishlistContent');
  const itemCount = document.getElementById('itemCount');
  const wishlistCount = document.getElementById('wishlistCount');
  const clearBtn = document.getElementById('clearWishlistBtn');

  if (!wishlistData || !wishlistData.products || wishlistData.products.length === 0) {
    content.innerHTML = `
      <div class="empty-wishlist">
        <i class="fas fa-heart-broken"></i>
        <h2>Your Wishlist is Empty</h2>
        <p>Start adding products you love to your wishlist!</p>
        <a href="../html/products.html" class="btn-primary" style="display: inline-block; padding: 15px 30px; text-decoration: none; border-radius: 8px; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; font-weight: 600;">
          Browse Products
        </a>
      </div>
    `;
    itemCount.textContent = '0 items';
    wishlistCount.textContent = '0';
    clearBtn.style.display = 'none';
    return;
  }

  const count = wishlistData.products.length;
  itemCount.textContent = `${count} ${count === 1 ? 'item' : 'items'}`;
  wishlistCount.textContent = count;
  clearBtn.style.display = 'block';

  const gridHTML = `
    <div class="wishlist-grid">
      ${wishlistData.products.map(item => renderWishlistItem(item)).join('')}
    </div>
  `;

  content.innerHTML = gridHTML;

  // Add event listeners
  document.querySelectorAll('.remove-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const productId = e.currentTarget.dataset.productId;
      removeFromWishlist(productId);
    });
  });

  document.querySelectorAll('.btn-cart').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const productId = e.currentTarget.dataset.productId;
      addToCart(productId);
    });
  });
}

function renderWishlistItem(item) {
  const product = item.product;
  const inStock = product.stock > 0;
  const stockClass = inStock ? 'in-stock' : 'out-of-stock';
  const stockText = inStock ? `In Stock (${product.stock})` : 'Out of Stock';
  
  const imageUrl = product.images && product.images.length > 0 
    ? product.images[0].startsWith('http') 
      ? product.images[0] 
      : `http://localhost:5000/${product.images[0]}`
    : '/img/placeholder.png';

  return `
    <div class="wishlist-item">
      <div class="wishlist-item-image">
        <img src="${imageUrl}" alt="${product.name}" onerror="this.src='/img/placeholder.png'">
        <button class="remove-btn" data-product-id="${product._id}" title="Remove from wishlist">
          <i class="fas fa-times"></i>
        </button>
      </div>
      <div class="wishlist-item-details">
        <h3 class="wishlist-item-name">${product.name}</h3>
        <div class="wishlist-item-price">₹${product.price.toLocaleString()}</div>
        <div class="wishlist-item-stock ${stockClass}">
          <i class="fas ${inStock ? 'fa-check-circle' : 'fa-times-circle'}"></i>
          ${stockText}
        </div>
        <div class="wishlist-item-actions">
          ${inStock ? `
            <button class="btn-cart" data-product-id="${product._id}">
              <i class="fas fa-shopping-cart"></i>
              Add to Cart
            </button>
          ` : ''}
          <a href="../html/product-details.html?id=${product._id}" class="btn-view">
            <i class="fas fa-eye"></i>
            View
          </a>
        </div>
      </div>
    </div>
  `;
}

async function removeFromWishlist(productId) {
  const token = localStorage.getItem('techbuildToken');

  try {
    const response = await fetch(`${API_URL}/wishlist/remove/${productId}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    if (!response.ok) {
      throw new Error('Failed to remove from wishlist');
    }

    wishlistData = await response.json();
    renderWishlist();
    showNotification('Removed from wishlist', 'success');
    
  } catch (error) {
    console.error('Error removing from wishlist:', error);
    showNotification('Failed to remove from wishlist', 'error');
  }
}

async function clearWishlist() {
  if (!confirm('Are you sure you want to clear your entire wishlist?')) {
    return;
  }

  const token = localStorage.getItem('techbuildToken');

  try {
    const response = await fetch(`${API_URL}/wishlist/clear`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    if (!response.ok) {
      throw new Error('Failed to clear wishlist');
    }

    wishlistData = { products: [] };
    renderWishlist();
    showNotification('Wishlist cleared', 'success');
    
  } catch (error) {
    console.error('Error clearing wishlist:', error);
    showNotification('Failed to clear wishlist', 'error');
  }
}

function addToCart(productId) {
  const product = wishlistData.products.find(item => item.product._id === productId)?.product;
  
  if (!product) {
    showNotification('Product not found', 'error');
    return;
  }

  // Load cart from localStorage
  cart = JSON.parse(localStorage.getItem('cart')) || [];

  // Check if product already in cart
  const existingItem = cart.find(item => item.id === productId);
  
  if (existingItem) {
    if (existingItem.quantity < product.stock) {
      existingItem.quantity += 1;
      showNotification('Updated quantity in cart', 'success');
    } else {
      showNotification('Maximum stock reached', 'warning');
      return;
    }
  } else {
    cart.push({
      id: productId,
      name: product.name,
      price: product.price,
      image: product.images && product.images[0] || '/img/placeholder.png',
      quantity: 1,
      stock: product.stock
    });
    showNotification('Added to cart', 'success');
  }

  // Save to localStorage
  localStorage.setItem('cart', JSON.stringify(cart));
  updateCartCount();
}

function updateCartCount() {
  cart = JSON.parse(localStorage.getItem('cart')) || [];
  const cartCount = document.getElementById('cartCount');
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  if (cartCount) {
    cartCount.textContent = totalItems;
  }
}

function showNotification(message, type = 'info') {
  const notification = document.createElement('div');
  notification.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    padding: 15px 25px;
    background: ${type === 'success' ? '#27ae60' : type === 'error' ? '#e74c3c' : type === 'warning' ? '#f39c12' : '#3498db'};
    color: white;
    border-radius: 8px;
    box-shadow: 0 4px 12px rgba(0,0,0,0.2);
    z-index: 10000;
    font-weight: 600;
    animation: slideIn 0.3s ease;
  `;
  notification.textContent = message;
  document.body.appendChild(notification);

  setTimeout(() => {
    notification.style.animation = 'slideOut 0.3s ease';
    setTimeout(() => notification.remove(), 300);
  }, 3000);
}
