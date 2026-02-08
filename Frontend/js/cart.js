// ===== 🛒 ENHANCED CART FUNCTIONALITY - MODERN DESIGN =====

let cart = JSON.parse(localStorage.getItem('cart')) || [];
let appliedPromoCode = localStorage.getItem('appliedPromoCode') || null;
let promoDiscount = parseFloat(localStorage.getItem('promoDiscount')) || 0;
let selectedShipping = parseInt(localStorage.getItem('selectedShipping')) || 0;

// Promo codes database
const promoCodes = {
  'WELCOME10': { discount: 10, type: 'percentage', description: '10% off TechBuildur order' },
  'SAVE500': { discount: 500, type: 'fixed', description: '₹500 off TechBuildur order' },
  'TECHBUILD15': { discount: 15, type: 'percentage', description: '15% off TechBuildur order' },
  'NEWUSER': { discount: 20, type: 'percentage', description: '20% off for new users' }
};

// Initialize cart on page load
document.addEventListener('DOMContentLoaded', function() {
  updateCartDisplay();
  updateCartCount();
  initializeShippingOptions();
  
  // Auto-hide elements if cart is empty
  if (cart.length === 0) {
    hideCartElements();
  }
  
  // Load recommended products
  loadRecommendedProducts();
  
  // Handle promo code input on Enter key
  const promoInput = document.getElementById('promoCode');
  if (promoInput) {
    promoInput.addEventListener('keypress', function(e) {
      if (e.key === 'Enter') {
        applyPromoCode();
      }
    });
  }
});

function updateCartDisplay() {
  const cartItemsContainer = document.getElementById('cartItems');
  const emptyCartElement = document.getElementById('emptyCart');
  const itemsCountElement = document.getElementById('itemsCount');
  
  // Clear previous content
  if (cartItemsContainer) cartItemsContainer.innerHTML = '';
  
  if (cart.length === 0) {
    showEmptyCart();
    return;
  }
  
  hideEmptyCart();
  
  // Update items count
  const totalItems = cart.reduce((total, item) => total + item.quantity, 0);
  if (itemsCountElement) {
    itemsCountElement.textContent = `${totalItems} item${totalItems !== 1 ? 's' : ''}`;
  }
  
  // Render cart items
  if (cartItemsContainer) {
    cart.forEach((item, index) => {
      const cartItemElement = createCartItemElement(item, index);
      cartItemsContainer.appendChild(cartItemElement);
    });
  }
  
  // Update summary
  updateCartSummary();
  updateCartCount();
  
  // Save to localStorage - CRITICAL FIX
  try {
    localStorage.setItem('cart', JSON.stringify(cart));
    console.log('Cart saved to localStorage:', cart);
  } catch (error) {
    console.error('Failed to save cart to localStorage:', error);
  }
}

function createCartItemElement(item, index) {
  const cartItem = document.createElement('div');
  cartItem.className = 'cart-item';
  cartItem.innerHTML = `
    <img src="${getImageUrl(item.image)}" alt="${item.name}" class="cart-item-image" onerror="this.src='https://via.placeholder.com/120x120?text=No+Image'">
    <div class="cart-item-details">
      <h3 class="cart-item-name">${item.name}</h3>
      <div class="cart-item-price">₹${formatPrice(item.price)}</div>
      <div class="cart-item-controls">
        <div class="quantity-controls">
          <button class="quantity-btn" onclick="updateQuantity('${item.id}', -1)" ${item.quantity <= 1 ? 'disabled' : ''}>
            <i class="fas fa-minus"></i>
          </button>
          <span class="quantity-value">${item.quantity}</span>
          <button class="quantity-btn" onclick="updateQuantity('${item.id}', 1)">
            <i class="fas fa-plus"></i>
          </button>
        </div>
        <button class="remove-btn" onclick="removeFromCart('${item.id}')">
          <i class="fas fa-trash"></i>
          Remove
        </button>
      </div>
    </div>
  `;
  return cartItem;
}

