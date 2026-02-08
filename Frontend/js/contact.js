 // contact.js - TechBuild Contact Page JavaScript

// Global variables
let cart = JSON.parse(localStorage.getItem('techbuild_cart')) || [];

// DOM Elements
const cartCountElement = document.getElementById('cartCount');
const searchInput = document.getElementById('searchInput');
const mobileToggle = document.getElementById('mobileToggle');
const contactForm = document.getElementById('contactForm');
const liveChatBtn = document.getElementById('liveChatBtn');
const chatWidget = document.getElementById('chatWidget');
const chatToggle = document.getElementById('chatToggle');
const successModal = document.getElementById('successModal');
const messageTextarea = document.getElementById('message');
const charCount = document.getElementById('charCount');

// Initialize the page
document.addEventListener('DOMContentLoaded', function() {
    updateCartCount();
    initializeEventListeners();
    initializeFormValidation();
    initializeFAQ();
    initializeChat();
});

// Update cart count in navigation
function updateCartCount() {
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    if (cartCountElement) {
        cartCountElement.textContent = totalItems;
    }
}

// Initialize event listeners
function initializeEventListeners() {
    // Mobile menu toggle
    if (mobileToggle) {
        mobileToggle.addEventListener('click', toggleMobileMenu);
    }
    
    // Search functionality
    if (searchInput) {
        searchInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                performSearch();
            }
        });
    }
    
    // Contact form submission
    if (contactForm) {
        contactForm.addEventListener('submit', handleFormSubmission);
    }
    
    // Live chat button
    if (liveChatBtn) {
        liveChatBtn.addEventListener('click', openLiveChat);
    }    
    // Character counter for message textarea
    if (messageTextarea && charCount) {
        messageTextarea.addEventListener('input', updateCharacterCount);
    }
    
    // Close modal when clicking outside
    window.addEventListener('click', function(e) {
        if (e.target.classList.contains('modal')) {
            closeModal(e.target.id);
        }
    });
}

// Mobile menu toggle
function toggleMobileMenu() {
    const navMenu = document.querySelector('.nav-menu');
    if (navMenu) {
        navMenu.classList.toggle('mobile-active');
    }
}

// Search functionality
function performSearch() {
    const query = searchInput.value.trim();
    if (query) {
        window.location.href = `products.html?search=${encodeURIComponent(query)}`;
    }
}

// Initialize form validation
function initializeFormValidation() {
    const formInputs = document.querySelectorAll('#contactForm input, #contactForm select, #contactForm textarea');
    
    formInputs.forEach(input => {
        input.addEventListener('blur', function() {
            validateField(this);
        });
        
        input.addEventListener('input', function() {
            clearFieldError(this);
        });
    });
}

// Validate individual field
function validateField(field) {
    const fieldName = field.name;
    const fieldValue = field.value.trim();
    const errorElement = document.getElementById(fieldName + 'Error');
    
    let isValid = true;
    let errorMessage = '';
    
    // Required field validation
    if (field.hasAttribute('required') && !fieldValue) {
        isValid = false;
        errorMessage = `${getFieldLabel(fieldName)} is required`;
    }
    
    // Specific field validations
    switch (fieldName) {
        case 'email':
            if (fieldValue && !isValidEmail(fieldValue)) {
                isValid = false;
                errorMessage = 'Please enter a valid email address';
            }
            break;
            
        case 'phone':
            if (fieldValue && !isValidPhone(fieldValue)) {
                isValid = false;
                errorMessage = 'Please enter a valid phone number';
            }
            break;
            
        case 'message':
            if (fieldValue && fieldValue.length > 500) {
                isValid = false;
                errorMessage = 'Message cannot exceed 500 characters';
            }
            break;
    }
    
    // Display error
    if (errorElement) {
        errorElement.textContent = isValid ? '' : errorMessage;
        field.style.borderColor = isValid ? '#e1e5e9' : '#e74c3c';
    }
    
    return isValid;
}

// Clear field error
function clearFieldError(field) {
    const errorElement = document.getElementById(field.name + 'Error');
    if (errorElement) {
        errorElement.textContent = '';
        field.style.borderColor = '#e1e5e9';
    }
}

