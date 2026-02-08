// ===============================================
// MODERN ADMIN DASHBOARD JAVASCRIPT
// ===============================================

// Check authentication
function getStoredUser() {
    // Prefer canonical keys, fallback to legacy
    let user = JSON.parse(localStorage.getItem('techbuildUser')) || JSON.parse(localStorage.getItem('TechBuildUser'));
    let token = localStorage.getItem('techbuildToken') || localStorage.getItem('TechBuildToken');
    if (!user && localStorage.getItem('userInfo')) {
        const ui = JSON.parse(localStorage.getItem('userInfo'));
        if (ui && ui.token) {
            user = ui; token = ui.token;
        }
    }
    return { user, token };
}

function checkAuth() {
    const { user, token } = getStoredUser();
    if (!user || !token || user.role !== 'admin') {
        window.location.href = 'login.html';
        return false;
    }
    // Normalize to canonical keys to avoid future mismatches
    localStorage.setItem('techbuildUser', JSON.stringify(user));
    if (token) localStorage.setItem('techbuildToken', token);
    return true;
}

// Logout function
function logout() {
    ['techbuildUser','techbuildToken','TechBuildUser','TechBuildToken','userInfo'].forEach(k => localStorage.removeItem(k));
    window.location.href = 'login.html';
}

// ===============================================
// CHARTS AND GRAPHS
// ===============================================

class DashboardCharts {
    constructor() {
        this.charts = {};
        this.initCharts();
    }

    initCharts() {
        this.createRevenueChart();
        this.createCategoryChart();
    }

    createRevenueChart() {
        const ctx = document.getElementById('revenueChart')?.getContext('2d');
        if (!ctx) return;

        this.charts.revenue = new Chart(ctx, {
            type: 'line',
            data: {
                labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
                datasets: [{
                    label: 'Revenue (₹)',
                    data: [65000, 59000, 80000, 81000, 56000, 86421],
                    borderColor: 'rgb(59, 130, 246)',
                    backgroundColor: 'rgba(59, 130, 246, 0.1)',
                    tension: 0.4,
                    fill: true,
                    pointBackgroundColor: 'rgb(59, 130, 246)',
                    pointBorderColor: 'rgb(59, 130, 246)',
                    pointRadius: 5,
                    pointHoverRadius: 7
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false
                    },
                    tooltip: {
                        backgroundColor: 'rgba(0, 0, 0, 0.8)',
                        titleColor: 'white',
                        bodyColor: 'white',
                        borderColor: 'rgb(59, 130, 246)',
                        borderWidth: 1
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        grid: {
                            color: 'rgba(0, 0, 0, 0.1)'
                        },
                        ticks: {
                            callback: function(value) {
                                return '₹' + value.toLocaleString();
                            }
                        }
                    },
                    x: {
                        grid: {
                            display: false
                        }
                    }
                }
            }
        });
    }

    createCategoryChart() {
        const ctx = document.getElementById('categoryChart')?.getContext('2d');
        if (!ctx) return;

        this.charts.category = new Chart(ctx, {
            type: 'pie',
            data: {
                labels: ['Graphics Cards', 'Processors', 'Memory & Storage', 'Motherboards', 'Power Supply', 'Cooling'],
                datasets: [{
                    data: [35, 25, 20, 10, 7, 3],
                    backgroundColor: [
                        '#ef4444',  // Red for Graphics Cards
                        '#3b82f6',  // Blue for Processors
                        '#10b981',  // Green for Memory & Storage
                        '#f59e0b',  // Orange for Motherboards
                        '#8b5cf6',  // Purple for Power Supply
                        '#06b6d4'   // Cyan for Cooling
                    ],
                    borderWidth: 2,
                    borderColor: '#ffffff',
                    hoverBorderWidth: 3,
                    hoverOffset: 10
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: {
                            padding: 20,
                            usePointStyle: true,
                            font: {
                                size: 12
                            }
                        }
                    },
                    tooltip: {
                        backgroundColor: 'rgba(0, 0, 0, 0.8)',
                        titleColor: 'white',
                        bodyColor: 'white',
                        borderWidth: 1,
                        callbacks: {
                            label: function(context) {
                                return context.label + ': ' + context.parsed + '%';
                            }
                        }
                    }
                }
            }
        });
    }

