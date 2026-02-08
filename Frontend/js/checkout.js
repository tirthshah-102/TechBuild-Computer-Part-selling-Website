// Enhanced Checkout JavaScript with modern features

// State management
let cart = [];
let isSubmitting = false;
let appliedCoupon = null;
let discount = 0;

// Initialize checkout page
document.addEventListener('DOMContentLoaded', () => {
  console.log('Checkout page initializing...');
  initializeAuth();
  loadCartData();
  setupFormValidation();
  updateOrderSummary();
  setupCartSynchronization();
  autoPopulateUserInfo(); // Auto-detect and populate user information
  console.log('Checkout page initialization complete');
});

// Setup real-time cart synchronization
function setupCartSynchronization() {
  // Listen for storage changes (cart updates from other tabs/pages)
  window.addEventListener('storage', (e) => {
    if (e.key === 'cart') {
      console.log('Cart updated from another page, refreshing...');
      loadCartData();
    }
  });
  
  // Poll for cart changes every 2 seconds (for same-page updates)
  setInterval(() => {
    const currentCart = JSON.parse(localStorage.getItem('cart')) || [];
    if (JSON.stringify(currentCart) !== JSON.stringify(cart)) {
      console.log('Cart changes detected, updating...');
      loadCartData();
    }
  }, 2000);
  
  console.log('Cart synchronization setup complete');
}

// Authentication check
function initializeAuth() {
  let user = JSON.parse(localStorage.getItem('techbuildUser'));
  let token = localStorage.getItem('techbuildToken');
  
  if (!user || !token) {
    const alt = JSON.parse(localStorage.getItem('userInfo'));
    if (!alt || !alt.token) {
      showNotification('Please login to continue.', 'error');
      setTimeout(() => {
        window.location.href = '../html/login.html';
      }, 2000);
      return;
    }
  }
  console.log('Authentication verified');
}

// Load cart data
function loadCartData() {
  const newCart = JSON.parse(localStorage.getItem('cart')) || [];
  
  // Check if cart has actually changed
  if (JSON.stringify(newCart) === JSON.stringify(cart)) {
    return; // No changes, skip update
  }
  
  cart = newCart;
  console.log(`Cart updated with ${cart.length} items`);
  
  if (cart.length === 0) {
    showEmptyCart();
    return;
  }
  
  updateOrderSummary();
}

// Update order summary
function updateOrderSummary() {
  const orderItems = document.getElementById('orderItems');
  const itemCount = document.getElementById('itemCount');
  const subtotalElement = document.getElementById('subtotal');
  const taxElement = document.getElementById('tax');
  const orderTotal = document.getElementById('orderTotal');
  
  if (!orderItems) return;
  
  if (cart.length === 0) {
    showEmptyCart();
    return;
  }
  
  // Re-enable checkout button if it was disabled
  const checkoutBtn = document.querySelector('.place-order-btn');
  if (checkoutBtn) {
    checkoutBtn.disabled = false;
    checkoutBtn.style.opacity = '1';
    checkoutBtn.style.cursor = 'pointer';
  }
  
  // Calculate totals
  const subtotal = cart.reduce((total, item) => total + (item.price * item.quantity), 0);
  const discountAmount = discount;
  const subtotalAfterDiscount = subtotal - discountAmount;
  const tax = subtotalAfterDiscount * 0.18; // 18% tax
  const total = subtotalAfterDiscount + tax;
  
  // Update item count with animation
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const newItemText = `${totalItems} item${totalItems !== 1 ? 's' : ''}`;
  
  if (itemCount && itemCount.textContent !== newItemText) {
    itemCount.style.transform = 'scale(1.1)';
    itemCount.textContent = newItemText;
    setTimeout(() => {
      itemCount.style.transform = 'scale(1)';
    }, 200);
  }
  
  // Render cart items with fade-in animation
  let itemsHTML = '';
  cart.forEach((item, index) => {
    itemsHTML += `
      <div class="order-item" style="animation: fadeIn 0.3s ease ${index * 0.1}s both;">
        <img src="${getImageUrl(item.image)}" alt="${item.name}" class="item-image" onerror="this.src='https://via.placeholder.com/60x60?text=No+Image'">
        <div class="item-details">
          <div class="item-name">${item.name}</div>
          <div class="item-quantity">Qty: ${item.quantity}</div>
        </div>
        <div class="item-price">₹${(item.price * item.quantity).toLocaleString()}</div>
      </div>
    `;
  });
  
  // Update with smooth transition
  if (orderItems.innerHTML !== itemsHTML) {
    orderItems.style.opacity = '0.7';
    orderItems.innerHTML = itemsHTML;
    setTimeout(() => {
      orderItems.style.opacity = '1';
    }, 150);
  }
  
  // Update price breakdown with number animation
  animateNumberChange(subtotalElement, subtotal);
  
  // Update discount if exists
  const discountRow = document.querySelector('.discount-row');
  if (discountAmount > 0) {
    if (!discountRow) {
      const taxRow = taxElement.closest('.summary-row');
      const discountHTML = `
        <div class="summary-row discount-row" style="color: var(--color-success);">
          <span>Discount ${appliedCoupon ? `(${appliedCoupon.code})` : ''}</span>
          <span id="discount">-₹${discountAmount.toLocaleString()}</span>
        </div>
      `;
      taxRow.insertAdjacentHTML('beforebegin', discountHTML);
    } else {
      const discountElement = document.getElementById('discount');
      animateNumberChange(discountElement, -discountAmount);
    }
  } else if (discountRow) {
    discountRow.remove();
  }
  
  animateNumberChange(taxElement, tax);
  animateNumberChange(orderTotal, total);
}

