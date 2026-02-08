/* ===== 🎯 TECHBUILD PRODUCT DETAILS - MODERN REAL-TIME DATA ===== */

// Global variables
let currentProduct = null;
let currentImageIndex = 0;
let productImages = [];

// Initialize page when DOM is ready
document.addEventListener("DOMContentLoaded", async () => {
  initializeHeader();
  await loadProductData();
  initializeInteractions();
  updateCartCount();
});

// Initialize header functionality
function initializeHeader() {
  // Auth header integration
  const userInfo = JSON.parse(localStorage.getItem('userInfo')) || 
                   JSON.parse(localStorage.getItem('techbuildUser'));
  
  if (userInfo && userInfo.token) {
    const authBtn = document.querySelector('.auth-btn span:last-child');
    if (authBtn) authBtn.textContent = userInfo.name || 'Profile';
  }

  // Mobile menu toggle
  const menuToggle = document.getElementById('menuToggle');
  const navbar = document.getElementById('navbar');
  
  if (menuToggle && navbar) {
    menuToggle.addEventListener('click', () => {
      navbar.classList.toggle('active');
      menuToggle.classList.toggle('open');
    });
  }

  // Search functionality
  const searchBar = document.querySelector('.search-bar');
  const searchBtn = document.querySelector('.search-btn');
  
  if (searchBar && searchBtn) {
    searchBtn.addEventListener('click', performSearch);
    searchBar.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') performSearch();
    });
  }
}

// Perform search function
function performSearch() {
  const searchTerm = document.querySelector('.search-bar').value.trim();
  if (searchTerm) {
    window.location.href = `../html/products.html?search=${encodeURIComponent(searchTerm)}`;
  }
}

// Load product data from API
async function loadProductData() {
  const productId = getProductIdFromUrl();
  if (!productId) {
    showError("No product ID found in URL");
    return;
  }

  try {
    showLoading(true);
    const response = await fetch(`http://localhost:5000/api/products/${productId}`);
    
    if (!response.ok) {
      throw new Error(`Product not found (${response.status})`);
    }
    
    currentProduct = await response.json();
    populateProductData(currentProduct);
    await loadRelatedProducts(currentProduct.category);
    
  } catch (error) {
    console.error("Error loading product:", error);
    showError("Failed to load product details. Please try again.");
  } finally {
    showLoading(false);
  }
}

// Get product ID from URL parameters
function getProductIdFromUrl() {
  const urlParams = new URLSearchParams(window.location.search);
  return urlParams.get('id');
}

// Populate all product data in the UI
function populateProductData(product) {
  // Update page title
  document.title = `${product.name} | TechBuild - Premium PC Components`;
  
  // Breadcrumb
  updateBreadcrumb(product);
  
  // Product images
  setupProductImages(product);
  
  // Product badges
  setupProductBadges(product);
  
  // Product header
  populateProductHeader(product);
  
  // Pricing
  populatePricing(product);
  
  // Stock and delivery
  populateStockInfo(product);
  
  // Product options
  setupProductOptions(product);
  
  // Highlights/Features
  populateHighlights(product);
  
  // Warranty info
  populateWarrantyInfo(product);
  
  // Description and specifications
  populateTabContent(product);
}

// Update breadcrumb navigation
function updateBreadcrumb(product) {
  const categoryEl = document.getElementById('productCategory');
  const nameEl = document.getElementById('productName');
  
  if (categoryEl) categoryEl.textContent = product.category || 'Computer Components';
  if (nameEl) nameEl.textContent = product.name;
}

// Setup product images and gallery
function setupProductImages(product) {
  productImages = [];
  
  // Collect all available images
  if (product.images && Array.isArray(product.images) && product.images.length > 0) {
    productImages = product.images.map(img => getImageUrl(img));
  } else if (product.image) {
    productImages = [getImageUrl(product.image)];
  } else {
    productImages = ['https://via.placeholder.com/600x400?text=No+Image+Available'];
  }
  
  // Set main image
  const mainImage = document.getElementById('mainProductImage');
  if (mainImage) {
    mainImage.src = productImages[0];
    mainImage.alt = product.name;
  }
  
  // Setup thumbnails
  setupThumbnails();
  
  // Setup image interactions
  setupImageInteractions();
}