    updateCharts(data) {
        // Update charts with real data when available
        if (data.revenue && this.charts.revenue) {
            this.charts.revenue.data.datasets[0].data = data.revenue;
            this.charts.revenue.update();
        }
        
        if (data.categories && this.charts.category) {
            this.charts.category.data.datasets[0].data = data.categories;
            this.charts.category.update();
        }
    }
}

// ===============================================
// THEME MANAGEMENT
// ===============================================

class ThemeManager {
    constructor() {
        this.theme = localStorage.getItem('theme') || 'light';
        this.init();
    }

    init() {
        this.applyTheme(this.theme);
        this.bindEvents();
    }

    applyTheme(theme) {
        document.body.setAttribute('data-theme', theme);
        localStorage.setItem('theme', theme);
        this.theme = theme;
        
        // Add smooth transition for theme change
        document.body.style.transition = 'background-color 0.3s ease, color 0.3s ease';
        setTimeout(() => {
            document.body.style.transition = '';
        }, 300);
    }

    toggleTheme() {
        const newTheme = this.theme === 'light' ? 'dark' : 'light';
        this.applyTheme(newTheme);
        
        // Add ripple effect to theme toggle
        this.createRippleEffect();
    }

    createRippleEffect() {
        const themeToggle = document.getElementById('themeToggle');
        if (!themeToggle) return;

        const ripple = document.createElement('div');
        ripple.style.cssText = `
            position: absolute;
            border-radius: 50%;
            background: rgba(255, 255, 255, 0.6);
            transform: scale(0);
            animation: ripple 0.6s linear;
            pointer-events: none;
            top: 50%;
            left: 50%;
            width: 20px;
            height: 20px;
            margin-left: -10px;
            margin-top: -10px;
        `;

        themeToggle.appendChild(ripple);
        setTimeout(() => ripple.remove(), 600);
    }

    bindEvents() {
        const themeToggle = document.getElementById('themeToggle');
        if (themeToggle) {
            themeToggle.addEventListener('click', () => this.toggleTheme());
        }
    }
}

// ===============================================
// SIDEBAR MANAGEMENT
// ===============================================

class SidebarManager {
    constructor() {
        // Mobile functionality removed
    }

    init() {
        // Mobile functionality removed
    }

    bindEvents() {
        // Mobile functionality removed

        // Handle escape key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && this.sidebar && this.sidebar.classList.contains('active')) {
                this.closeSidebar();
            }
        });
    }

    toggleSidebar() {
        if (this.sidebar) {
            this.sidebar.classList.toggle('active');
            if (this.overlay) {
                this.overlay.classList.toggle('active');
            }
            document.body.style.overflow = this.sidebar.classList.contains('active') ? 'hidden' : '';
        }
    }

    closeSidebar() {
        if (this.sidebar) {
            this.sidebar.classList.remove('active');
            if (this.overlay) {
                this.overlay.classList.remove('active');
            }
            document.body.style.overflow = '';
        }
    }

    handleResize() {
        if (window.innerWidth > 992) {
            this.closeSidebar();
        }
    }
}

// ===============================================
// ANIMATION MANAGER
// ===============================================

class AnimationManager {
    constructor() {
        this.init();
    }

    init() {
        this.animateOnLoad();
        this.setupIntersectionObserver();
    }

    animateOnLoad() {
        // Animate stats cards
        const statCards = document.querySelectorAll('.stat-card');
        statCards.forEach((card, index) => {
            setTimeout(() => {
                card.classList.add('animate-slide-in-up');
            }, index * 100);
        });

        // Animate header
        const header = document.querySelector('.header');
        if (header) {
            header.classList.add('animate-slide-in-right');
        }

        // Animate cards
        const cards = document.querySelectorAll('.card');
        cards.forEach((card, index) => {
            setTimeout(() => {
                card.classList.add('animate-fade-in');
            }, (statCards.length * 100) + (index * 200));
        });
    }

