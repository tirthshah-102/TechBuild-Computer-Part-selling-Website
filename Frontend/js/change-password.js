document.addEventListener("DOMContentLoaded", () => {
  // Initialize form handlers
  initializeFormHandlers();
  
  // Initialize password toggles
  initializePasswordToggles();
  
  // Initialize password strength checker
  initializePasswordStrength();
  
  // Initialize password match checker
  initializePasswordMatch();
});

function initializeFormHandlers() {
  const form = document.getElementById("changePasswordForm");
  
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    handlePasswordChange();
  });
}

function initializePasswordToggles() {
  const toggleButtons = document.querySelectorAll('.toggle-password');
  
  toggleButtons.forEach(button => {
    button.addEventListener('click', function() {
      const targetId = this.getAttribute('data-target');
      const targetInput = document.getElementById(targetId);
      const icon = this.querySelector('i');
      
      if (targetInput.type === 'password') {
        targetInput.type = 'text';
        icon.classList.remove('fa-eye');
        icon.classList.add('fa-eye-slash');
      } else {
        targetInput.type = 'password';
        icon.classList.remove('fa-eye-slash');
        icon.classList.add('fa-eye');
      }
    });
  });
}

function initializePasswordStrength() {
  const newPasswordInput = document.getElementById('newPassword');
  const strengthBar = document.querySelector('.strength-fill');
  const strengthText = document.querySelector('.strength-text');
  
  newPasswordInput.addEventListener('input', function() {
    const password = this.value;
    const strength = calculatePasswordStrength(password);
    
    updatePasswordStrengthDisplay(strength, strengthBar, strengthText);
  });
}

function calculatePasswordStrength(password) {
  let score = 0;
  let feedback = [];
  
  // Length check
  if (password.length >= 8) {
    score += 25;
  } else {
    feedback.push('at least 8 characters');
  }
  
  // Uppercase check
  if (/[A-Z]/.test(password)) {
    score += 25;
  } else {
    feedback.push('uppercase letters');
  }
  
  // Lowercase check
  if (/[a-z]/.test(password)) {
    score += 25;
  } else {
    feedback.push('lowercase letters');
  }
  
  // Number or special character check
  if (/[0-9]/.test(password) || /[^A-Za-z0-9]/.test(password)) {
    score += 25;
  } else {
    feedback.push('numbers or special characters');
  }
  
  return {
    score: score,
    feedback: feedback
  };
}

function updatePasswordStrengthDisplay(strength, strengthBar, strengthText) {
  strengthBar.style.width = strength.score + '%';
  
  if (strength.score === 0) {
    strengthBar.style.background = '#ddd';
    strengthText.textContent = 'Enter a password';
    strengthText.style.color = 'var(--text-muted)';
  } else if (strength.score <= 25) {
    strengthBar.style.background = 'var(--color-error)';
    strengthText.textContent = 'Weak password';
    strengthText.style.color = 'var(--color-error)';
  } else if (strength.score <= 50) {
    strengthBar.style.background = 'var(--color-warning)';
    strengthText.textContent = 'Fair password';
    strengthText.style.color = 'var(--color-warning)';
  } else if (strength.score <= 75) {
    strengthBar.style.background = '#2196F3';
    strengthText.textContent = 'Good password';
    strengthText.style.color = '#2196F3';
  } else {
    strengthBar.style.background = 'var(--color-success)';
    strengthText.textContent = 'Strong password';
    strengthText.style.color = 'var(--color-success)';
  }
}

function initializePasswordMatch() {
  const newPasswordInput = document.getElementById('newPassword');
  const confirmPasswordInput = document.getElementById('confirmPassword');
  const passwordMatch = document.getElementById('passwordMatch');
  
  function checkPasswordMatch() {
    const newPassword = newPasswordInput.value;
    const confirmPassword = confirmPasswordInput.value;
    
    if (confirmPassword === '') {
      passwordMatch.textContent = '';
      passwordMatch.className = 'password-match';
      return;
    }
    
    if (newPassword === confirmPassword) {
      passwordMatch.innerHTML = '<i class="fas fa-check"></i> Passwords match';
      passwordMatch.className = 'password-match match';
    } else {
      passwordMatch.innerHTML = '<i class="fas fa-times"></i> Passwords do not match';
      passwordMatch.className = 'password-match no-match';
    }
  }
  
  newPasswordInput.addEventListener('input', checkPasswordMatch);
  confirmPasswordInput.addEventListener('input', checkPasswordMatch);
}

