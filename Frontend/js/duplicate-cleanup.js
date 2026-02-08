// Clean up duplicate cart buttons - Add this script to all pages
document.addEventListener('DOMContentLoaded', function() {
  // Remove duplicate cart buttons
  const cartButtons = document.querySelectorAll('.cart-btn');
  console.log('Found cart buttons:', cartButtons.length);
  
  if (cartButtons.length > 1) {
    console.log('Removing duplicate cart buttons...');
    // Keep only the first cart button, remove the rest
    for (let i = 1; i < cartButtons.length; i++) {
      cartButtons[i].remove();
      console.log('Removed duplicate cart button', i);
    }
  }
  
  // Remove duplicate auth buttons
  const authButtons = document.querySelectorAll('.auth-btn');
  console.log('Found auth buttons:', authButtons.length);
  
  if (authButtons.length > 1) {
    console.log('Removing duplicate auth buttons...');
    // Keep only the first auth button, remove the rest
    for (let i = 1; i < authButtons.length; i++) {
      authButtons[i].remove();
      console.log('Removed duplicate auth button', i);
    }
  }
  
  // Ensure proper header layout
  const headerRight = document.querySelector('.header-right');
  if (headerRight) {
    // Remove any extra spacing or empty elements
    const children = Array.from(headerRight.children);
    children.forEach((child, index) => {
      // Remove empty text nodes
      if (child.nodeType === Node.TEXT_NODE && child.textContent.trim() === '') {
        child.remove();
      }
    });
  }
});