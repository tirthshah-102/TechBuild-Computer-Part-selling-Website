document.addEventListener("DOMContentLoaded", () => {
  // Load user data from localStorage
  loadUserData();
  
  // Initialize form handlers
  initializeFormHandlers();
  
  // Initialize preference toggles
  initializePreferences();
});

function loadUserData() {
  // Get user info (support both techbuildUser and userInfo for compatibility)
  let user = JSON.parse(localStorage.getItem('techbuildUser'));
  if (!user) {
    const alt = JSON.parse(localStorage.getItem('userInfo'));
    if (alt && alt.token) user = alt;
  }
  
  if (user) {
    if (user.name) document.getElementById("fullname").value = user.name;
    if (user.email) document.getElementById("email").value = user.email;
    if (user.phone) document.getElementById("phone").value = user.phone;
    if (user.address) document.getElementById("address").value = user.address;
    if (user.dateOfBirth) document.getElementById("dateOfBirth").value = user.dateOfBirth;
  }
}

function initializeFormHandlers() {
  const profileForm = document.getElementById("profileForm");
  
  profileForm.addEventListener("submit", function (e) {
    e.preventDefault();
    saveProfileChanges();
  });
}

function initializePreferences() {
  // Load saved preferences from localStorage
  const preferences = JSON.parse(localStorage.getItem('userPreferences')) || {};
  
  // Set toggle states
  document.getElementById('emailNotifications').checked = preferences.emailNotifications !== false;
  document.getElementById('smsNotifications').checked = preferences.smsNotifications === true;
  document.getElementById('marketingEmails').checked = preferences.marketingEmails !== false;
  document.getElementById('darkMode').checked = preferences.darkMode === true;
  
  // Add event listeners for preference changes
  document.querySelectorAll('.toggle input').forEach(toggle => {
    toggle.addEventListener('change', savePreferences);
  });
}

function saveProfileChanges() {
  const name = document.getElementById("fullname").value.trim();
  const phone = document.getElementById("phone").value.trim();
  const address = document.getElementById("address").value.trim();
  const dateOfBirth = document.getElementById("dateOfBirth").value;

  if (!name) {
    showNotification("Please enter TechBuildur full name.", "error");
    return;
  }

  // Update user data in localStorage
  let user = JSON.parse(localStorage.getItem('techbuildUser')) || {};
  user.name = name;
  user.phone = phone;
  user.address = address;
  user.dateOfBirth = dateOfBirth;
  
  localStorage.setItem('techbuildUser', JSON.stringify(user));

  // Show success message
  showNotification("TechBuildur profile has been updated successfully!", "success");

  // In a real application, TechBuildu would send this data to the backend:
  // fetch("/api/update-profile", {
  //   method: "POST",
  //   headers: { 
  //     "Content-Type": "application/json",
  //     "Authorization": `Bearer ${localStorage.getItem('techbuildToken')}`
  //   },
  //   body: JSON.stringify({ name, phone, address, dateOfBirth }),
  // }).then(res => res.json()).then(data => {
  //   if (data.success) {
  //     showNotification("Profile updated successfully!", "success");
  //   } else {
  //     showNotification("Failed to update profile. Please try again.", "error");
  //   }
  // }).catch(error => {
  //   showNotification("An error occurred. Please try again.", "error");
  // });
}

function savePreferences() {
  const preferences = {
    emailNotifications: document.getElementById('emailNotifications').checked,
    smsNotifications: document.getElementById('smsNotifications').checked,
    marketingEmails: document.getElementById('marketingEmails').checked,
    darkMode: document.getElementById('darkMode').checked
  };
  
  localStorage.setItem('userPreferences', JSON.stringify(preferences));
  
  // Apply dark mode if enabled
  if (preferences.darkMode) {
    document.body.classList.add('dark-mode');
  } else {
    document.body.classList.remove('dark-mode');
  }
  
  showNotification("Preferences saved successfully!", "success");
}

function resetForm() {
  if (confirm("Are TechBuildu sure TechBuildu want to discard TechBuildur changes?")) {
    loadUserData();
    showNotification("Changes discarded.", "info");
  }
}

function toggleTwoFA() {
  // In a real application, this would initiate the 2FA setup process
  showNotification("Two-Factor Authentication setup is not yet implemented.", "info");
}

function viewSessions() {
  // In a real application, this would show active sessions
  showNotification("Session management is not yet implemented.", "info");
}

function requestDataDownload() {
  if (confirm("Are TechBuildu sure TechBuildu want to request a download of TechBuildur data? TechBuildu will receive an email with download instructions.")) {
    // In a real application, this would trigger a data export process
    showNotification("Data download request submitted. TechBuildu will receive an email shortly.", "success");
  }
}

function confirmDeleteAccount() {
  const confirmation = prompt("Are TechBuildu sure TechBuildu want to delete TechBuildur account? This action cannot be undone. Type 'DELETE' to confirm:");
  
  if (confirmation === 'DELETE') {
    // In a real application, this would delete the account
    alert("Account deletion is not yet implemented. Please contact support to delete TechBuildur account.");
  } else if (confirmation !== null) {
    showNotification("Account deletion cancelled.", "info");
  }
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
  
  // Add animation styles
  const style = document.createElement('style');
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
    }
  `;
  document.head.appendChild(style);
  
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