// Setup thumbnail gallery
function setupThumbnails() {
  const thumbnailContainer = document.getElementById('thumbnailGallery');
  if (!thumbnailContainer) return;
  
  thumbnailContainer.innerHTML = '';
  
  productImages.forEach((imageUrl, index) => {
    const thumbnail = document.createElement('img');
    thumbnail.src = imageUrl;
    thumbnail.alt = `${currentProduct.name} - Image ${index + 1}`;
    thumbnail.className = `thumbnail ${index === 0 ? 'active' : ''}`;
    thumbnail.addEventListener('click', () => switchMainImage(index));
    
    thumbnailContainer.appendChild(thumbnail);
  });
}

// Switch main product image
function switchMainImage(index) {
  if (index < 0 || index >= productImages.length) return;
  
  currentImageIndex = index;
  const mainImage = document.getElementById('mainProductImage');
  if (mainImage) {
    mainImage.src = productImages[index];
  }
  
  // Update active thumbnail
  document.querySelectorAll('.thumbnail').forEach((thumb, i) => {
    thumb.classList.toggle('active', i === index);
  });
}

// Setup image interaction features
function setupImageInteractions() {
  // Zoom functionality
  const zoomBtn = document.getElementById('zoomBtn');
  const mainImage = document.getElementById('mainProductImage');
  
  if (zoomBtn && mainImage) {
    zoomBtn.addEventListener('click', () => openImageModal(currentImageIndex));
    mainImage.addEventListener('click', () => openImageModal(currentImageIndex));
  }
  
  // Fullscreen functionality
  const fullscreenBtn = document.getElementById('fullscreenBtn');
  if (fullscreenBtn) {
    fullscreenBtn.addEventListener('click', () => openImageModal(currentImageIndex));
  }
  
  // Thumbnail navigation arrows
  const prevBtn = document.getElementById('thumbPrev');
  const nextBtn = document.getElementById('thumbNext');
  
  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      const newIndex = currentImageIndex > 0 ? currentImageIndex - 1 : productImages.length - 1;
      switchMainImage(newIndex);
    });
  }
  
  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      const newIndex = currentImageIndex < productImages.length - 1 ? currentImageIndex + 1 : 0;
      switchMainImage(newIndex);
    });
  }
  
  // Keyboard navigation for image gallery
  document.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft' && productImages.length > 1) {
      const newIndex = currentImageIndex > 0 ? currentImageIndex - 1 : productImages.length - 1;
      switchMainImage(newIndex);
    } else if (e.key === 'ArrowRight' && productImages.length > 1) {
      const newIndex = currentImageIndex < productImages.length - 1 ? currentImageIndex + 1 : 0;
      switchMainImage(newIndex);
    }
  });
}

// Setup product badges (NEW, SALE, etc.)
function setupProductBadges(product) {
  const badgesContainer = document.getElementById('productBadges');
  if (!badgesContainer) return;
  
  badgesContainer.innerHTML = '';
  
  // Check for discount/sale badge
  const discount = calculateDiscount(product);
  if (discount > 0) {
    const saleBadge = createBadge('SALE', 'sale');
    badgesContainer.appendChild(saleBadge);
  }
  
  // Check if product is new (created within last 30 days)
  const isNew = isProductNew(product.createdAt);
  if (isNew) {
    const newBadge = createBadge('NEW', 'new');
    badgesContainer.appendChild(newBadge);
  }
}

// Create badge element
function createBadge(text, type) {
  const badge = document.createElement('span');
  badge.className = `badge ${type}`;
  badge.textContent = text;
  return badge;
}

// Populate product header information
function populateProductHeader(product) {
  // Brand and category
  const brandEl = document.getElementById('productBrand');
  const categoryEl = document.getElementById('productCategoryTag');
  
  if (brandEl) brandEl.textContent = product.brand || 'Generic';
  if (categoryEl) categoryEl.textContent = product.category || 'Computer Components';
  
  // Product title
  const titleEl = document.getElementById('productTitle');
  if (titleEl) titleEl.textContent = product.name;
  
  // Rating
  setupProductRating(product);
}