// Animate number changes in price elements
function animateNumberChange(element, newValue) {
  if (!element) return;
  
  const formattedValue = `₹${newValue.toLocaleString()}`;
  if (element.textContent !== formattedValue) {
    element.style.transform = 'scale(1.05)';
    element.style.color = 'var(--color-primary)';
    element.textContent = formattedValue;
    
    setTimeout(() => {
      element.style.transform = 'scale(1)';
      element.style.color = '';
    }, 300);
  }
}

// Show empty cart state
function showEmptyCart() {
  const orderItems = document.getElementById('orderItems');
  const itemCount = document.getElementById('itemCount');
  const subtotalElement = document.getElementById('subtotal');
  const taxElement = document.getElementById('tax');
  const orderTotal = document.getElementById('orderTotal');
  
  if (orderItems) {
    orderItems.innerHTML = `
      <div style="text-align: center; padding: 40px 20px; color: var(--text-muted); animation: fadeIn 0.5s ease;">
        <i class="fas fa-shopping-cart" style="font-size: 3rem; margin-bottom: 15px; opacity: 0.5;"></i>
        <h4 style="margin-bottom: 10px; color: var(--text-main);">TechBuildur cart is empty</h4>
        <p style="margin-bottom: 20px;">Add some products to continue with checkout</p>
        <a href="../html/products.html" style="
          display: inline-block;
          padding: 12px 24px;
          background: var(--color-primary);
          color: white;
          text-decoration: none;
          border-radius: 8px;
          font-weight: 600;
          transition: all 0.3s ease;
        " onmouseover="this.style.transform='translateY(-2px)'" onmouseout="this.style.transform='translateY(0)'">
          <i class="fas fa-shopping-bag" style="margin-right: 8px;"></i>
          Continue Shopping
        </a>
      </div>
    `;
  }
  
  if (itemCount) {
    itemCount.textContent = '0 items';
    itemCount.style.transform = 'scale(1.1)';
    setTimeout(() => {
      itemCount.style.transform = 'scale(1)';
    }, 200);
  }
  
  // Reset price breakdown
  if (subtotalElement) subtotalElement.textContent = '₹0';
  if (taxElement) taxElement.textContent = '₹0';
  if (orderTotal) orderTotal.textContent = '₹0';
  
  // Disable checkout button with animation
  const checkoutBtn = document.querySelector('.place-order-btn');
  if (checkoutBtn) {
    checkoutBtn.disabled = true;
    checkoutBtn.style.opacity = '0.5';
    checkoutBtn.style.cursor = 'not-allowed';
    checkoutBtn.style.transform = 'scale(0.98)';
    
    // Add a helpful tooltip
    checkoutBtn.title = 'Add items to TechBuildur cart to place an order';
  }
  
  // Show notification about empty cart
  showNotification('TechBuildur cart is empty. Add items to continue.', 'info');
}

