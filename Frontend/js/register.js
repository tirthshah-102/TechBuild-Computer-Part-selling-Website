// Floating label functionality
function setupFloatingLabels() {
  const inputs = document.querySelectorAll('.register-form input');
  
  inputs.forEach(input => {
    const label = input.nextElementSibling;
    
    if (label && label.classList.contains('floating-label')) {
      // Handle input events
      input.addEventListener('input', () => {
        if (input.value.trim() !== '') {
          label.classList.add('active');
        } else {
          label.classList.remove('active');
        }
      });
      
      // Handle focus events
      input.addEventListener('focus', () => {
        label.classList.add('active');
      });
      
      // Handle blur events
      input.addEventListener('blur', () => {
        if (input.value.trim() === '') {
          label.classList.remove('active');
        }
      });
      
      // Initial check for pre-filled values
      if (input.value.trim() !== '') {
        label.classList.add('active');
      }
    }
  });
}

// Password toggle functionality with emojis
function setupPasswordToggle() {
  const passwordToggle = document.getElementById('togglePassword');
  const confirmPasswordToggle = document.getElementById('toggleConfirmPassword');
  const passwordInput = document.getElementById('password');
  const confirmPasswordInput = document.getElementById('confirmPassword');

  if (passwordToggle && passwordInput) {
    passwordToggle.addEventListener('click', () => {
      const type = passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
      passwordInput.setAttribute('type', type);
      passwordToggle.classList.toggle('hidden');
    });
  }

  if (confirmPasswordToggle && confirmPasswordInput) {
    confirmPasswordToggle.addEventListener('click', () => {
      const type = confirmPasswordInput.getAttribute('type') === 'password' ? 'text' : 'password';
      confirmPasswordInput.setAttribute('type', type);
      confirmPasswordToggle.classList.toggle('hidden');
    });
  }
}

// Form validation
function setupFormValidation() {
  const form = document.getElementById('registerForm');
  const messageContainer = document.getElementById('messageContainer');

  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      
      const formData = new FormData(form);
      const fullName = document.getElementById('fullName').value.trim();
      const email = document.getElementById('email').value.trim();
      const mobile = document.getElementById('mobile').value.trim();
      const password = document.getElementById('password').value;
      const confirmPassword = document.getElementById('confirmPassword').value;

      // Clear previous messages
      messageContainer.innerHTML = '';

      // Validation
      if (!fullName) {
        showMessage('Please enter your full name', 'error');
        return;
      }

      if (!email || !isValidEmail(email)) {
        showMessage('Please enter a valid email address', 'error');
        return;
      }

      if (!mobile || !isValidMobile(mobile)) {
        showMessage('Please enter a valid 10-digit Indian mobile number', 'error');
        return;
      }

      if (!password || password.length < 6) {
        showMessage('Password must be at least 6 characters long', 'error');
        return;
      }

      if (password !== confirmPassword) {
        showMessage('Passwords do not match', 'error');
        return;
      }

      // Show loading state
      const submitBtn = form.querySelector('.register-btn');
      submitBtn.classList.add('loading');

      try {
        const response = await fetch('http://localhost:5000/api/auth/register', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            name: fullName,
            email,
            mobile,
            password
          })
        });

        const data = await response.json();

        if (response.ok) {
          // Clear any existing auth data first
          const authKeys = [
            'TechBuildUser', 'TechBuildToken', 'userInfo', 'userToken',
            'techbuildUser', 'techbuildToken', 'yoUser', 'yoToken'
          ];
          authKeys.forEach(key => localStorage.removeItem(key));
          
          // Store user data using the same keys as login
          const user = data.user || data;
          
          localStorage.setItem('techbuildUser', JSON.stringify(user));
          if (data.token) localStorage.setItem('techbuildToken', data.token);
          localStorage.setItem('TechBuildUser', JSON.stringify(user));
          if (data.token) localStorage.setItem('TechBuildToken', data.token);
          if (data.token) localStorage.setItem('userInfo', JSON.stringify({ ...user, token: data.token }));
          
          showMessage('Account created successfully! Redirecting...', 'success');
          
          // Immediate redirect to dashboard
          if (user.role === 'admin') {
            window.location.href = '../html/admin-dashboard.html';
          } else {
            window.location.href = '../html/dashboard.html';
          }
        } else {
          showMessage(data.message || 'Registration failed. Please try again.', 'error');
        }
      } catch (error) {
        console.error('Registration error:', error);
        showMessage('Network error. Please check your connection and try again.', 'error');
      } finally {
        submitBtn.classList.remove('loading');
      }
    });
  }
}