function getImageUrl(imgPath) {
  if (!imgPath || imgPath === '/uploads/default-product.png') {
    return 'https://via.placeholder.com/120x120?text=No+Image';
  }
  if (imgPath.startsWith('http')) {
    return imgPath;
  }
  if (imgPath.startsWith('/')) {
    return `http://localhost:5000${imgPath}`;
  }
  return `http://localhost:5000/uploads/${imgPath}`;
}

function formatPrice(price) {
  return new Intl.NumberFormat('en-IN').format(price);
}

function updateQuantity(productId, change) {
  console.log(`Updating quantity for product: ${productId}, change: ${change}`);
  const itemIndex = cart.findIndex(item => item.id === productId);
  
  if (itemIndex !== -1) {
    const oldQuantity = cart[itemIndex].quantity;
    cart[itemIndex].quantity += change;
    
    // Remove item if quantity becomes 0
    if (cart[itemIndex].quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    
    // Immediately save to localStorage
    try {
      localStorage.setItem('cart', JSON.stringify(cart));
      console.log(`Quantity updated from ${oldQuantity} to ${cart[itemIndex].quantity}`);
    } catch (error) {
      console.error('Error saving cart:', error);
    }
    
    updateCartDisplay();
    showNotification('Cart updated successfully', 'success');
  }
}

// FIXED removeFromCart function with proper persistence
function removeFromCart(productId) {
  console.log(`🗑️ Attempting to remove product: ${productId}`);
  console.log('Current cart before removal:', cart);
  
  const itemIndex = cart.findIndex(item => item.id === productId);
  
  if (itemIndex !== -1) {
    const itemName = cart[itemIndex].name;
    
    // Remove item from cart array
    cart.splice(itemIndex, 1);
    console.log(`✅ Removed ${itemName} from cart. New cart length: ${cart.length}`);
    console.log('Cart after removal:', cart);
    
    // CRITICAL: Immediately save to localStorage with error handling
    try {
      localStorage.setItem('cart', JSON.stringify(cart));
      console.log('✅ Cart successfully saved to localStorage');
      
      // Verify the save worked
      const savedCart = JSON.parse(localStorage.getItem('cart') || '[]');
      console.log('Verified saved cart:', savedCart);
      
    } catch (error) {
      console.error('❌ Error saving cart to localStorage:', error);
      showNotification('Failed to update cart', 'error');
      return;
    }
    
    // Update display
    updateCartDisplay();
    
    // Trigger storage event for other tabs/pages to sync
    try {
      window.dispatchEvent(new StorageEvent('storage', {
        key: 'cart',
        oldValue: null,
        newValue: JSON.stringify(cart),
        storageArea: localStorage
      }));
      console.log('✅ Storage event dispatched');
    } catch (error) {
      console.warn('⚠️ Could not dispatch storage event:', error);
    }
    
    showNotification(`${itemName} removed from cart`, 'success');
  } else {
    console.warn(`❌ Product ${productId} not found in cart`);
    showNotification('Item not found in cart', 'error');
  }
}

function clearCart() {
  if (cart.length === 0) {
    showNotification('Cart is already empty', 'info');
    return;
  }
  
  if (confirm('Are TechBuildu sure TechBuildu want to clear TechBuildur cart? This action cannot be undone.')) {
    cart = [];
    appliedPromoCode = null;
    promoDiscount = 0;
    selectedShipping = 0;
    
    // Clear all cart-related data from localStorage
    try {
      localStorage.removeItem('cart');
      localStorage.removeItem('appliedPromoCode');
      localStorage.removeItem('promoDiscount');
      localStorage.removeItem('selectedShipping');
      console.log('✅ Cart and related data cleared from localStorage');
    } catch (error) {
      console.error('Error clearing localStorage:', error);
    }
    
    updateCartDisplay();
    clearPromoCode();
    showNotification('Cart cleared successfully', 'success');
  }
}

function updateCartSummary() {
  const subtotal = cart.reduce((total, item) => total + (item.price * item.quantity), 0);
  const totalItems = cart.reduce((total, item) => total + item.quantity, 0);
  
  // Apply discount
  let discount = 0;
  if (appliedPromoCode && promoCodes[appliedPromoCode]) {
    const promoData = promoCodes[appliedPromoCode];
    if (promoData.type === 'percentage') {
      discount = (subtotal * promoData.discount) / 100;
    } else {
      discount = promoData.discount;
    }
  }
  
  const finalTotal = subtotal - discount + selectedShipping;
  
  // Update UI elements safely
  const totalItemsEl = document.getElementById('totalItems');
  const subtotalEl = document.getElementById('subtotal');
  const totalAmountEl = document.getElementById('totalAmount');
  
  if (totalItemsEl) totalItemsEl.textContent = totalItems;
  if (subtotalEl) subtotalEl.textContent = formatPrice(subtotal);
  if (totalAmountEl) totalAmountEl.textContent = formatPrice(Math.max(0, finalTotal));
  
  // Update shipping display
  const shippingElement = document.getElementById('shippingAmount');
  if (shippingElement) {
    if (selectedShipping === 0) {
      shippingElement.textContent = 'Free';
    } else {
      shippingElement.textContent = `₹${formatPrice(selectedShipping)}`;
    }
  }
  
  // Update discount display
  const discountRow = document.getElementById('discountRow');
  const discountAmount = document.getElementById('discountAmount');
  
  if (discount > 0 && discountRow && discountAmount) {
    discountRow.style.display = 'flex';
    discountAmount.textContent = formatPrice(discount);
  } else if (discountRow) {
    discountRow.style.display = 'none';
  }
  
  // Enable/disable checkout button
  const checkoutBtn = document.getElementById('checkoutBtn');
  if (checkoutBtn) {
    checkoutBtn.disabled = cart.length === 0;
  }
}

function updateCartCount() {
  const cartCount = document.getElementById('cartCount');
  if (cartCount) {
    const totalItems = cart.reduce((total, item) => total + item.quantity, 0);
    cartCount.textContent = totalItems;
  }
}

function showEmptyCart() {
  const emptyCart = document.getElementById('emptyCart');
  if (emptyCart) emptyCart.style.display = 'block';
  hideCartElements();
}

function hideEmptyCart() {
  const emptyCart = document.getElementById('emptyCart');
  if (emptyCart) emptyCart.style.display = 'none';
  showCartElements();
}

function hideCartElements() {
  const elementsToHide = ['shippingOptions', 'clearCartBtn'];
  elementsToHide.forEach(elementId => {
    const element = document.getElementById(elementId);
    if (element) element.style.display = 'none';
  });
}

function showCartElements() {
  const elementsToShow = ['shippingOptions', 'clearCartBtn'];
  elementsToShow.forEach(elementId => {
    const element = document.getElementById(elementId);
    if (element) element.style.display = 'block';
  });
}

function initializeShippingOptions() {
  const shippingInputs = document.querySelectorAll('input[name="shipping"]');
  shippingInputs.forEach(input => {
    input.addEventListener('change', function() {
      selectedShipping = parseInt(this.value);
      localStorage.setItem('selectedShipping', selectedShipping);
      updateCartSummary();
    });
    
    // Set selected shipping option
    if (parseInt(input.value) === selectedShipping) {
      input.checked = true;
    }
  });
}

function applyPromoCode() {
  const promoInput = document.getElementById('promoCode');
  const code = promoInput ? promoInput.value.trim().toUpperCase() : '';
  
  if (!code) {
    showPromoMessage('Please enter a promo code', 'error');
    return;
  }
  
  if (cart.length === 0) {
    showPromoMessage('Add items to cart before applying promo code', 'error');
    return;
  }
  
  if (promoCodes[code]) {
    appliedPromoCode = code;
    localStorage.setItem('appliedPromoCode', code);
    
    const promoData = promoCodes[code];
    showPromoMessage(`✓ Promo code applied! ${promoData.description}`, 'success');
    
    if (promoInput) promoInput.value = '';
    updateCartSummary();
  } else {
    showPromoMessage('Invalid promo code. Please try again.', 'error');
  }
}

function showPromoMessage(message, type) {
  const promoMessage = document.getElementById('promoMessage');
  if (promoMessage) {
    promoMessage.textContent = message;
    promoMessage.className = `promo-message ${type}`;
    
    // Clear message after 3 seconds
    setTimeout(() => {
      promoMessage.textContent = '';
      promoMessage.className = 'promo-message';
    }, 3000);
  }
}

function clearPromoCode() {
  appliedPromoCode = null;
  promoDiscount = 0;
  localStorage.removeItem('appliedPromoCode');
  localStorage.removeItem('promoDiscount');
  updateCartSummary();
}

function proceedToCheckout() {
  if (cart.length === 0) {
    showNotification('TechBuildur cart is empty', 'error');
    return;
  }
  
  // Prepare checkout data
  const checkoutData = {
    items: cart,
    subtotal: cart.reduce((total, item) => total + (item.price * item.quantity), 0),
    shipping: selectedShipping,
    promoCode: appliedPromoCode,
    discount: appliedPromoCode ? calculateDiscount() : 0
  };
  
  // Store checkout data
  localStorage.setItem('checkoutData', JSON.stringify(checkoutData));
  
  // Navigate to checkout page
  window.location.href = '../html/checkout.html';
}

function calculateDiscount() {
  if (!appliedPromoCode || !promoCodes[appliedPromoCode]) return 0;
  
  const subtotal = cart.reduce((total, item) => total + (item.price * item.quantity), 0);
  const promoData = promoCodes[appliedPromoCode];
  
  if (promoData.type === 'percentage') {
    return (subtotal * promoData.discount) / 100;
  } else {
    return promoData.discount;
  }
}

function showNotification(message, type) {
  // Create notification element if it doesn't exist
  let notification = document.getElementById('notification');
  if (!notification) {
    notification = document.createElement('div');
    notification.id = 'notification';
    notification.className = 'notification';
    
    // Add notification styles
    notification.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      padding: 15px 20px;
      border-radius: 8px;
      color: white;
      font-weight: 500;
      z-index: 10000;
      transform: translateX(100%);
      transition: transform 0.3s ease;
    `;
    
    document.body.appendChild(notification);
  }
  
  // Set notification styles based on type
  switch (type) {
    case 'success':
      notification.style.backgroundColor = '#2ECC71';
      break;
    case 'error':
      notification.style.backgroundColor = '#e53935';
      break;
    case 'info':
      notification.style.backgroundColor = '#0A84FF';
      break;
    default:
      notification.style.backgroundColor = '#666666';
  }
  
  notification.textContent = message;
  notification.style.transform = 'translateX(0)';
  
  // Auto-hide notification after 3 seconds
  setTimeout(() => {
    notification.style.transform = 'translateX(100%)';
  }, 3000);
}

// Add to cart function (for recommended products)
function addToCart(product) {
  const existingItem = cart.find(item => item.id === product.id);
  
  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    cart.push({ ...product, quantity: 1 });
  }
  
  // Save immediately
  try {
    localStorage.setItem('cart', JSON.stringify(cart));
  } catch (error) {
    console.error('Error saving cart:', error);
  }
  
  updateCartDisplay();
  showNotification('Product added to cart successfully!', 'success');
}

// Load recommended products
function loadRecommendedProducts() {
  const recommendedContainer = document.getElementById('recommendedProducts');
  if (!recommendedContainer) return;
  
  // Sample recommended products
  const recommendations = [
    {
      id: 'rec1',
      name: 'Gaming Mouse',
      price: 1299,
      image: 'https://via.placeholder.com/60x60?text=Mouse'
    },
    {
      id: 'rec2',
      name: 'USB Cable',
      price: 299,
      image: 'https://via.placeholder.com/60x60?text=USB+Cable'
    },
    {
      id: 'rec3',
      name: 'Screen Cleaner',
      price: 199,
      image: 'https://via.placeholder.com/60x60?text=Cleaner'
    }
  ];
  
  recommendedContainer.innerHTML = recommendations.map(product => `
    <div class="recommended-product" onclick="addToCart(${JSON.stringify(product).replace(/"/g, '&quot;')})">
      <img src="${product.image}" alt="${product.name}">
      <div class="recommended-product-info">
        <h5>${product.name}</h5>
        <div class="recommended-product-price">₹${formatPrice(product.price)}</div>
      </div>
    </div>
  `).join('');
}