// Enhanced image URL handler
function getImageUrl(imgPath) {
  if (!imgPath) return 'https://via.placeholder.com/60x60?text=No+Image';
  if (imgPath.startsWith('http')) return imgPath;
  if (imgPath.startsWith('/')) {
    return `http://localhost:5000${imgPath}`;
  }
  return `http://localhost:5000/uploads/${imgPath}`;
}

// Form validation setup
function setupFormValidation() {
  const form = document.getElementById('checkoutForm');
  
  if (!form) {
    console.error('Checkout form not found!');
    return;
  }
  
  const inputs = form.querySelectorAll('input, textarea, select');
  console.log(`Found ${inputs.length} form inputs`);
  
  // Real-time validation
  inputs.forEach(input => {
    input.addEventListener('blur', () => validateField(input));
    input.addEventListener('input', () => clearFieldError(input));
  });
  
  // Form submission
  form.addEventListener('submit', handleFormSubmit);
  
  // Add button click handler as backup
  const submitBtn = document.querySelector('.place-order-btn');
  if (submitBtn) {
    submitBtn.addEventListener('click', (e) => {
      console.log('Submit button clicked');
      if (submitBtn.type !== 'submit') {
        e.preventDefault();
        handleFormSubmit(e);
      }
    });
  }
  
  console.log('Form validation setup complete');
}

// Validate individual field
function validateField(field) {
  if (!field) return true;
  
  const value = field.value.trim();
  const fieldName = field.name || field.id;
  let isValid = true;
  let errorMessage = '';
  
  // Required field check
  if (field.hasAttribute('required') && !value) {
    isValid = false;
    errorMessage = `${getFieldLabel(fieldName)} is required`;
  } else if (value) {
    // Field-specific validation
    switch (fieldName) {
      case 'email':
        if (!isValidEmail(value)) {
          isValid = false;
          errorMessage = 'Please enter a valid email address';
        }
        break;
      case 'phone':
        if (!isValidPhone(value)) {
          isValid = false;
          errorMessage = 'Please enter a valid phone number';
        }
        break;
      case 'postalCode':
        if (!isValidPostalCode(value)) {
          isValid = false;
          errorMessage = 'Please enter a valid postal code';
        }
        break;
      case 'name':
        if (value.length < 2) {
          isValid = false;
          errorMessage = 'Name must be at least 2 characters long';
        }
        break;
    }
  }
  
  showFieldError(field, isValid ? '' : errorMessage);
  return isValid;
}

// Validation helper functions
function isValidEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

function isValidPhone(phone) {
  const phoneRegex = /^[\+]?[0-9\s\-\(\)]{10,}$/;
  return phoneRegex.test(phone);
}

function isValidPostalCode(code) {
  // Basic validation - numbers and letters, 3-10 characters
  const codeRegex = /^[a-zA-Z0-9\s]{3,10}$/;
  return codeRegex.test(code);
}

function getFieldLabel(fieldName) {
  const labels = {
    name: 'Full Name',
    email: 'Email Address',
    phone: 'Phone Number',
    address: 'Address',
    city: 'City',
    postalCode: 'Postal Code',
    country: 'Country'
  };
  return labels[fieldName] || fieldName;
}

// Show/hide field errors
function showFieldError(field, message) {
  if (!field) return;
  
  const formGroup = field.closest('.form-group');
  if (!formGroup) {
    console.warn(`Form group not found for field: ${field.name || field.id}`);
    return;
  }
  
  const errorElement = formGroup.querySelector('.error-message');
  
  if (message) {
    formGroup.classList.add('error');
    if (errorElement) {
      errorElement.textContent = message;
    }
  } else {
    formGroup.classList.remove('error');
    if (errorElement) {
      errorElement.textContent = '';
    }
  }
}

