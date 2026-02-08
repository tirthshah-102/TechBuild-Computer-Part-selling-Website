document.addEventListener("DOMContentLoaded", () => {
    
    // ===== ENHANCED UI INTERACTIONS ===== //
    
    // 1. Password Toggle with Enhanced Animation and Emojis
    const togglePassword = document.getElementById('togglePassword');
    const passwordInput = document.getElementById('password');

    if (togglePassword && passwordInput) {
        togglePassword.addEventListener('click', function () {
            const type = passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
            passwordInput.setAttribute('type', type);
            
            // Enhanced icon animation with emoji toggle
            this.style.transform = 'scale(0.8)';
            setTimeout(() => {
                this.classList.toggle('hidden');
                this.style.transform = 'scale(1)';
            }, 150);
        });
    }

    // 2. Input Field Animations and Validation
    const inputs = document.querySelectorAll('input[type="email"], input[type="password"]');
    inputs.forEach(input => {
        const wrapper = input.closest('.input-wrapper');
        const icon = wrapper.querySelector('.input-icon');
        const label = wrapper.querySelector('.floating-label');
        
        // Focus animations
        input.addEventListener('focus', () => {
            wrapper.style.transform = 'translateY(-2px)';
            if (icon) {
                icon.style.transform = 'scale(1.1)';
                icon.style.color = 'var(--border-focus)';
            }
            if (label) {
                label.style.color = 'var(--border-focus)';
            }
        });
        
        input.addEventListener('blur', () => {
            wrapper.style.transform = 'translateY(0)';
            if (icon) {
                icon.style.transform = 'scale(1)';
                if (!input.value) {
                    icon.style.color = 'var(--text-muted)';
                }
            }
            if (label && !input.value) {
                label.style.color = 'var(--text-muted)';
            }
            
            // Only validate email on blur, not password
            if (input.type === 'email') {
                validateInput(input);
            }
        });
        
        // Typing animation and label handling
        input.addEventListener('input', () => {
            if (input.value.length > 0) {
                wrapper.classList.add('has-value');
                if (icon) {
                    icon.style.color = 'var(--border-focus)';
                }
            } else {
                wrapper.classList.remove('has-value');
                if (icon && !input.matches(':focus')) {
                    icon.style.color = 'var(--text-muted)';
                }
            }
        });
    });

    // 3. Form Validation Functions
    function validateInput(input) {
        const wrapper = input.closest('.input-wrapper');
        let isValid = true;
        
        // Remove existing error styles
        wrapper.classList.remove('error');
        removeErrorMessage(wrapper);
        
        if (input.type === 'email') {
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (input.value && !emailRegex.test(input.value)) {
                isValid = false;
                showInputError(wrapper, 'Please enter a valid email address');
            }
        }
        
        if (input.type === 'password') {
            if (input.value && input.value.length < 3) {
                isValid = false;
                showInputError(wrapper, 'Password is too short');
            }
        }
        
        return isValid;
    }
    
    function showInputError(wrapper, message) {
        wrapper.classList.add('error');
        const errorDiv = document.createElement('div');
        errorDiv.className = 'error-message';
        errorDiv.textContent = message;
        wrapper.appendChild(errorDiv);
        
        // Animate error message
        setTimeout(() => {
            errorDiv.style.opacity = '1';
            errorDiv.style.transform = 'translateY(0)';
        }, 10);
    }
    
    function removeErrorMessage(wrapper) {
        const errorMsg = wrapper.querySelector('.error-message');
        if (errorMsg) {
            errorMsg.remove();
        }
    }

    // 4. Message Display System
    function showMessage(message, type = 'info') {
        const container = document.getElementById('messageContainer');
        const messageDiv = document.createElement('div');
        messageDiv.className = `message message-${type}`;
        messageDiv.innerHTML = `
            <div class="message-content">
                <i class="fas ${type === 'error' ? 'fa-exclamation-circle' : type === 'success' ? 'fa-check-circle' : 'fa-info-circle'}"></i>
                <span>${message}</span>
                <button class="message-close" onclick="this.parentElement.parentElement.remove()">
                    <i class="fas fa-times"></i>
                </button>
            </div>
        `;
        
        container.appendChild(messageDiv);
        
        // Animate in
        setTimeout(() => {
            messageDiv.classList.add('show');
        }, 10);
        
        // Auto remove after 5 seconds
        setTimeout(() => {
            if (messageDiv.parentElement) {
                messageDiv.classList.remove('show');
                setTimeout(() => {
                    if (messageDiv.parentElement) {
                        messageDiv.remove();
                    }
                }, 300);
            }
        }, 5000);
    }

    // 5. Enhanced Form Submission with Loading States
    const loginForm = document.getElementById('loginForm');
    const loginBtn = document.querySelector('.login-btn');
    
    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const emailInput = loginForm.querySelector('input[type="email"]');
            const passwordInput = loginForm.querySelector('input[type="password"]');
            
            // Validate all inputs only on form submission
            const isEmailValid = emailInput.value ? validateInput(emailInput) : true;
            const isPasswordValid = passwordInput.value ? validateInput(passwordInput) : true;
            
            if (!isEmailValid || !isPasswordValid) {
                showMessage('Please fix the errors above', 'error');
                return;
            }
            
            if (!emailInput.value || !passwordInput.value) {
                showMessage('Please fill in all required fields', 'error');
                return;
            }
            
            // Show loading state
            loginBtn.classList.add('loading');
            loginBtn.disabled = true;
            
            try {
                const response = await fetch('http://localhost:5000/api/auth/login', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({ 
                        email: emailInput.value, 
                        password: passwordInput.value 
                    })
                });
                
                const data = await response.json();
                console.log('Login response:', data);
                
                if (response.ok) {
                    // Success animation
                    loginBtn.classList.remove('loading');
                    loginBtn.classList.add('success');
                    loginBtn.innerHTML = '<i class="fas fa-check"></i> Success!';
                    
                    showMessage('Login successful! Redirecting...', 'success');
                    
                    // Store user data
                    const user = data.user || data;
                    localStorage.setItem('techbuildUser', JSON.stringify(user));
                    if (data.token) localStorage.setItem('techbuildToken', data.token);
                    localStorage.setItem('TechBuildUser', JSON.stringify(user));
                    if (data.token) localStorage.setItem('TechBuildToken', data.token);
                    if (data.token) localStorage.setItem('userInfo', JSON.stringify({ ...user, token: data.token }));

                    // Redirect with delay for better UX
                    setTimeout(() => {
                        if (user.role === 'admin') {
                            window.location.href = '../html/admin-dashboard.html';
                        } else {
                            window.location.href = '../html/dashboard.html';
                        }
                    }, 1500);
                    
                } else {
                    throw new Error(data.message || 'Login failed');
                }
                
            } catch (error) {
                console.error('Login error:', error);
                
                // Show error message
                showMessage(error.message || 'Login failed. Please check your connection and try again.', 'error');
                
                // Reset button state
                loginBtn.classList.remove('loading');
                loginBtn.disabled = false;
                
                // Add shake animation to form
                loginForm.style.animation = 'shake 0.5s ease-in-out';
                setTimeout(() => {
                    loginForm.style.animation = '';
                }, 500);
            }
        });
    }

    // 6. Remember Me Functionality
    const rememberCheckbox = document.getElementById('rememberMe');
    const emailInput = document.getElementById('email');
    
    // Load saved email if exists
    if (localStorage.getItem('rememberedEmail')) {
        emailInput.value = localStorage.getItem('rememberedEmail');
        rememberCheckbox.checked = true;
    }
    
    // Save email when form is submitted
    if (rememberCheckbox) {
        rememberCheckbox.addEventListener('change', () => {
            if (!rememberCheckbox.checked) {
                localStorage.removeItem('rememberedEmail');
            }
        });
    }

    // 7. Enhanced Accessibility
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && document.activeElement.type !== 'submit') {
            const submitBtn = document.querySelector('.login-btn');
            if (submitBtn && !submitBtn.disabled) {
                submitBtn.click();
            }
        }
    });

    // 9. Page Load Animations Trigger
    setTimeout(() => {
        document.body.classList.add('loaded');
    }, 100);
});