    setupIntersectionObserver() {
        const observerOptions = {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
        };

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('animate-fade-in');
                    observer.unobserve(entry.target);
                }
            });
        }, observerOptions);

        // Observe elements that load later
        document.querySelectorAll('.stat-card, .card').forEach(el => {
            if (!el.classList.contains('animate-slide-in-up') && !el.classList.contains('animate-fade-in')) {
                observer.observe(el);
            }
        });
    }
}

// ===============================================
// REFRESH DATA FUNCTIONALITY
// ===============================================

function setupRefreshData() {
    const refreshBtn = document.getElementById('refreshData');
    if (refreshBtn) {
        refreshBtn.addEventListener('click', async function() {
            // Add loading state
            const icon = this.querySelector('i');
            const originalClass = icon.className;
            
            icon.className = 'fas fa-spinner fa-spin';
            this.disabled = true;
            
            try {
                // Simulate API call
                await new Promise(resolve => setTimeout(resolve, 1000));
                
                // In real app, you would fetch fresh data here
                console.log('Data refreshed');
                
                // Show success feedback
                this.style.background = 'var(--color-success)';
                setTimeout(() => {
                    this.style.background = '';
                }, 1000);
                
            } catch (error) {
                console.error('Error refreshing data:', error);
                this.style.background = 'var(--color-danger)';
                setTimeout(() => {
                    this.style.background = '';
                }, 1000);
            } finally {
                icon.className = originalClass;
                this.disabled = false;
            }
        });
    }
}

// ===============================================
// DASHBOARD INITIALIZATION
// ===============================================

document.addEventListener('DOMContentLoaded', () => {
    // Check authentication
    if (!checkAuth()) return;

    // Initialize managers
    const themeManager = new ThemeManager();
    const sidebarManager = new SidebarManager();
    const animationManager = new AnimationManager();
    const dashboardCharts = new DashboardCharts();

    // Setup refresh functionality
    setupRefreshData();

    // Add logout event listeners
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', (e) => {
            e.preventDefault();
            logout();
        });
    }

    const headerLogout = document.getElementById('headerLogout');
    if (headerLogout) {
        headerLogout.addEventListener('click', (e) => {
            e.preventDefault();
            logout();
        });
    }

    // Load dashboard data
    loadModernDashboardData();
    loadRecentOrders();

    // Setup auto-refresh (every 5 minutes)
    setInterval(() => {
        loadModernDashboardData();
        loadRecentOrders();
    }, 5 * 60 * 1000);
});

// ===============================================
// MODERN DASHBOARD DATA LOADING
// ===============================================

async function loadModernDashboardData() {
    try {
        const response = await fetch('http://localhost:5000/api/admin/dashboard/stats');
        if (response.ok) {
            const data = await response.json();
            
            // Update stat values with animation
            updateStatValue('.stat-card.primary .stat-value', `₹${data.totalRevenue?.toLocaleString() || '0'}`);
            updateStatValue('.stat-card.success .stat-value', data.totalUsers || 0);
            updateStatValue('.stat-card.warning .stat-value', data.totalOrders || 0);
            updateStatValue('.stat-card.danger .stat-value', data.lowStockCount || 0);
        } else {
            // Handle API error gracefully
            document.querySelectorAll('.stat-value').forEach(el => {
                el.textContent = 'N/A';
                el.style.color = 'var(--color-danger)';
            });
        }
    } catch (error) {
        console.error('Error loading dashboard stats:', error);
        document.querySelectorAll('.stat-value').forEach(el => {
            el.textContent = 'Error';
            el.style.color = 'var(--color-danger)';
        });
    }
}

function updateStatValue(selector, newValue) {
    const element = document.querySelector(selector);
    if (!element) return;
    
    // Add loading animation
    element.style.opacity = '0.5';
    element.style.transform = 'scale(0.95)';
    
    setTimeout(() => {
        element.textContent = newValue;
        element.style.opacity = '1';
        element.style.transform = 'scale(1)';
        element.style.color = 'var(--text-primary)';
    }, 200);
}
// ===============================================
// ENHANCED RECENT ORDERS LOADING
// ===============================================