function clearFieldError(field) {
  if (!field) return;
  
  const formGroup = field.closest('.form-group');
  if (!formGroup) return;
  
  formGroup.classList.remove('error');
  const errorElement = formGroup.querySelector('.error-message');
  if (errorElement) {
    errorElement.textContent = '';
  }
}

// Enhanced form submission
async function handleFormSubmit(e) {
  e.preventDefault();
  console.log('Form submitted - starting validation');
  
  if (isSubmitting) {
    console.log('Already submitting, ignoring');
    return;
  }
  
  // Validate all fields
  const form = e.target;
  const inputs = form.querySelectorAll('input[required], textarea[required], select[required]');
  let isFormValid = true;
  
  inputs.forEach(input => {
    if (!validateField(input)) {
      isFormValid = false;
      console.log(`Validation failed for field: ${input.name || input.id}`);
    }
  });
  
  if (!isFormValid) {
    showNotification('Please correct the errors in the form', 'error');
    console.log('Form validation failed');
    return;
  }
  
  if (cart.length === 0) {
    showNotification('TechBuildur cart is empty', 'error');
    console.log('Cart is empty');
    return;
  }
  
  console.log('Form validation passed, submitting order');
  
  // Set loading state
  setLoadingState(true);
  
  try {
    await submitOrder(form);
  } catch (error) {
    console.error('Order submission error:', error);
    showNotification('Order failed. Please try again.', 'error');
  } finally {
    setLoadingState(false);
  }
}

// Submit order to server
async function submitOrder(form) {
  console.log('Submitting order...');
  
  // Get authentication
  let user = JSON.parse(localStorage.getItem('techbuildUser'));
  let token = localStorage.getItem('techbuildToken');
  
  if (!user || !token) {
    const alt = JSON.parse(localStorage.getItem('userInfo'));
    if (!alt || !alt.token) {
      throw new Error('Authentication required');
    }
    user = alt;
    token = alt.token;
  }
  
  // Prepare order data
  const formData = new FormData(form);
  const orderItems = cart.map(item => ({
    product: item.id,
    name: item.name,
    quantity: item.quantity,
    image: item.image,
    price: item.price
  }));
  
  const itemsPrice = cart.reduce((total, item) => total + (item.price * item.quantity), 0);
  const taxPrice = itemsPrice * 0.18;
  const totalPrice = itemsPrice + taxPrice;
  
  const orderData = {
    orderItems,
    shippingAddress: {
      fullName: formData.get('name'),
      address: formData.get('address'),
      city: formData.get('city'),
      postalCode: formData.get('postalCode'),
      country: formData.get('country'),
      phone: formData.get('phone'),
      email: formData.get('email')
    },
    paymentMethod: formData.get('payment'),
    itemsPrice,
    taxPrice,
    totalPrice
  };
  
  console.log('Order data prepared:', orderData);
  
  try {
    const response = await fetch('http://localhost:5000/api/orders', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(orderData)
    });
    
    const data = await response.json();
    
    if (response.ok) {
      // Clear cart
      localStorage.removeItem('cart');
      showNotification('Order placed successfully!', 'success');
      
      // Redirect to confirmation page
      setTimeout(() => {
        window.location.href = `../html/order-confirmation.html?orderId=${data._id}`;
      }, 1500);
    } else {
      throw new Error(data.message || 'Order submission failed');
    }
  } catch (error) {
    console.error('Network error:', error);
    
    // If backend is not available, simulate success for development
    if (error.message.includes('fetch')) {
      console.log('Backend not available, simulating success for development');
      
      // Clear cart
      localStorage.removeItem('cart');
      showNotification('Order placed successfully! (Development Mode)', 'success');
      
      // Simulate order ID
      const mockOrderId = 'dev-' + Date.now();
      
      setTimeout(() => {
        showNotification('Development mode: Order simulation complete', 'info');
        // In development, just refresh the page to see empty cart
        window.location.reload();
      }, 2000);
      
      return;
    }
    
    throw error;
  }
}

// Loading state management
function setLoadingState(loading) {
  isSubmitting = loading;
  const submitBtn = document.querySelector('.place-order-btn');
  
  if (loading) {
    submitBtn.classList.add('loading');
    submitBtn.disabled = true;
  } else {
    submitBtn.classList.remove('loading');
    submitBtn.disabled = false;
  }
}