// Get field label for error messages
function getFieldLabel(fieldName) {
    const labels = {
        'firstName': 'First Name',
        'lastName': 'Last Name',
        'email': 'Email Address',
        'phone': 'Phone Number',
        'subject': 'Subject',
        'message': 'Message'
    };
    return labels[fieldName] || fieldName;
}

// Handle form submission
function handleFormSubmission(e) {
    e.preventDefault();
    
    const formData = new FormData(contactForm);
    const formObject = {};
    let isFormValid = true;
    
    // Collect form data and validate
    for (let [key, value] of formData.entries()) {
        formObject[key] = value.trim();
        
        const field = contactForm.querySelector(`[name="${key}"]`);
        if (field && !validateField(field)) {
            isFormValid = false;
        }
    }
    
    if (!isFormValid) {
        showNotification('Please fix the errors in the form', 'error');
        return;
    }
    
    // Show loading state
    const submitBtn = document.getElementById('submitBtn');
    const btnText = submitBtn.querySelector('.btn-text');
    const btnLoader = submitBtn.querySelector('.btn-loader');
    
    btnText.style.display = 'none';
    btnLoader.style.display = 'flex';
    submitBtn.disabled = true;
    
    // Simulate form submission
    setTimeout(() => {
        // Reset button state
        btnText.style.display = 'flex';
        btnLoader.style.display = 'none';
        submitBtn.disabled = false;
        
        // Generate reference ID
        const referenceId = generateReferenceId();
        document.getElementById('referenceId').textContent = referenceId;
        
        // Show success modal
        showModal('successModal');
        
        // Reset form
        contactForm.reset();
        updateCharacterCount();
        
        // Clear all errors
        const errorElements = document.querySelectorAll('.error-message');
        errorElements.forEach(el => el.textContent = '');
        
        console.log('Contact form submitted:', formObject);
    }, 2000);
}

// Generate reference ID
function generateReferenceId() {
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
    return `TB-MSG-${timestamp.toString().slice(-6)}-${random}`;
}

// Update character count
function updateCharacterCount() {
    if (!messageTextarea || !charCount) return;
    
    const currentLength = messageTextarea.value.length;
    const maxLength = 500;
    
    charCount.textContent = currentLength;
    
    // Change color based on length
    if (currentLength > maxLength * 0.9) {
        charCount.style.color = '#e74c3c';
    } else if (currentLength > maxLength * 0.7) {
        charCount.style.color = '#f39c12';
    } else {
        charCount.style.color = '#888';
    }
}

// Initialize FAQ functionality
function initializeFAQ() {
    const faqQuestions = document.querySelectorAll('.faq-question');
    
    faqQuestions.forEach(question => {
        question.addEventListener('click', function() {
            const answer = this.nextElementSibling;
            const isActive = this.classList.contains('active');
            
            // Close all other FAQs
            faqQuestions.forEach(q => {
                q.classList.remove('active');
                q.nextElementSibling.classList.remove('active');
            });
            
            // Toggle current FAQ
            if (!isActive) {
                this.classList.add('active');
                answer.classList.add('active');
            }
        });
    });
}

// FAQ toggle function (called from HTML)
function toggleFaq(element) {
    const answer = element.nextElementSibling;
    const isActive = element.classList.contains('active');
    
    // Close all other FAQs
    document.querySelectorAll('.faq-question').forEach(q => {
        q.classList.remove('active');
        q.nextElementSibling.classList.remove('active');
    });
    
    // Toggle current FAQ
    if (!isActive) {
        element.classList.add('active');
        answer.classList.add('active');
    }
}

// Initialize chat functionality
function initializeChat() {
    // Auto-show chat notification after 5 seconds
    setTimeout(() => {
        if (chatToggle) {
            chatToggle.classList.add('bounce');
        }
    }, 5000);
}

// Open live chat
function openLiveChat() {
    toggleChatWidget();
}

