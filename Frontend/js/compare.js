// Product Comparison System

const API_URL = 'http://localhost:5000/api';
let compareProducts = [];

document.addEventListener('DOMContentLoaded', () => {
  loadCompareProducts();
  updateCartCount();
});

function loadCompareProducts() {
  // Get compare list from localStorage
  const compareIds = JSON.parse(localStorage.getItem('compareList')) || [];
  
  if (compareIds.length === 0) {
    return;
  }

  // Fetch products
  Promise.all(compareIds.map(id => 
    fetch(`${API_URL}/products/${id}`).then(res => res.json())
  ))
  .then(products => {
    compareProducts = products;
    renderComparison();
  })
  .catch(error => {
    console.error('Error loading products:', error);
    toast.error('Failed to load products for comparison');
  });
}

function renderComparison() {
  const content = document.getElementById('compareContent');
  
  if (compareProducts.length === 0) {
    content.innerHTML = `
      <div class="empty-state">
        <i class="fas fa-balance-scale"></i>
        <h2>No Products to Compare</h2>
        <p>Add products from the product listing page to compare</p>
        <a href="../html/products.html" style="display: inline-block; margin-top: 20px; padding: 12px 30px; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; text-decoration: none; border-radius: 8px; font-weight: 600;">
          Browse Products
        </a>
      </div>
    `;
    return;
  }

  // Get all unique specs
  const allSpecs = new Set();
  compareProducts.forEach(product => {
    if (product.specifications) {
      Object.keys(product.specifications).forEach(key => allSpecs.add(key));
    }
  });

  const specsArray = Array.from(allSpecs);

  content.innerHTML = `
    <div class="compare-grid">
      ${compareProducts.map(product => renderProductCard(product, specsArray)).join('')}
    </div>
    <div style="text-align: center; margin-top: 20px;">
      <button onclick="clearComparison()" class="btn btn-secondary" style="padding: 12px 30px;">
        <i class="fas fa-trash"></i> Clear All
      </button>
    </div>
  `;
}

function renderProductCard(product, specsArray) {
  const imageUrl = product.images && product.images[0] 
    ? (product.images[0].startsWith('http') ? product.images[0] : `${API_URL.replace('/api', '')}/${product.images[0]}`)
    : 'https://via.placeholder.com/200';

  return `
    <div class="compare-card">
      <button class="remove-compare" onclick="removeFromCompare('${product._id}')">
        <i class="fas fa-times"></i>
      </button>
      
      <img src="${imageUrl}" alt="${product.name}" class="product-image" onerror="this.src='https://via.placeholder.com/200'">
      
      <div class="product-name">${product.name}</div>
      <div class="product-price">₹${product.price.toLocaleString()}</div>
      
      <div class="specs-table">
        <div class="spec-row">
          <span class="spec-label">Brand</span>
          <span class="spec-value">${product.brand || 'N/A'}</span>
        </div>
        <div class="spec-row">
          <span class="spec-label">Category</span>
          <span class="spec-value">${product.category || 'N/A'}</span>
        </div>
        <div class="spec-row">
          <span class="spec-label">Stock</span>
          <span class="spec-value">${product.stock > 0 ? `${product.stock} units` : 'Out of Stock'}</span>
        </div>
        <div class="spec-row">
          <span class="spec-label">Rating</span>
          <span class="spec-value">${'★'.repeat(Math.floor(product.rating || 0))}${'☆'.repeat(5 - Math.floor(product.rating || 0))}</span>
        </div>
        ${specsArray.map(spec => `
          <div class="spec-row">
            <span class="spec-label">${spec}</span>
            <span class="spec-value">${product.specifications?.[spec] || '-'}</span>
          </div>
        `).join('')}
      </div>
      
      <div class="compare-actions">
        <a href="../html/product-details.html?id=${product._id}" class="btn btn-secondary">
          <i class="fas fa-eye"></i> View
        </a>
        ${product.stock > 0 ? `
          <button onclick="addToCartFromCompare('${product._id}')" class="btn btn-primary">
            <i class="fas fa-cart-plus"></i> Add to Cart
          </button>
        ` : ''}
      </div>
    </div>
  `;
}

function removeFromCompare(productId) {
  let compareIds = JSON.parse(localStorage.getItem('compareList')) || [];
  compareIds = compareIds.filter(id => id !== productId);
  localStorage.setItem('compareList', JSON.stringify(compareIds));
  
  compareProducts = compareProducts.filter(p => p._id !== productId);
  renderComparison();
  
  toast.success('Product removed from comparison');
}

function clearComparison() {
  if (confirm('Remove all products from comparison?')) {
    localStorage.removeItem('compareList');
    compareProducts = [];
    renderComparison();
    toast.success('Comparison cleared');
  }
}

function addToCartFromCompare(productId) {
  const product = compareProducts.find(p => p._id === productId);
  if (!product) return;

  let cart = JSON.parse(localStorage.getItem('cart')) || [];
  const existingItem = cart.find(item => item.id === productId);

  if (existingItem) {
    existingItem.quantity += 1;
    toast.success('Quantity updated in cart');
  } else {
    cart.push({
      id: productId,
      name: product.name,
      price: product.price,
      image: product.images?.[0] || '',
      quantity: 1,
      stock: product.stock
    });
    toast.success('Added to cart');
  }

  localStorage.setItem('cart', JSON.stringify(cart));
  updateCartCount();
}

function updateCartCount() {
  const cart = JSON.parse(localStorage.getItem('cart')) || [];
  const count = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartCount = document.getElementById('cartCount');
  if (cartCount) {
    cartCount.textContent = count;
  }
}

// Export for use in other files
window.toggleCompare = function(productId) {
  let compareList = JSON.parse(localStorage.getItem('compareList')) || [];
  
  if (compareList.includes(productId)) {
    compareList = compareList.filter(id => id !== productId);
    toast.info('Removed from comparison');
  } else {
    if (compareList.length >= 4) {
      toast.warning('Maximum 4 products can be compared');
      return false;
    }
    compareList.push(productId);
    toast.success('Added to comparison');
  }
  
  localStorage.setItem('compareList', JSON.stringify(compareList));
  return true;
};

window.getCompareCount = function() {
  const compareList = JSON.parse(localStorage.getItem('compareList')) || [];
  return compareList.length;
};

window.isInCompare = function(productId) {
  const compareList = JSON.parse(localStorage.getItem('compareList')) || [];
  return compareList.includes(productId);
};