// Setup product rating display
function setupProductRating(product) {
  const rating = product.rating || 4.0;
  const reviewCount = product.reviewCount || 0;
  
  // Update stars
  const starsContainer = document.getElementById('productStars');
  if (starsContainer) {
    starsContainer.innerHTML = generateStarsHTML(rating);
  }
  
  // Update rating text
  const ratingText = document.getElementById('ratingText');
  if (ratingText) {
    ratingText.textContent = `${rating.toFixed(1)} (${reviewCount} reviews)`;
  }
}

// Generate stars HTML
function generateStarsHTML(rating) {
  let starsHTML = '';
  const fullStars = Math.floor(rating);
  const hasHalfStar = rating % 1 >= 0.5;
  
  for (let i = 0; i < 5; i++) {
    if (i < fullStars) {
      starsHTML += '<i class="fas fa-star"></i>';
    } else if (i === fullStars && hasHalfStar) {
      starsHTML += '<i class="fas fa-star-half-alt"></i>';
    } else {
      starsHTML += '<i class="far fa-star"></i>';
    }
  }
  
  return starsHTML;
}

// Populate pricing information
function populatePricing(product) {
  const currentPrice = product.price || 0;
  const originalPrice = product.mrp || product.originalPrice || 0;
  const discount = calculateDiscount(product);
  
  // Current price
  const currentPriceEl = document.getElementById('currentPrice');
  if (currentPriceEl) {
    currentPriceEl.textContent = `₹${currentPrice.toLocaleString('en-IN')}`;
  }
  
  // Original price
  const originalPriceEl = document.getElementById('originalPrice');
  if (originalPriceEl) {
    if (originalPrice > currentPrice) {
      originalPriceEl.textContent = `₹${originalPrice.toLocaleString('en-IN')}`;
      originalPriceEl.style.display = 'inline';
    } else {
      originalPriceEl.style.display = 'none';
    }
  }
  
  // Discount badge
  const discountBadge = document.getElementById('discountBadge');
  if (discountBadge) {
    if (discount > 0) {
      discountBadge.textContent = `${discount}% OFF`;
      discountBadge.style.display = 'inline';
    } else {
      discountBadge.style.display = 'none';
    }
  }
  
  // EMI calculation
  const emiAmount = Math.ceil(currentPrice / 12);
  const emiEl = document.getElementById('emiAmount');
  if (emiEl) {
    emiEl.textContent = emiAmount.toLocaleString('en-IN');
  }
}

// Populate stock and delivery information
function populateStockInfo(product) {
  const stock = product.stock || 0;
  const stockStatus = document.getElementById('stockStatus');
  const addToCartBtn = document.getElementById('addToCartBtn');
  const buyNowBtn = document.getElementById('buyNowBtn');
  const stockAlertBtn = document.getElementById('stockAlertBtn');
  
  if (stockStatus) {
    const statusIcon = stockStatus.querySelector('i');
    const statusText = stockStatus.querySelector('span');
    
    if (stock > 0) {
      stockStatus.className = 'stock-status in-stock';
      if (statusIcon) statusIcon.className = 'fas fa-check-circle';
      if (statusText) statusText.textContent = `In Stock (${stock} available)`;
      
      // Show add to cart/buy now buttons
      if (addToCartBtn) addToCartBtn.style.display = 'flex';
      if (buyNowBtn) buyNowBtn.style.display = 'flex';
      if (stockAlertBtn) stockAlertBtn.style.display = 'none';
    } else {
      stockStatus.className = 'stock-status out-of-stock';
      if (statusIcon) statusIcon.className = 'fas fa-times-circle';
      if (statusText) statusText.textContent = 'Out of Stock';
      
      // Hide add to cart/buy now, show stock alert
      if (addToCartBtn) addToCartBtn.style.display = 'none';
      if (buyNowBtn) buyNowBtn.style.display = 'none';
      if (stockAlertBtn) {
        stockAlertBtn.style.display = 'flex';
        stockAlertBtn.onclick = () => subscribeStockAlert(product._id);
      }
    }
  }
  
  // Delivery date (next business day)
  const deliveryDate = getNextBusinessDay();
  const deliveryEl = document.getElementById('deliveryDate');
  if (deliveryEl) {
    deliveryEl.textContent = deliveryDate;
  }
}

