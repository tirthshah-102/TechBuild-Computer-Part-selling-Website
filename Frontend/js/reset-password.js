document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('resetForm');
  const passwordInput = document.getElementById('password');
  const confirmPasswordInput = document.getElementById('confirmPassword');
  const passwordFeedback = document.getElementById('passwordFeedback');
  const confirmPasswordFeedback = document.getElementById('confirmPasswordFeedback');
  const resetBtn = document.getElementById('resetBtn');
  const togglePassword = document.getElementById('togglePassword');
  const toggleConfirmPassword = document.getElementById('toggleConfirmPassword');

  // Get token from URL
  const urlParams = new URLSearchParams(window.location.search);
  const token = urlParams.get('token');

  if (!token) {
    showError('Invalid or missing reset token');
    setTimeout(() => {
      window.location.href = '../html/forgot-password.html';
    }, 3000);
    return;
  }

  // Toggle password visibility
  togglePassword.addEventListener('click', () => {
    const type = passwordInput.type === 'password' ? 'text' : 'password';
    passwordInput.type = type;
    togglePassword.querySelector('i').classList.toggle('fa-eye');
    togglePassword.querySelector('i').classList.toggle('fa-eye-slash');
  });

  toggleConfirmPassword.addEventListener('click', () => {
    const type = confirmPasswordInput.type === 'password' ? 'text' : 'password';
    confirmPasswordInput.type = type;
    toggleConfirmPassword.querySelector('i').classList.toggle('fa-eye');
    toggleConfirmPassword.querySelector('i').classList.toggle('fa-eye-slash');
  });

  // Password validation
  passwordInput.addEventListener('input', validatePassword);
  confirmPasswordInput.addEventListener('input', validateConfirmPassword);

  function validatePassword() {
    const password = passwordInput.value;

    if (password.length === 0) {
      clearFeedback(passwordFeedback);
      return false;
    }

    if (password.length < 6) {
      showFeedback(passwordFeedback, 'Password must be at least 6 characters', 'error');
      return false;
    }

    showFeedback(passwordFeedback, 'Password is strong enough', 'success');
    return true;
  }

  function validateConfirmPassword() {
    const password = passwordInput.value;
    const confirmPassword = confirmPasswordInput.value;

    if (confirmPassword.length === 0) {
      clearFeedback(confirmPasswordFeedback);
      return false;
    }

    if (password !== confirmPassword) {
      showFeedback(confirmPasswordFeedback, 'Passwords do not match', 'error');
      return false;
    }

    showFeedback(confirmPasswordFeedback, 'Passwords match', 'success');
    return true;
  }

  function showFeedback(element, message, type) {
    element.className = `input-feedback ${type}`;
    element.innerHTML = `<i class="fas ${type === 'success' ? 'fa-check' : 'fa-times'}"></i> ${message}`;
  }

  function clearFeedback(element) {
    element.className = 'input-feedback';
    element.innerHTML = '';
  }

  function showError(message) {
    const errorDiv = document.createElement('div');
    errorDiv.className = 'error-message';
    errorDiv.innerHTML = `<i class="fas fa-exclamation-circle"></i> ${message}`;
    form.insertAdjacentElement('beforebegin', errorDiv);
    setTimeout(() => errorDiv.remove(), 5000);
  }

  function showSuccess(message) {
    const successDiv = document.createElement('div');
    successDiv.className = 'success-message';
    successDiv.innerHTML = `<i class="fas fa-check-circle"></i> ${message}`;
    form.insertAdjacentElement('beforebegin', successDiv);
  }

  // Form submission
  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const password = passwordInput.value;
    const confirmPassword = confirmPasswordInput.value;

    if (!validatePassword() || !validateConfirmPassword()) {
      return;
    }

    if (password !== confirmPassword) {
      showError('Passwords do not match');
      return;
    }

    setLoadingState(true);

    try {
      const response = await fetch('http://localhost:5000/api/auth/reset-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          token: token,
          password: password
        })
      });

      const data = await response.json();

      if (response.ok) {
        showSuccess('Password reset successful! Redirecting to login...');
        
        // Save token if provided
        if (data.token) {
          localStorage.setItem('techbuildToken', data.token);
        }

        setTimeout(() => {
          window.location.href = '../html/login.html';
        }, 2000);
      } else {
        showError(data.message || 'Failed to reset password. Please try again.');
      }
    } catch (error) {
      console.error('Reset password error:', error);
      showError('An error occurred. Please try again.');
    } finally {
      setLoadingState(false);
    }
  });

  function setLoadingState(loading) {
    resetBtn.disabled = loading;
    
    if (loading) {
      resetBtn.innerHTML = `
        <i class="fas fa-spinner fa-spin"></i>
        <span>Resetting...</span>
      `;
    } else {
      resetBtn.innerHTML = `
        <i class="fas fa-key"></i>
        <span>Reset Password</span>
      `;
    }
  }
});