// Auto-populate user information from logged-in user data
function autoPopulateUserInfo() {
  console.log('Auto-populating user information...');
  
  // Get user data from localStorage with fallback options
  let userData = null;
  
  try {
    // Try different storage keys used across the app
    const primaryUser = localStorage.getItem('techbuildUser');
    const primaryToken = localStorage.getItem('techbuildToken');
    
    if (primaryUser && primaryToken && primaryUser !== 'null' && primaryToken !== 'null') {
      userData = JSON.parse(primaryUser);
    }
    
    // Fallback to alternative storage
    if (!userData) {
      const altUser = localStorage.getItem('userInfo');
      if (altUser && altUser !== 'null') {
        const altUserData = JSON.parse(altUser);
        if (altUserData && altUserData.token) {
          userData = altUserData;
        }
      }
    }
    
    // Fallback to uppercase keys
    if (!userData) {
      const upperUser = localStorage.getItem('TechBuildUser');
      const upperToken = localStorage.getItem('TechBuildToken');
      if (upperUser && upperToken && upperUser !== 'null' && upperToken !== 'null') {
        userData = JSON.parse(upperUser);
      }
    }
    
  } catch (error) {
    console.error('Error parsing user data:', error);
    showNotification('Error loading user information', 'error');
    return;
  }
  
  if (!userData) {
    console.log('No user data found for auto-population');
    showNotification('No user information found. Please make sure you are logged in.', 'error');
    return;
  }
  
  console.log('User data found:', userData);
  
  // Auto-populate form fields
  const fields = {
    name: userData.name || userData.fullName || '',
    email: userData.email || '',
    phone: userData.phone || userData.mobile || ''
  };
  
  let fieldsPopulated = 0;
  
  // Populate fields with smooth animation
  Object.keys(fields).forEach(fieldName => {
    const field = document.getElementById(fieldName);
    if (field && fields[fieldName]) {
      // Add animation class
      field.style.transition = 'all 0.3s ease';
      field.style.transform = 'scale(1.02)';
      field.style.borderColor = 'var(--color-primary, #007bff)';
      
      // Set value
      field.value = fields[fieldName];
      fieldsPopulated++;
      
      // Add visual feedback
      setTimeout(() => {
        field.style.transform = 'scale(1)';
        field.style.borderColor = '';
      }, 300);
      
      // Trigger validation to clear any error states
      if (typeof validateField === 'function') {
        validateField(field);
      }
      
      console.log(`Auto-populated ${fieldName}: ${fields[fieldName]}`);
    }
  });
  
  // Show success notification
  if (fieldsPopulated > 0) {
    showNotification(`Successfully filled ${fieldsPopulated} field${fieldsPopulated > 1 ? 's' : ''} with your profile information!`, 'success');
  } else {
    showNotification('No user information available to fill', 'error');
  }
}

// Make function globally available
window.autoPopulateUserInfo = autoPopulateUserInfo;