// Setup product options (quantity, variants)
function setupProductOptions(product) {
  const stock = product.stock || 0;
  const quantityInput = document.getElementById('quantity');
  const decreaseBtn = document.getElementById('decreaseQty');
  const increaseBtn = document.getElementById('increaseQty');
  
  if (quantityInput) {
    quantityInput.max = Math.min(stock, 10);
    quantityInput.value = 1;
  }
  
  // Quantity controls
  if (decreaseBtn) {
    decreaseBtn.addEventListener('click', () => {
      const current = parseInt(quantityInput.value);
      if (current > 1) {
        quantityInput.value = current - 1;
      }
    });
  }
  
  if (increaseBtn) {
    increaseBtn.addEventListener('click', () => {
      const current = parseInt(quantityInput.value);
      const max = parseInt(quantityInput.max);
      if (current < max) {
        quantityInput.value = current + 1;
      }
    });
  }
}

// Populate product highlights/features
function populateHighlights(product) {
  const highlightsList = document.getElementById('highlightsList');
  if (!highlightsList) return;
  
  highlightsList.innerHTML = '';
  
  // Get features from product data
  let features = [];
  
  if (product.features && Array.isArray(product.features)) {
    features = product.features;
  } else if (product.highlights && Array.isArray(product.highlights)) {
    features = product.highlights;
  } else {
    // Generate default features based on product info
    features = generateDefaultFeatures(product);
  }
  
  features.forEach(feature => {
    const li = document.createElement('li');
    li.textContent = feature;
    highlightsList.appendChild(li);
  });
}

// Generate default features if none provided
function generateDefaultFeatures(product) {
  const features = [];
  
  if (product.brand) features.push(`Premium ${product.brand} quality`);
  if (product.category) features.push(`${product.category} component`);
  features.push('1 Year manufacturer warranty');
  features.push('Free shipping on orders above ₹500');
  features.push('30-day return policy');
  
  return features;
}

// Populate warranty information
function populateWarrantyInfo(product) {
  const warrantyEl = document.getElementById('warrantyInfo');
  if (warrantyEl) {
    const warranty = product.warranty || '1 Year Manufacturer Warranty';
    warrantyEl.textContent = warranty;
  }
}

// Populate tab content (description, specifications)
function populateTabContent(product) {
  // Description
  const descriptionEl = document.getElementById('productDescription');
  if (descriptionEl) {
    const description = product.description || 'No description available for this product.';
    descriptionEl.innerHTML = `<p>${description}</p>`;
  }
  
  // Specifications
  setupSpecifications(product);
  
  // Setup tab functionality
  setupTabNavigation();
}

// Setup specifications table
function setupSpecifications(product) {
  const specsTable = document.getElementById('specificationsTable');
  if (!specsTable) return;
  
  specsTable.innerHTML = '';
  
  // Get specifications
  let specs = {};
  
  if (product.specifications && typeof product.specifications === 'object') {
    specs = product.specifications;
  } else {
    // Generate basic specs from product data
    specs = generateBasicSpecs(product);
  }
  
  Object.entries(specs).forEach(([key, value]) => {
    const specRow = document.createElement('div');
    specRow.className = 'spec-row';
    
    specRow.innerHTML = `
      <div class="spec-label">${key}</div>
      <div class="spec-value">${value}</div>
    `;
    
    specsTable.appendChild(specRow);
  });
}

// Generate basic specifications
function generateBasicSpecs(product) {
  const specs = {};
  
  if (product.brand) specs['Brand'] = product.brand;
  if (product.category) specs['Category'] = product.category;
  if (product.name) specs['Model'] = product.name;
  specs['SKU'] = product._id || 'N/A';
  specs['Warranty'] = product.warranty || '1 Year';
  
  return specs;
}

// Setup tab navigation
function setupTabNavigation() {
  const tabBtns = document.querySelectorAll('.tab-btn');
  const tabPanes = document.querySelectorAll('.tab-pane');
  
  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const targetTab = btn.dataset.tab;
      
      // Remove active class from all buttons and panes
      tabBtns.forEach(b => b.classList.remove('active'));
      tabPanes.forEach(p => p.classList.remove('active'));
      
      // Add active class to clicked button and corresponding pane
      btn.classList.add('active');
      const targetPane = document.getElementById(targetTab);
      if (targetPane) {
        targetPane.classList.add('active');
      }
    });
  });
}

// Initialize interactive features
function initializeInteractions() {
  setupActionButtons();
  setupWishlistFeature();
}

