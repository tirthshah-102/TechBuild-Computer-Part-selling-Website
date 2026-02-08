// Global Toast Notification System

class ToastNotification {
  constructor() {
    this.container = null;
    this.init();
  }

  init() {
    // Create container if it doesn't exist
    if (!document.getElementById('toast-container')) {
      this.container = document.createElement('div');
      this.container.id = 'toast-container';
      this.container.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        z-index: 99999;
        display: flex;
        flex-direction: column;
        gap: 10px;
        max-width: 400px;
      `;
      document.body.appendChild(this.container);
    } else {
      this.container = document.getElementById('toast-container');
    }

    // Add CSS animations
    if (!document.getElementById('toast-styles')) {
      const style = document.createElement('style');
      style.id = 'toast-styles';
      style.textContent = `
        @keyframes slideInRight {
          from {
            transform: translateX(400px);
            opacity: 0;
          }
          to {
            transform: translateX(0);
            opacity: 1;
          }
        }

        @keyframes slideOutRight {
          from {
            transform: translateX(0);
            opacity: 1;
          }
          to {
            transform: translateX(400px);
            opacity: 0;
          }
        }

        .toast {
          animation: slideInRight 0.3s ease forwards;
        }

        .toast.hiding {
          animation: slideOutRight 0.3s ease forwards;
        }

        @media (max-width: 768px) {
          #toast-container {
            right: 10px;
            left: 10px;
            max-width: calc(100% - 20px);
          }
        }
      `;
      document.head.appendChild(style);
    }
  }

  show(message, type = 'info', duration = 3000) {
    const toast = document.createElement('div');
    toast.className = 'toast';
    
    const colors = {
      success: { bg: '#27ae60', icon: 'fa-check-circle' },
      error: { bg: '#e74c3c', icon: 'fa-exclamation-circle' },
      warning: { bg: '#f39c12', icon: 'fa-exclamation-triangle' },
      info: { bg: '#3498db', icon: 'fa-info-circle' }
    };

    const config = colors[type] || colors.info;

    toast.style.cssText = `
      background: ${config.bg};
      color: white;
      padding: 16px 20px;
      border-radius: 8px;
      box-shadow: 0 4px 12px rgba(0,0,0,0.15);
      display: flex;
      align-items: center;
      gap: 12px;
      min-width: 300px;
      font-weight: 500;
      cursor: pointer;
    `;

    toast.innerHTML = `
      <i class="fas ${config.icon}" style="font-size: 20px;"></i>
      <span style="flex: 1;">${message}</span>
      <i class="fas fa-times" style="opacity: 0.7; font-size: 14px;"></i>
    `;

    // Click to dismiss
    toast.addEventListener('click', () => this.hide(toast));

    this.container.appendChild(toast);

    // Auto hide
    if (duration > 0) {
      setTimeout(() => this.hide(toast), duration);
    }

    return toast;
  }

  hide(toast) {
    toast.classList.add('hiding');
    setTimeout(() => {
      if (toast.parentElement) {
        toast.parentElement.removeChild(toast);
      }
    }, 300);
  }

  success(message, duration) {
    return this.show(message, 'success', duration);
  }

  error(message, duration) {
    return this.show(message, 'error', duration);
  }

  warning(message, duration) {
    return this.show(message, 'warning', duration);
  }

  info(message, duration) {
    return this.show(message, 'info', duration);
  }
}

// Create global instance
window.toast = new ToastNotification();