// Coupon Application System
async function applyCoupon() {
  const couponInput = document.getElementById('couponCode');
  const couponCode = couponInput ? couponInput.value.trim().toUpperCase() : '';
  
  if (!couponCode) {
    if (window.toast) {
      window.toast.show('Please enter a coupon code', 'warning');
    } else {
      showNotification('Please enter a coupon code', 'error');
    }
    return;
  }
  
  // Get subtotal
  const subtotal = cart.reduce((total, item) => total + (item.price * item.quantity), 0);
  
  try {
    const token = localStorage.getItem('techbuildToken') || JSON.parse(localStorage.getItem('userInfo'))?.token;
    
    const response = await fetch('http://localhost:5000/api/coupons/validate', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({
        code: couponCode,
        cartTotal: subtotal
      })
    });
    
    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.message || 'Failed to apply coupon');
    }
    
    // Calculate discount
    let discountAmount = 0;
    if (data.coupon.discountType === 'percentage') {
      discountAmount = (subtotal * data.coupon.discountValue) / 100;
      if (data.coupon.maxDiscount) {
        discountAmount = Math.min(discountAmount, data.coupon.maxDiscount);
      }
    } else {
      discountAmount = data.coupon.discountValue;
    }
    
    // Apply coupon
    appliedCoupon = {
      code: data.coupon.code,
      discountType: data.coupon.discountType,
      discountValue: data.coupon.discountValue
    };
    discount = discountAmount;
    
    // Update UI
    updateOrderSummary();
    
    // Disable coupon input and change button
    if (couponInput) {
      couponInput.disabled = true;
      couponInput.style.opacity = '0.7';
    }
    
    const applyBtn = document.querySelector('.apply-coupon-btn');
    if (applyBtn) {
      applyBtn.textContent = 'Applied ✓';
      applyBtn.disabled = true;
      applyBtn.style.background = 'var(--color-success)';
    }
    
    // Add remove button
    const couponContainer = document.querySelector('.coupon-container');
    if (couponContainer && !document.querySelector('.remove-coupon-btn')) {
      const removeBtn = document.createElement('button');
      removeBtn.type = 'button';
      removeBtn.className = 'remove-coupon-btn';
      removeBtn.textContent = 'Remove';
      removeBtn.style.cssText = `
        margin-left: 10px;
        padding: 8px 16px;
        background: var(--color-danger);
        color: white;
        border: none;
        border-radius: 5px;
        cursor: pointer;
        font-size: 0.9rem;
        transition: all 0.3s ease;
      `;
      removeBtn.addEventListener('click', removeCoupon);
      couponContainer.appendChild(removeBtn);
    }
    
    if (window.toast) {
      window.toast.show(`Coupon applied! You saved ₹${discountAmount.toLocaleString()}`, 'success');
    } else {
      showNotification(`Coupon applied! You saved ₹${discountAmount.toLocaleString()}`, 'success');
    }
  } catch (error) {
    console.error('Coupon error:', error);
    if (window.toast) {
      window.toast.show(error.message || 'Invalid coupon code', 'error');
    } else {
      showNotification(error.message || 'Invalid coupon code', 'error');
    }
  }
}

function removeCoupon() {
  appliedCoupon = null;
  discount = 0;
  
  // Reset input
  const couponInput = document.getElementById('couponCode');
  if (couponInput) {
    couponInput.value = '';
    couponInput.disabled = false;
    couponInput.style.opacity = '1';
  }
  
  // Reset button
  const applyBtn = document.querySelector('.apply-coupon-btn');
  if (applyBtn) {
    applyBtn.textContent = 'Apply';
    applyBtn.disabled = false;
    applyBtn.style.background = '';
  }
  
  // Remove the remove button
  const removeBtn = document.querySelector('.remove-coupon-btn');
  if (removeBtn) {
    removeBtn.remove();
  }
  
  // Update summary
  updateOrderSummary();
  
  if (window.toast) {
    window.toast.show('Coupon removed', 'info');
  } else {
    showNotification('Coupon removed', 'info');
  }
}

// Make functions globally available
window.applyCoupon = applyCoupon;
window.removeCoupon = removeCoupon;

// Notification system
function showNotification(message, type = 'info') {
  console.log(`Showing notification: ${message} (${type})`);
  
  // Create notification element
  const notification = document.createElement('div');
  notification.className = `notification notification-${type}`;
  notification.innerHTML = `
    <div class="notification-content">
      <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
      <span>${message}</span>
    </div>
  `;
  
  // Add notification styles
  const backgroundColor = type === 'success' ? '#27ae60' : type === 'error' ? '#e53935' : '#1565c0';
  
  notification.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    padding: 15px 20px;
    background: ${backgroundColor};
    color: white;
    border-radius: 8px;
    box-shadow: 0 4px 15px rgba(0,0,0,0.2);
    z-index: 10000;
    animation: slideIn 0.3s ease;
    max-width: 300px;
    font-family: inherit;
  `;
  
  document.body.appendChild(notification);
  
  // Remove notification after 5 seconds
  setTimeout(() => {
    notification.style.animation = 'slideOut 0.3s ease';
    setTimeout(() => {
      if (notification.parentNode) {
        notification.parentNode.removeChild(notification);
      }
    }, 300);
  }, 5000);
}