// Setup action buttons (Add to Cart, Buy Now)
function setupActionButtons() {
  const addToCartBtn = document.getElementById('addToCartBtn');
  const buyNowBtn = document.getElementById('buyNowBtn');
  
  if (addToCartBtn) {
    addToCartBtn.addEventListener('click', handleAddToCart);
  }
  
  if (buyNowBtn) {
    buyNowBtn.addEventListener('click', handleBuyNow);
  }
}

// Handle add to cart functionality
function handleAddToCart() {
  if (!isUserLoggedIn()) {
    alert('Please login to add products to TechBuildur cart.');
    window.location.href = '../html/login.html';
    return;
  }
  
  if (!currentProduct) {
    alert('Product information not loaded. Please refresh the page.');
    return;
  }
  
  if (currentProduct.stock <= 0) {
    alert('This product is currently out of stock.');
    return;
  }
  
  const quantity = parseInt(document.getElementById('quantity').value) || 1;
  addProductToCart(currentProduct, quantity);
  
  // Show success message
  showNotification('Product added to cart successfully!', 'success');
  updateCartCount();
}

// Handle buy now functionality
function handleBuyNow() {
  if (!isUserLoggedIn()) {
    alert('Please login to purchase products.');
    window.location.href = '../html/login.html';
    return;
  }
  
  if (!currentProduct) {
    alert('Product information not loaded. Please refresh the page.');
    return;
  }
  
  if (currentProduct.stock <= 0) {
    alert('This product is currently out of stock.');
    return;
  }
  
  // Add to cart first, then redirect to checkout
  const quantity = parseInt(document.getElementById('quantity').value) || 1;
  addProductToCart(currentProduct, quantity);
  
  // Redirect to checkout
  window.location.href = '../html/checkout.html';
}

// Add product to cart
function addProductToCart(product, quantity) {
  let cart = JSON.parse(localStorage.getItem('cart')) || [];
  
  const existingItem = cart.find(item => item.id === product._id);
  
  if (existingItem) {
    existingItem.quantity += quantity;
  } else {
    cart.push({
      id: product._id,
      name: product.name,
      price: product.price,
      image: product.image || product.images?.[0],
      quantity: quantity,
      brand: product.brand,
      category: product.category
    });
  }
  
  localStorage.setItem('cart', JSON.stringify(cart));
}

// Setup wishlist functionality
function setupWishlistFeature() {
  const wishlistBtn = document.getElementById('wishlistBtn');
  if (!wishlistBtn) return;
  
  wishlistBtn.addEventListener('click', () => {
    if (!isUserLoggedIn()) {
      alert('Please login to add items to wishlist.');
      return;
    }
    
    // Toggle wishlist
    const icon = wishlistBtn.querySelector('i');
    if (icon.classList.contains('far')) {
      icon.classList.replace('far', 'fas');
      showNotification('Added to wishlist', 'success');
    } else {
      icon.classList.replace('fas', 'far');
      showNotification('Removed from wishlist', 'info');
    }
  });
}

// Check if user is logged in
function isUserLoggedIn() {
  const userInfo = JSON.parse(localStorage.getItem('userInfo')) || 
                   JSON.parse(localStorage.getItem('techbuildUser'));
  const token = localStorage.getItem('techbuildToken');
  
  return (userInfo && userInfo.token) || (userInfo && token);
}

// Update cart count in header
function updateCartCount() {
  const cart = JSON.parse(localStorage.getItem('cart')) || [];
  const cartCount = cart.reduce((total, item) => total + item.quantity, 0);
  
  const cartCountEl = document.getElementById('cartCount');
  if (cartCountEl) {
    cartCountEl.textContent = cartCount;
    cartCountEl.style.display = cartCount > 0 ? 'flex' : 'none';
  }
}

// Load related products
async function loadRelatedProducts(category) {
  try {
    const response = await fetch(`http://localhost:5000/api/products?category=${encodeURIComponent(category)}&limit=4`);
    const products = await response.json();
    
    const relatedContainer = document.getElementById('relatedProducts');
    if (!relatedContainer) return;
    
    relatedContainer.innerHTML = '';
    
    // Filter out current product and take first 4
    const relatedProducts = products.filter(p => p._id !== currentProduct._id).slice(0, 4);
    
    relatedProducts.forEach(product => {
      const productCard = createRelatedProductCard(product);
      relatedContainer.appendChild(productCard);
    });
    
  } catch (error) {
    console.error('Error loading related products:', error);
  }
}