// Email validation
function isValidEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

// Mobile number validation (Indian 10-digit numbers only)
function isValidMobile(mobile) {
  // Remove all non-digit characters
  const cleanMobile = mobile.replace(/\D/g, '');
  
  // Check if it's exactly 10 digits
  if (cleanMobile.length !== 10) {
    return false;
  }
  
  // Check if it starts with valid Indian mobile prefixes (6, 7, 8, 9)
  const indianMobileRegex = /^[6-9]\d{9}$/;
  return indianMobileRegex.test(cleanMobile);
}

// Show message function
function showMessage(message, type) {
  const messageContainer = document.getElementById('messageContainer');
  const messageDiv = document.createElement('div');
  messageDiv.className = `message ${type}`;
  
  const icon = type === 'success' ? '✓' : '✗';
  messageDiv.innerHTML = `<span>${icon}</span><span>${message}</span>`;
  
  messageContainer.appendChild(messageDiv);

  // Auto remove after 5 seconds
  setTimeout(() => {
    if (messageDiv.parentNode) {
      messageDiv.remove();
    }
  }, 5000);
}

// Initialize all functionality when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  // Page load animations
  setupPageAnimations();
  
  setupFloatingLabels();
  setupPasswordToggle();
  setupFormValidation();
  setupMobileValidation();
});

// Page load animations
function setupPageAnimations() {
  // Remove loading class after a short delay
  setTimeout(() => {
    document.body.classList.remove('page-loading');
  }, 100);
  
  // Add entrance animations
  const container = document.querySelector('.register-container');
  if (container) {
    container.classList.add('page-enter');
  }
}

// Mobile number validation and formatting (Indian format)
function setupMobileValidation() {
  const mobileInput = document.getElementById('mobile');
  
  if (mobileInput) {
    mobileInput.addEventListener('input', (e) => {
      const value = e.target.value;
      const cleanValue = value.replace(/\D/g, '');
      
      // Limit to 10 digits only
      if (cleanValue.length > 10) {
        e.target.value = cleanValue.slice(0, 10);
        return;
      }
      
      // Just use the clean numeric value (no formatting)
      e.target.value = cleanValue;
      
      // Real-time validation visual feedback
      if (value.length > 0) {
        if (isValidMobile(value)) {
          mobileInput.classList.remove('invalid');
          mobileInput.classList.add('valid');
        } else {
          mobileInput.classList.remove('valid');
          mobileInput.classList.add('invalid');
        }
      } else {
        mobileInput.classList.remove('valid', 'invalid');
      }
    });
    
    // Handle paste events
    mobileInput.addEventListener('paste', (e) => {
      setTimeout(() => {
        const value = e.target.value;
        const cleanValue = value.replace(/\D/g, '');
        
        // Limit to 10 digits
        if (cleanValue.length > 10) {
          e.target.value = cleanValue.slice(0, 10);
        } else {
          e.target.value = cleanValue;
        }
      }, 10);
    });
  }
}

// Handle window resize for responsive animations
window.addEventListener('resize', () => {
  // Adjust animations on resize if needed
  const container = document.querySelector('.register-container');
  if (container) {
    container.style.transition = 'all 0.3s ease-in-out';
  }
});

// Handle form input animations
document.addEventListener('DOMContentLoaded', () => {
  const inputs = document.querySelectorAll('.register-form input');
  
  inputs.forEach((input, index) => {
    // Add staggered entrance animations
    input.parentElement.style.animationDelay = `${0.6 + (index * 0.1)}s`;
    
    input.addEventListener('focus', () => {
      input.parentElement.classList.add('focused');
    });
    
    input.addEventListener('blur', () => {
      input.parentElement.classList.remove('focused');
    });
  });
});

// Handle keyboard navigation
document.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    const focusedElement = document.activeElement;
    if (focusedElement && focusedElement.tagName === 'INPUT') {
      const form = focusedElement.closest('form');
      if (form) {
        const inputs = Array.from(form.querySelectorAll('input'));
        const currentIndex = inputs.indexOf(focusedElement);
        
        if (currentIndex < inputs.length - 1) {
          e.preventDefault();
          inputs[currentIndex + 1].focus();
        }
      }
    }
  }
});

// Add loading animation for better UX
function addLoadingAnimation() {
  const techWorkspace = document.querySelector('.tech-workspace');
  if (techWorkspace) {
    techWorkspace.style.animation = 'fadeIn 1s ease-in-out';
  }
}

// Call loading animation
document.addEventListener('DOMContentLoaded', addLoadingAnimation);