// Load recent orders for dashboard
async function loadRecentOrders() {
    const tbody = document.querySelector('.modern-table tbody');
    if (!tbody) return;
    
    // Show loading state
    tbody.innerHTML = `
        <tr>
            <td colspan="5" class="text-center" style="padding: 2rem;">
                <div class="loading" style="height: 20px; width: 100%; border-radius: 10px;"></div>
            </td>
        </tr>
    `;
    
    try {
        const token = localStorage.getItem('TechBuildToken') || localStorage.getItem('techbuildToken');
        const response = await fetch('http://localhost:5000/api/admin/orders?limit=5&sort=desc', {
            headers: {
                'Authorization': token ? `Bearer ${token}` : '',
                'Content-Type': 'application/json'
            }
        });
        
        let orders = [];
        if (response.ok) {
            orders = await response.json();
        }
        
        if (!Array.isArray(orders) || orders.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="5" class="text-center" style="padding: 2rem; color: var(--text-tertiary);">
                        <i class="fas fa-inbox fa-2x" style="margin-bottom: 1rem; display: block;"></i>
                        No recent orders found
                    </td>
                </tr>
            `;
            return;
        }
        
        // Animate in the new data
        tbody.style.opacity = '0';
        tbody.innerHTML = orders.slice(0, 5).map((order, index) => {
            const statusClass = getStatusClass(order.status || 'processing');
            return `
                <tr style="animation-delay: ${index * 100}ms;" class="animate-fade-in">
                    <td><strong>#${order._id?.slice(-6) || 'N/A'}</strong></td>
                    <td>${order.user?.name || 'Customer'}</td>
                    <td>${order.createdAt ? new Date(order.createdAt).toLocaleDateString() : 'N/A'}</td>
                    <td><strong>₹${order.totalPrice?.toLocaleString() || '0'}</strong></td>
                    <td><span class="status ${statusClass}">${order.status || 'Processing'}</span></td>
                </tr>
            `;
        }).join('');
        
        // Fade in the table
        setTimeout(() => {
            tbody.style.opacity = '1';
        }, 100);
        
    } catch (error) {
        console.error('Error loading recent orders:', error);
        tbody.innerHTML = `
            <tr>
                <td colspan="5" class="text-center" style="padding: 2rem; color: var(--color-danger);">
                    <i class="fas fa-exclamation-triangle fa-2x" style="margin-bottom: 1rem; display: block;"></i>
                    Failed to load recent orders
                </td>
            </tr>
        `;
    }
}

function getStatusClass(status) {
    const statusMap = {
        'delivered': 'delivered',
        'processing': 'processing', 
        'shipped': 'shipped',
        'cancelled': 'canceled',
        'canceled': 'canceled',
        'pending': 'processing'
    };
    return statusMap[status.toLowerCase()] || 'processing';
}

// ===============================================
// UTILITY FUNCTIONS & EVENT HANDLERS
// ===============================================

// Add ripple effect to buttons
function addRippleEffect(e) {
    const button = e.currentTarget;
    const rect = button.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    const x = e.clientX - rect.left - size / 2;
    const y = e.clientY - rect.top - size / 2;
    
    const ripple = document.createElement('div');
    ripple.style.cssText = `
        position: absolute;
        width: ${size}px;
        height: ${size}px;
        left: ${x}px;
        top: ${y}px;
        background: rgba(255, 255, 255, 0.5);
        border-radius: 50%;
        transform: scale(0);
        animation: ripple 0.6s linear;
        pointer-events: none;
    `;
    
    button.style.position = 'relative';
    button.style.overflow = 'hidden';
    button.appendChild(ripple);
    
    setTimeout(() => ripple.remove(), 600);
}

// Add ripple effect to all action buttons
document.addEventListener('click', (e) => {
    if (e.target.closest('.action-btn')) {
        addRippleEffect(e);
    }
});

// Handle page visibility change
document.addEventListener('visibilitychange', () => {
    if (!document.hidden) {
        // Refresh data when user comes back to the tab
        loadModernDashboardData();
        loadRecentOrders();
    }
});

// Add CSS for ripple animation
const style = document.createElement('style');
style.textContent = `
    @keyframes ripple {
        to {
            transform: scale(4);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

// Export functions for testing
if (typeof window !== 'undefined') {
    window.dashboardFunctions = {
        loadModernDashboardData,
        loadRecentOrders,
        logout,
        getStoredUser
    };
}