// Create related product card
function createRelatedProductCard(product) {
  const card = document.createElement('div');
  card.className = 'related-product-card';
  card.onclick = () => {
    window.location.href = `product-details.html?id=${product._id}`;
  };
  
  const imageUrl = getImageUrl(product.image || product.images?.[0]);
  const discount = calculateDiscount(product);
  
  card.innerHTML = `
    <div class="related-image">
      <img src="${imageUrl}" alt="${product.name}" />
      ${discount > 0 ? `<span class="badge sale">${discount}% OFF</span>` : ''}
    </div>
    <div class="related-info">
      <h4>${product.name}</h4>
      <div class="related-price">
        <span class="current">₹${product.price.toLocaleString('en-IN')}</span>
        ${product.mrp > product.price ? `<span class="original">₹${product.mrp.toLocaleString('en-IN')}</span>` : ''}
      </div>
    </div>
  `;
  
  return card;
}

// Utility Functions
function getImageUrl(imagePath) {
  if (!imagePath) return 'https://via.placeholder.com/400x300?text=No+Image';
  if (imagePath.startsWith('http')) return imagePath;
  if (imagePath.startsWith('/uploads/')) return `http://localhost:5000${imagePath}`;
  return `http://localhost:5000/uploads/${imagePath}`;
}

function calculateDiscount(product) {
  const currentPrice = product.price || 0;
  const originalPrice = product.mrp || product.originalPrice || 0;
  
  if (originalPrice > currentPrice) {
    return Math.round(((originalPrice - currentPrice) / originalPrice) * 100);
  }
  
  return product.discount || 0;
}

function isProductNew(createdAt) {
  if (!createdAt) return false;
  const createdDate = new Date(createdAt);
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  return createdDate > thirtyDaysAgo;
}

function getNextBusinessDay() {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  
  // If tomorrow is weekend, add days to get to Monday
  if (tomorrow.getDay() === 0) { // Sunday
    tomorrow.setDate(tomorrow.getDate() + 1);
  } else if (tomorrow.getDay() === 6) { // Saturday
    tomorrow.setDate(tomorrow.getDate() + 2);
  }
  
  return tomorrow.toLocaleDateString('en-IN', { 
    weekday: 'long', 
    month: 'short', 
    day: 'numeric' 
  });
}

function showLoading(show) {
  const loadingEl = document.getElementById('loading');
  if (loadingEl) {
    loadingEl.style.display = show ? 'block' : 'none';
  }
  
  document.body.classList.toggle('loading', show);
}

function showError(message) {
  const errorContainer = document.createElement('div');
  errorContainer.className = 'error-message';
  errorContainer.innerHTML = `
    <div class="error-content">
      <i class="fas fa-exclamation-triangle"></i>
      <h3>Error</h3>
      <p>${message}</p>
      <button onclick="window.location.reload()">Retry</button>
    </div>
  `;
  
  document.body.appendChild(errorContainer);
}

function showNotification(message, type = 'info') {
  // Remove existing notifications
  const existingNotifications = document.querySelectorAll('.notification');
  existingNotifications.forEach(notif => notif.remove());
  
  const notification = document.createElement('div');
  notification.className = `notification ${type}`;
  notification.innerHTML = `
    <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'times-circle' : type === 'warning' ? 'exclamation-triangle' : 'info-circle'}"></i>
    <span>${message}</span>
    <button class="notification-close" onclick="this.parentElement.remove()">
      <i class="fas fa-times"></i>
    </button>
  `;
  
  // Add notification styles if not already present
  if (!document.querySelector('#notification-styles')) {
    const styles = document.createElement('style');
    styles.id = 'notification-styles';
    styles.textContent = `
      .notification {
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 15px 20px;
        border-radius: 8px;
        color: white;
        font-weight: 500;
        z-index: 10001;
        animation: slideInRight 0.3s ease;
        max-width: 350px;
        word-wrap: break-word;
        display: flex;
        align-items: center;
        gap: 10px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
      }
      .notification.success { background: #2ECC71; }
      .notification.error { background: #e53935; }
      .notification.info { background: #0A84FF; }
      .notification.warning { background: #f39c12; }
      .notification-close {
        background: none;
        border: none;
        color: white;
        cursor: pointer;
        padding: 5px;
        margin-left: auto;
        border-radius: 50%;
        transition: background 0.2s;
      }
      .notification-close:hover {
        background: rgba(255,255,255,0.2);
      }
      @keyframes slideInRight {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
      }
      @keyframes slideOutRight {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(100%); opacity: 0; }
      }
      @media (max-width: 480px) {
        .notification {
          right: 10px;
          left: 10px;
          max-width: none;
        }
      }
    `;
    document.head.appendChild(styles);
  }
  
  document.body.appendChild(notification);
  
  // Auto remove after 4 seconds
  setTimeout(() => {
    if (notification.parentElement) {
      notification.style.animation = 'slideOutRight 0.3s ease';
      setTimeout(() => {
        if (notification.parentElement) {
          notification.remove();
        }
      }, 300);
    }
  }, 4000);
}