function handlePasswordChange() {
  const currentPassword = document.getElementById("currentPassword").value;
  const newPassword = document.getElementById("newPassword").value;
  const confirmPassword = document.getElementById("confirmPassword").value;

  // Validation
  if (!currentPassword) {
    showNotification("Please enter TechBuildur current password.", "error");
    return;
  }

  if (!newPassword) {
    showNotification("Please enter a new password.", "error");
    return;
  }

  if (newPassword !== confirmPassword) {
    showNotification("New passwords do not match.", "error");
    return;
  }

  if (newPassword === currentPassword) {
    showNotification("New password must be different from current password.", "error");
    return;
  }

  // Check password strength
  const strength = calculatePasswordStrength(newPassword);
  if (strength.score < 75) {
    showNotification("Please choose a stronger password.", "warning");
    return;
  }

  // Simulate password change (replace with real API call)
  showNotification("Changing password...", "info");
  
  // In a real application, TechBuildu would send this to the backend:
  setTimeout(() => {
    showNotification("Password changed successfully!", "success");
    
    // Clear the form
    document.getElementById("changePasswordForm").reset();
    
    // Reset password strength display
    const strengthBar = document.querySelector('.strength-fill');
    const strengthText = document.querySelector('.strength-text');
    strengthBar.style.width = '0%';
    strengthText.textContent = 'Password strength';
    strengthText.style.color = 'var(--text-muted)';
    
    // Clear password match display
    document.getElementById('passwordMatch').textContent = '';
    document.getElementById('passwordMatch').className = 'password-match';
    
    // Redirect to settings after a delay
    setTimeout(() => {
      window.location.href = 'settings.html';
    }, 2000);
  }, 1500);

  // Real API call would look like this:
  // fetch("/api/change-password", {
  //   method: "POST",
  //   headers: { 
  //     "Content-Type": "application/json",
  //     "Authorization": `Bearer ${localStorage.getItem('techbuildToken')}`
  //   },
  //   body: JSON.stringify({ 
  //     currentPassword: currentPassword,
  //     newPassword: newPassword 
  //   }),
  // }).then(res => res.json()).then(data => {
  //   if (data.success) {
  //     showNotification("Password changed successfully!", "success");
  //     // Redirect or clear form
  //   } else {
  //     showNotification(data.message || "Failed to change password. Please try again.", "error");
  //   }
  // }).catch(error => {
  //   showNotification("An error occurred. Please try again.", "error");
  // });
}

function showNotification(message, type = "info") {
  // Remove any existing notifications
  const existingNotification = document.querySelector('.notification');
  if (existingNotification) {
    existingNotification.remove();
  }
  
  // Create notification element
  const notification = document.createElement('div');
  notification.className = `notification ${type}`;
  notification.innerHTML = `
    <div class="notification-content">
      <i class="fas ${getNotificationIcon(type)}"></i>
      <span>${message}</span>
      <button class="notification-close" onclick="this.parentElement.parentElement.remove()">
        <i class="fas fa-times"></i>
      </button>
    </div>
  `;
  
  // Add styles
  notification.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    z-index: 10000;
    background: ${getNotificationColor(type)};
    color: white;
    padding: 15px 20px;
    border-radius: 8px;
    box-shadow: 0 4px 15px rgba(0, 0, 0, 0.2);
    max-width: 400px;
    animation: slideIn 0.3s ease-out;
  `;
  
  // Add animation styles if not already present
  if (!document.querySelector('#notification-styles')) {
    const style = document.createElement('style');
    style.id = 'notification-styles';
    style.textContent = `
      @keyframes slideIn {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
      }
      .notification-content {
        display: flex;
        align-items: center;
        gap: 10px;
      }
      .notification-close {
        background: none;
        border: none;
        color: white;
        cursor: pointer;
        margin-left: auto;
        padding: 5px;
        border-radius: 3px;
      }
      .notification-close:hover {
        background: rgba(255, 255, 255, 0.2);
      }
    `;
    document.head.appendChild(style);
  }
  
  // Add to page
  document.body.appendChild(notification);
  
  // Auto-remove after 5 seconds (except for info messages about changing password)
  if (type !== "info" || !message.includes("Changing")) {
    setTimeout(() => {
      if (notification.parentElement) {
        notification.remove();
      }
    }, 5000);
  }
}

function getNotificationIcon(type) {
  switch (type) {
    case 'success': return 'fa-check-circle';
    case 'error': return 'fa-exclamation-circle';
    case 'warning': return 'fa-exclamation-triangle';
    default: return 'fa-info-circle';
  }
}

function getNotificationColor(type) {
  switch (type) {
    case 'success': return '#27ae60';
    case 'error': return '#e53935';
    case 'warning': return '#ff9800';
    default: return '#0A84FF';
  }
}