// Toggle chat widget
function toggleChatWidget() {
    if (chatWidget) {
        chatWidget.classList.toggle('show');
        
        if (chatWidget.classList.contains('show')) {
            // Hide notification badge
            const notification = chatToggle.querySelector('.chat-notification');
            if (notification) {
                notification.style.display = 'none';
            }
        }
    }
}

// Chatbot functions are now in chatbot.js
// This keeps the code modular and maintainable

// Modal functions
function showModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.add('show');
    }
}

function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.remove('show');
    }
    
    if (modalId === 'successModal') {
        // Redirect or refresh page
        setTimeout(() => {
            window.location.reload();
        }, 1000);
    }
}

// External service functions
function openWhatsApp() {
    const phone = '+919876543210';
    const message = encodeURIComponent('Hello! I need help with TechBuild products.');
    window.open(`https://wa.me/${phone}?text=${message}`, '_blank');
}

function openTelegram() {
    const username = 'techbuild_support';
    window.open(`https://t.me/${username}`, '_blank');
}

function openMaps() {
    const address = encodeURIComponent('123 Electronics Plaza, Bengaluru, Karnataka 560001');
    window.open(`https://maps.google.com/maps?q=${address}`, '_blank');
}

function callStore() {
    window.location.href = 'tel:+918023456789';
}

// Validation helper functions
function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

function isValidPhone(phone) {
    const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/;
    return phoneRegex.test(phone.replace(/[\s\-\(\)]/g, ''));
}

// Show notification
function showNotification(message, type = 'info') {
    const existingNotification = document.querySelector('.notification');
    if (existingNotification) {
        existingNotification.remove();
    }
    
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <div class="notification-content">
            <i class="fas ${getNotificationIcon(type)}"></i>
            <span>${message}</span>
        </div>
    `;
    
    notification.style.cssText = `
        position: fixed;
        top: 90px;
        right: 20px;
        background: ${getNotificationColor(type)};
        color: white;
        padding: 15px 20px;
        border-radius: 8px;
        box-shadow: 0 5px 15px rgba(0,0,0,0.2);
        z-index: 9999;
        animation: slideIn 0.3s ease;
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 4000);
}

// Get notification icon and color
function getNotificationIcon(type) {
    const icons = {
        'success': 'fa-check-circle',
        'error': 'fa-exclamation-circle',
        'info': 'fa-info-circle',
        'warning': 'fa-exclamation-triangle'
    };
    return icons[type] || icons.info;
}

function getNotificationColor(type) {
    const colors = {
        'success': '#27ae60',
        'error': '#e74c3c',
        'info': '#3498db',
        'warning': '#f39c12'
    };
    return colors[type] || colors.info;
}

// Add CSS animations
const styles = document.createElement('style');
styles.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
    
    @keyframes bounce {
        0%, 20%, 60%, 100% {
            transform: translateY(0);
        }
        40% {
            transform: translateY(-10px);
        }
        80% {
            transform: translateY(-5px);
        }
    }
    
    .bounce {
        animation: bounce 1s ease-in-out 3;
    }
    
    .notification-content {
        display: flex;
        align-items: center;
        gap: 10px;
    }
    
    /* Mobile menu styles */
    @media (max-width: 768px) {
        .nav-menu.mobile-active {
            display: flex;
            position: absolute;
            top: 70px;
            left: 0;
            right: 0;
            background: white;
            flex-direction: column;
            padding: 20px;
            box-shadow: 0 5px 15px rgba(0,0,0,0.1);
            z-index: 999;
        }
        
        .nav-menu.mobile-active .nav-link {
            padding: 10px 0;
            border-bottom: 1px solid #eee;
        }
    }
`;
document.head.appendChild(styles);

// Handle page visibility changes
document.addEventListener('visibilitychange', function() {
    if (document.hidden) {
        document.title = '💬 Need help? Contact TechBuild!';
    } else {
        document.title = 'Contact Us - TechBuild';
    }
});

// Console branding
console.log('%cTechBuild - Contact Us', 'color: #667eea; font-size: 18px; font-weight: bold;');
console.log('%cWe\'re here to help! Reach out anytime.', 'color: #666; font-size: 12px;');