// Image modal functionality
function openImageModal(imageIndex) {
  const modal = document.createElement('div');
  modal.className = 'image-modal active';
  modal.innerHTML = `
    <div class="modal-content">
      <span class="modal-close">&times;</span>
      <img src="${productImages[imageIndex]}" alt="Product Image" class="modal-image">
      <div class="modal-navigation">
        <button class="modal-nav-btn" id="prevImage">
          <i class="fas fa-chevron-left"></i>
        </button>
        <button class="modal-nav-btn" id="nextImage">
          <i class="fas fa-chevron-right"></i>
        </button>
      </div>
    </div>
  `;
  
  document.body.appendChild(modal);
  document.body.classList.add('no-scroll');
  
  // Close modal events
  modal.querySelector('.modal-close').onclick = closeImageModal;
  modal.onclick = (e) => {
    if (e.target === modal) closeImageModal();
  };
  
  // Navigation events
  let currentModalIndex = imageIndex;
  
  modal.querySelector('#prevImage').onclick = () => {
    currentModalIndex = (currentModalIndex - 1 + productImages.length) % productImages.length;
    modal.querySelector('.modal-image').src = productImages[currentModalIndex];
  };
  
  modal.querySelector('#nextImage').onclick = () => {
    currentModalIndex = (currentModalIndex + 1) % productImages.length;
    modal.querySelector('.modal-image').src = productImages[currentModalIndex];
  };
  
  // Keyboard navigation
  document.addEventListener('keydown', handleModalKeyboard);
}

// Stock Alert Subscription
async function subscribeStockAlert(productId) {
  const user = JSON.parse(localStorage.getItem('techbuildUser')) || 
               JSON.parse(localStorage.getItem('userInfo'));
  
  if (!user || !user.token) {
    if (window.toast) {
      window.toast.show('Please login to subscribe to stock alerts', 'warning');
    }
    setTimeout(() => {
      window.location.href = '../html/login.html';
    }, 2000);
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
        productId: productId,
        email: user.email
      })
    });
    
    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.message || 'Failed to subscribe');
    }
    
    // Update button
    const stockAlertBtn = document.getElementById('stockAlertBtn');
    if (stockAlertBtn) {
      stockAlertBtn.innerHTML = '<i class="fas fa-check"></i><span>Alert Subscribed!</span>';
      stockAlertBtn.disabled = true;
      stockAlertBtn.style.background = 'var(--color-success)';
    }
    
    if (window.toast) {
      window.toast.show('You will be notified when this product is back in stock!', 'success');
    }
  } catch (error) {
    console.error('Stock alert error:', error);
    if (window.toast) {
      window.toast.show(error.message || 'Failed to subscribe to stock alert', 'error');
    }
  }
}

function closeImageModal() {
  const modal = document.querySelector('.image-modal');
  if (modal) {
    modal.remove();
    document.body.classList.remove('no-scroll');
    document.removeEventListener('keydown', handleModalKeyboard);
  }
}

function handleModalKeyboard(e) {
  if (e.key === 'Escape') {
    closeImageModal();
  } else if (e.key === 'ArrowLeft') {
    document.getElementById('prevImage')?.click();
  } else if (e.key === 'ArrowRight') {
    document.getElementById('nextImage')?.click();
  }
}
