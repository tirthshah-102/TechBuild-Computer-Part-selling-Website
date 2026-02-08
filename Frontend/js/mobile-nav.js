/**
 * Mobile Navigation Handler
 * Manages mobile menu toggle, user authentication state, and navigation
 */

document.addEventListener('DOMContentLoaded', function() {
  // Initialize mobile navigation
  initMobileNav();
  
  // Handle window resize
  let resizeTimer;
  window.addEventListener('resize', function() {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function() {
      if (window.innerWidth > 768) {
        closeMobileNav();
      }
    }, 250);
  });
});

function initMobileNav() {
  // Only initialize if elements exist
  const mobileNav = document.getElementById('mobileNav');
  const menuToggle = document.getElementById('mobileMenuToggle');
  
  if (!mobileNav || !menuToggle) {
    return;
  }
  
  setupMobileNavListeners();
  updateCartBadge();
}

function updateCartBadge() {
  try {
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    const cartCount = cart.reduce((total, item) => total + item.quantity, 0);
    
    const mobileBadge = document.getElementById('mobileCartBadge');
    if (mobileBadge) {
      mobileBadge.textContent = cartCount;
      mobileBadge.style.display = cartCount > 0 ? 'flex' : 'none';
    }
  } catch (error) {
    console.log('Error updating cart badge:', error);
  }
}

function setupMobileNavListeners() {
  const menuToggle = document.getElementById('mobileMenuToggle');
  const mobileNav = document.getElementById('mobileNav');
  const mobileNavClose = document.getElementById('mobileNavClose');
  const overlay = document.getElementById('mobileNavOverlay');
  
  if (!menuToggle || !mobileNav) {
    return;
  }
  
  // Open mobile menu
  menuToggle.addEventListener('click', function() {
    openMobileNav();
  });
  
  // Close mobile menu
  if (mobileNavClose) {
    mobileNavClose.addEventListener('click', function() {
      closeMobileNav();
    });
  }
  
  // Close on overlay click
  if (overlay) {
    overlay.addEventListener('click', function() {
      closeMobileNav();
    });
  }
  
  // Close on link click
  const navLinks = mobileNav.querySelectorAll('.mobile-nav-link');
  navLinks.forEach(link => {
    link.addEventListener('click', function() {
      closeMobileNav();
    });
  });
  
  // Close on ESC key
  document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') {
      closeMobileNav();
    }
  });
}

function openMobileNav() {
  const menuToggle = document.getElementById('mobileMenuToggle');
  const mobileNav = document.getElementById('mobileNav');
  const overlay = document.getElementById('mobileNavOverlay');
  
  if (menuToggle) menuToggle.classList.add('active');
  if (mobileNav) mobileNav.classList.add('active');
  if (overlay) overlay.classList.add('active');
  
  // Prevent body scroll
  document.body.style.overflow = 'hidden';
}

function closeMobileNav() {
  const menuToggle = document.getElementById('mobileMenuToggle');
  const mobileNav = document.getElementById('mobileNav');
  const overlay = document.getElementById('mobileNavOverlay');
  
  if (menuToggle) menuToggle.classList.remove('active');
  if (mobileNav) mobileNav.classList.remove('active');
  if (overlay) overlay.classList.remove('active');
  
  // Restore body scroll
  document.body.style.overflow = '';
}

function handleMobileLogout() {
  // Clear all authentication data
  const authKeys = [
    'TechBuildUser', 'TechBuildToken', 'userInfo', 'userToken',
    'yoUser', 'yoToken', 'techbuildUser', 'techbuildToken'
  ];
  
  authKeys.forEach(key => localStorage.removeItem(key));
  
  // Clear any other potential auth-related data
  for (let i = localStorage.length - 1; i >= 0; i--) {
    const key = localStorage.key(i);
    if (key && (key.toLowerCase().includes('user') || key.toLowerCase().includes('token') || key.toLowerCase().includes('auth'))) {
      localStorage.removeItem(key);
    }
  }
  
  console.log('Logged out from mobile menu - redirecting to home');
  
  // Close menu and redirect
  closeMobileNav();
  setTimeout(() => {
    window.location.href = '../html/home.html';
  }, 300);
}

// Export functions for external use
window.mobileNav = {
  open: openMobileNav,
  close: closeMobileNav,
  toggle: function() {
    const mobileNav = document.getElementById('mobileNav');
    if (mobileNav && mobileNav.classList.contains('active')) {
      closeMobileNav();
    } else {
      openMobileNav();
    }
  }
};
