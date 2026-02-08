document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("forgotForm");
  const emailInput = document.getElementById("email");
  const emailFeedback = document.getElementById("emailFeedback");
  const resetBtn = document.getElementById("resetBtn");
  const successState = document.getElementById("successState");
  const resendLink = document.getElementById("resendLink");

  // Email validation
  emailInput.addEventListener("input", validateEmail);
  emailInput.addEventListener("blur", validateEmail);

  // Form submission
  form.addEventListener("submit", handleFormSubmit);

  // Resend link
  if (resendLink) {
    resendLink.addEventListener("click", handleResend);
  }

  function validateEmail() {
    const email = emailInput.value.trim();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (email === "") {
      clearEmailFeedback();
      return false;
    }

    if (!emailRegex.test(email)) {
      showEmailFeedback("Please enter a valid email address", "error");
      return false;
    }

    showEmailFeedback("Email format is valid", "success");
    return true;
  }

  function showEmailFeedback(message, type) {
    emailFeedback.className = `input-feedback ${type}`;
    emailFeedback.innerHTML = `<i class="fas ${type === 'success' ? 'fa-check' : 'fa-times'}"></i> ${message}`;
  }

  function clearEmailFeedback() {
    emailFeedback.className = "input-feedback";
    emailFeedback.innerHTML = "";
  }

  function handleFormSubmit(e) {
    e.preventDefault();

    const email = emailInput.value.trim();

    if (!email) {
      showEmailFeedback("Please enter TechBuildur email address", "error");
      emailInput.focus();
      return;
    }

    if (!validateEmail()) {
      emailInput.focus();
      return;
    }

    // Show loading state
    setLoadingState(true);

    // Make API call
    fetch("http://localhost:5000/api/auth/forgot-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: email }),
    })
      .then(res => res.json())
      .then(data => {
        setLoadingState(false);
        showSuccessState(email);
      })
      .catch(error => {
        setLoadingState(false);
        console.error('Forgot password error:', error);
        showEmailFeedback("An error occurred. Please try again.", "error");
      });
  }

  function setLoadingState(loading) {
    resetBtn.disabled = loading;
    
    if (loading) {
      resetBtn.innerHTML = `
        <i class="fas fa-spinner fa-spin"></i>
        <span>Sending...</span>
      `;
    } else {
      resetBtn.innerHTML = `
        <i class="fas fa-paper-plane"></i>
        <span>Send Reset Link</span>
      `;
    }
  }

  function showSuccessState(email) {
    // Hide the form
    form.style.display = "none";

    // Show success state
    successState.style.display = "block";

    // Set the email in the success message
    document.getElementById("emailSent").textContent = email;

    // Add animation
    successState.style.opacity = "0";
    successState.style.transform = "translateY(20px)";
    
    setTimeout(() => {
      successState.style.transition = "all 0.5s ease";
      successState.style.opacity = "1";
      successState.style.transform = "translateY(0)";
    }, 100);
  }

  function handleResend(e) {
    e.preventDefault();
    
    // Hide success state and show form again
    successState.style.display = "none";
    form.style.display = "block";
    
    // Reset form
    form.reset();
    clearEmailFeedback();
    
    // Focus email input
    emailInput.focus();
    
    // Show notification
    showNotification("TechBuildu can now enter TechBuildur email again to resend the reset link.", "info");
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
    
    // Auto-remove after 5 seconds
    setTimeout(() => {
      if (notification.parentElement) {
        notification.remove();
      }
    }, 5000);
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
});
