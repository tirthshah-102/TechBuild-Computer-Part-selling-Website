// TechBuild - Modern Admin Users Management System
// Enhanced with modern functionality and responsive design

class AdminUsersManager {
    constructor() {
        this.currentView = 'cards'; // 'table' or 'cards'
        this.users = [];
        this.filteredUsers = [];
        this.currentPage = 1;
        this.usersPerPage = 10;
        this.filters = {
            search: '',
            role: '',
            status: ''
        };
        this.isInitialized = false;
        this.eventListenersSetup = false;
        
        // Check authentication first
        if (!this.checkAuth()) return;
        
        this.init();
    }

    // ===============================================
    // AUTHENTICATION
    // ===============================================

    getStoredUser() {
        let user = JSON.parse(localStorage.getItem('techbuildUser')) || JSON.parse(localStorage.getItem('TechBuildUser'));
        let token = localStorage.getItem('techbuildToken') || localStorage.getItem('TechBuildToken');
        if (!user && localStorage.getItem('userInfo')) {
            const ui = JSON.parse(localStorage.getItem('userInfo'));
            if (ui && ui.token) { user = ui; token = ui.token; }
        }
        return { user, token };
    }

    checkAuth() {
        const { user, token } = this.getStoredUser();
        if (!user || !token || user.role !== 'admin') {
            window.location.href = 'login.html';
            return false;
        }
        // Normalize
        localStorage.setItem('techbuildUser', JSON.stringify(user));
        if (token) localStorage.setItem('techbuildToken', token);
        return true;
    }

    logout() {
        ['techbuildUser','techbuildToken','TechBuildUser','TechBuildToken','userInfo'].forEach(k => localStorage.removeItem(k));
        window.location.href = 'login.html';
    }

    init() {
        if (this.isInitialized) {
            console.log('AdminUsersManager already initialized, skipping...');
            return;
        }
        
        console.log('Initializing AdminUsersManager...');
        this.initializeTheme();
        this.setupEventListeners();
        
        // Show loading state initially
        this.showLoadingState();
        
        // Load users and then render
        this.loadUsers().then(() => {
            this.hideLoadingState();
            this.updateStats();
            this.renderUsers();
            this.isInitialized = true;
            console.log('AdminUsersManager initialization complete');
        }).catch(error => {
            console.error('Error initializing users:', error);
            this.hideLoadingState();
            this.showEmptyState();
            this.isInitialized = true;
        });
    }

    // ===============================================
    // THEME MANAGEMENT
    // ===============================================

    initializeTheme() {
        const savedTheme = localStorage.getItem('admin-theme') || 'light';
        document.documentElement.setAttribute('data-theme', savedTheme);
        this.updateThemeIcon(savedTheme);
    }

    toggleTheme() {
        const currentTheme = document.documentElement.getAttribute('data-theme');
        const newTheme = currentTheme === 'light' ? 'dark' : 'light';
        
        document.documentElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('admin-theme', newTheme);
        this.updateThemeIcon(newTheme);
    }

    updateThemeIcon(theme) {
        const lightIcon = document.querySelector('.light-icon');
        const darkIcon = document.querySelector('.dark-icon');
        
        if (lightIcon && darkIcon) {
            if (theme === 'dark') {
                lightIcon.style.opacity = '0';
                darkIcon.style.opacity = '1';
            } else {
                lightIcon.style.opacity = '1';
                darkIcon.style.opacity = '0';
            }
        }
    }

    // ===============================================
    // EVENT LISTENERS
    // ===============================================

    setupEventListeners() {
        // Prevent duplicate event listeners
        if (this.eventListenersSetup) {
            console.log('Event listeners already setup, skipping...');
            return;
        }
        
        console.log('Setting up event listeners...');
        
        // Theme toggle
        const themeToggle = document.querySelector('.theme-toggle');
        if (themeToggle) {
            themeToggle.addEventListener('click', () => this.toggleTheme());
        }

        // View toggle buttons
        const viewBtns = document.querySelectorAll('.view-btn');
        viewBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                // Handle both button and icon clicks
                const button = e.target.closest('.view-btn');
                const view = button ? button.dataset.view : null;
                
                console.log('View button clicked:', view);
                
                if (view) {
                    this.switchView(view);
                }
            });
        });

        // Search and filter inputs
        const searchInput = document.getElementById('searchInput');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                this.filters.search = e.target.value;
                this.filterUsers();
            });
        }

        const roleFilter = document.getElementById('roleFilter');
        if (roleFilter) {
            roleFilter.addEventListener('change', (e) => {
                this.filters.role = e.target.value;
                this.filterUsers();
            });
        }

        const statusFilter = document.getElementById('statusFilter');
        if (statusFilter) {
            statusFilter.addEventListener('change', (e) => {
                this.filters.status = e.target.value;
                this.filterUsers();
            });
        }

        // Add user button
        const addUserBtn = document.getElementById('addUserBtn');
        if (addUserBtn) {
            addUserBtn.addEventListener('click', () => this.openAddUserModal());
        }

        // Modal close buttons and overlay
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal-overlay') || e.target.classList.contains('modal-close')) {
                this.closeModals();
            }
        });

        // Add logout button functionality
        const logoutBtn = document.getElementById('logoutBtn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', (e) => {
                e.preventDefault();
                this.logout();
            });
        }

        // Add refresh button functionality  
        const refreshBtn = document.getElementById('refreshUsers');
        if (refreshBtn) {
            refreshBtn.addEventListener('click', (e) => {
                e.preventDefault();
                this.showLoadingState();
                this.loadUsers().then(() => {
                    this.hideLoadingState();
                    this.updateStats();
                    this.renderUsers();
                    this.showNotification('Users refreshed successfully', 'success');
                });
            });
        }

        // Escape key to close modals
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.closeModals();
            }
        });
        
        this.eventListenersSetup = true;
        console.log('Event listeners setup complete');
    }

    // ===============================================
    // VIEW MANAGEMENT
    // ===============================================

    switchView(view) {
        this.currentView = view;
        
        // Update active button
        document.querySelectorAll('.view-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        const activeBtn = document.querySelector(`[data-view="${view}"]`);
        if (activeBtn) {
            activeBtn.classList.add('active');
        }
        
        // Render users in new view
        this.renderUsers();
    }

    // ===============================================
    // FORCE RELOAD METHOD
    // ===============================================
    
    forceReload() {
        console.log('Force reloading users data...');
        this.showLoadingState();
        this.isInitialized = false;
        
        this.loadUsers().then(() => {
            this.hideLoadingState();
            this.updateStats();
            this.renderUsers();
            this.isInitialized = true;
            console.log('Force reload complete');
        }).catch(error => {
            console.error('Error during force reload:', error);
            this.hideLoadingState();
            this.showEmptyState();
        });
    }

    // ===============================================
    // LOADING STATE MANAGEMENT
    // ===============================================

    showLoadingState() {
        console.log('Showing loading state...');
        const loadingState = document.getElementById('loadingState');
        const usersContainer = document.getElementById('usersContainer');
        const emptyState = document.getElementById('emptyState');
        
        console.log('Loading elements found:', {
            loadingState: !!loadingState,
            usersContainer: !!usersContainer,
            emptyState: !!emptyState
        });
        
        if (loadingState) {
            loadingState.style.display = 'flex';
            console.log('Loading state displayed');
        }
        if (usersContainer) usersContainer.style.display = 'none';
        if (emptyState) emptyState.style.display = 'none';
    }

    hideLoadingState() {
        console.log('Hiding loading state...');
        const loadingState = document.getElementById('loadingState');
        const usersContainer = document.getElementById('usersContainer');
        
        if (loadingState) {
            loadingState.style.display = 'none';
            console.log('Loading state hidden');
        }
        if (usersContainer) {
            usersContainer.style.display = 'block';
            console.log('Users container shown');
        }
    }

    showEmptyState() {
        console.log('Showing empty state...');
        const loadingState = document.getElementById('loadingState');
        const usersContainer = document.getElementById('usersContainer');
        const emptyState = document.getElementById('emptyState');
        
        if (loadingState) loadingState.style.display = 'none';
        if (usersContainer) usersContainer.style.display = 'none';
        if (emptyState) {
            emptyState.style.display = 'flex';
            console.log('Empty state displayed');
        }
    }

    // ===============================================
    // DATA MANAGEMENT
    // ===============================================

    async loadUsers() {
        console.log('Loading users...');
        try {
            // Load from API only
            const response = await fetch('http://localhost:5000/api/admin/users');
            if (response.ok) {
                this.users = await response.json();
                console.log('Loaded users from API:', this.users.length);
            } else {
                console.error('Failed to load users from API');
                this.users = [];
            }
        } catch (error) {
            console.error('Error loading users:', error);
            this.users = [];
        }
        
        this.filteredUsers = [...this.users];
        return Promise.resolve();
    }

    filterUsers() {
        this.filteredUsers = this.users.filter(user => {
            const matchesSearch = user.name.toLowerCase().includes(this.filters.search.toLowerCase()) ||
                                user.email.toLowerCase().includes(this.filters.search.toLowerCase());
            const matchesRole = !this.filters.role || user.role === this.filters.role;
            const matchesStatus = !this.filters.status || user.status === this.filters.status;
            
            return matchesSearch && matchesRole && matchesStatus;
        });
        
        this.currentPage = 1;
        this.renderUsers();
        this.updateStats();
    }

    // ===============================================
    // STATISTICS
    // ===============================================

    updateStats() {
        const totalUsers = this.users.length;
        const adminUsers = this.users.filter(u => u.role === 'admin').length;
        const regularUsers = this.users.filter(u => u.role === 'user').length;
        const activeUsers = this.users.filter(u => u.status === 'active').length;

        // Update stat cards with fallback for missing elements
        this.updateStatCard('totalUsers', totalUsers);
        this.updateStatCard('adminUsers', adminUsers);
        this.updateStatCard('regularUsers', regularUsers);
        this.updateStatCard('activeUsers', activeUsers);
        
        // Also update alternative IDs if they exist
        this.updateStatCard('inactiveUsers', this.users.filter(u => u.status === 'inactive').length);
    }

    updateStatCard(statId, value) {
        const statElement = document.getElementById(statId);
        if (statElement) {
            statElement.textContent = value;
        }
    }

    // ===============================================
    // RENDERING
    // ===============================================

    renderUsers() {
        const container = document.getElementById('usersContainer');
        if (!container) {
            console.error('usersContainer not found');
            return;
        }

        console.log('Rendering users:', this.filteredUsers.length, 'users in', this.currentView, 'view');

        // Show or hide empty state
        if (this.filteredUsers.length === 0) {
            this.showEmptyState();
            return;
        }

        // Hide loading and empty states
        this.hideLoadingState();
        const emptyState = document.getElementById('emptyState');
        if (emptyState) emptyState.style.display = 'none';

        if (this.currentView === 'table') {
            this.renderTableView(container);
        } else {
            this.renderCardView(container);
        }
        
        this.renderPagination();
    }

    renderTableView(container) {
        const startIndex = (this.currentPage - 1) * this.usersPerPage;
        const endIndex = startIndex + this.usersPerPage;
        const paginatedUsers = this.filteredUsers.slice(startIndex, endIndex);

        container.innerHTML = `
            <div class="users-table-container">
                <div class="table-header">
                    <h3 class="table-title">Users (${this.filteredUsers.length})</h3>
                </div>
                <table class="users-table">
                    <thead>
                        <tr>
                            <th>User</th>
                            <th>Role</th>
                            <th>Status</th>
                            <th>Join Date</th>
                            <th>Last Login</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${paginatedUsers.map(user => this.renderUserRow(user)).join('')}
                    </tbody>
                </table>
                ${this.renderPaginationContainer()}
            </div>
        `;

        this.attachActionEventListeners();
    }

    renderUserRow(user) {
        const initials = user.name.split(' ').map(n => n[0]).join('').toUpperCase();
        
        return `
            <tr>
                <td>
                    <div class="user-avatar-cell">
                        <div class="user-avatar">${initials}</div>
                        <div>
                            <div class="user-name">${user.name}</div>
                            <div class="user-email">${user.email}</div>
                        </div>
                    </div>
                </td>
                <td>
                    <span class="user-role-badge ${user.role}">${user.role}</span>
                </td>
                <td>
                    <span class="status-badge ${user.status}">
                        <span class="status-indicator"></span>
                        ${user.status}
                    </span>
                </td>
                <td>${this.formatDate(user.joinDate)}</td>
                <td>${this.formatDateTime(user.lastLogin)}</td>
                <td>
                    <div class="actions-cell">
                        <button class="action-btn-icon view" data-id="${user._id}" title="View User">
                            <i class="fas fa-eye"></i>
                        </button>
                        <button class="action-btn-icon edit" data-id="${user._id}" title="Edit User">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="action-btn-icon delete" data-id="${user._id}" title="Delete User">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </td>
            </tr>
        `;
    }

    renderCardView(container) {
        const startIndex = (this.currentPage - 1) * this.usersPerPage;
        const endIndex = startIndex + this.usersPerPage;
        const paginatedUsers = this.filteredUsers.slice(startIndex, endIndex);

        container.innerHTML = `
            <div class="users-grid">
                ${paginatedUsers.map(user => this.renderUserCard(user)).join('')}
            </div>
            ${this.renderPaginationContainer()}
        `;

        this.attachActionEventListeners();
    }

    renderUserCard(user) {
        const initials = user.name.split(' ').map(n => n[0]).join('').toUpperCase();
        
        return `
            <div class="user-card">
                <div class="user-card-header">
                    <div class="user-card-avatar">${initials}</div>
                    <div class="user-card-info">
                        <div class="user-card-name">${user.name}</div>
                        <div class="user-card-email">${user.email}</div>
                    </div>
                </div>
                
                <div class="user-card-details">
                    <div class="user-detail-row">
                        <span class="user-detail-label">Role</span>
                        <span class="user-role-badge ${user.role}">${user.role}</span>
                    </div>
                    <div class="user-detail-row">
                        <span class="user-detail-label">Status</span>
                        <span class="status-badge ${user.status}">
                            <span class="status-indicator"></span>
                            ${user.status}
                        </span>
                    </div>
                    <div class="user-detail-row">
                        <span class="user-detail-label">Join Date</span>
                        <span class="user-detail-value">${this.formatDate(user.joinDate)}</span>
                    </div>
                    <div class="user-detail-row">
                        <span class="user-detail-label">Last Login</span>
                        <span class="user-detail-value">${this.formatDateTime(user.lastLogin)}</span>
                    </div>
                    ${user.phone ? `
                    <div class="user-detail-row">
                        <span class="user-detail-label">Phone</span>
                        <span class="user-detail-value">${user.phone}</span>
                    </div>` : ''}
                </div>
                
                <div class="user-card-actions">
                    <button class="action-btn secondary view" data-id="${user._id}">
                        <i class="fas fa-eye"></i>
                        View
                    </button>
                    <button class="action-btn secondary edit" data-id="${user._id}">
                        <i class="fas fa-edit"></i>
                        Edit
                    </button>
                    <button class="action-btn danger delete" data-id="${user._id}">
                        <i class="fas fa-trash"></i>
                        Delete
                    </button>
                </div>
            </div>
        `;
    }

    attachActionEventListeners() {
        // View buttons
        document.querySelectorAll('.view').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const userId = e.target.closest('button').dataset.id;
                this.viewUser(userId);
            });
        });

        // Edit buttons
        document.querySelectorAll('.edit').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const userId = e.target.closest('button').dataset.id;
                this.editUser(userId);
            });
        });

        // Delete buttons
        document.querySelectorAll('.delete').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const userId = e.target.closest('button').dataset.id;
                this.deleteUser(userId);
            });
        });
    }

    renderPaginationContainer() {
        const totalPages = Math.ceil(this.filteredUsers.length / this.usersPerPage);
        const startIndex = (this.currentPage - 1) * this.usersPerPage + 1;
        const endIndex = Math.min(this.currentPage * this.usersPerPage, this.filteredUsers.length);

        if (totalPages <= 1) return '';

        return `
            <div class="pagination-container">
                <div class="pagination-info">
                    Showing ${startIndex}-${endIndex} of ${this.filteredUsers.length} users
                </div>
                <div class="pagination">
                    <button class="pagination-btn ${this.currentPage === 1 ? 'disabled' : ''}" 
                            onclick="adminUsers.goToPage(${this.currentPage - 1})" 
                            ${this.currentPage === 1 ? 'disabled' : ''}>
                        <i class="fas fa-chevron-left"></i>
                    </button>
                    
                    ${this.renderPageNumbers(totalPages)}
                    
                    <button class="pagination-btn ${this.currentPage === totalPages ? 'disabled' : ''}" 
                            onclick="adminUsers.goToPage(${this.currentPage + 1})" 
                            ${this.currentPage === totalPages ? 'disabled' : ''}>
                        <i class="fas fa-chevron-right"></i>
                    </button>
                </div>
            </div>
        `;
    }

    renderPageNumbers(totalPages) {
        let pages = '';
        const maxVisiblePages = 5;
        let startPage = Math.max(1, this.currentPage - Math.floor(maxVisiblePages / 2));
        let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);

        if (endPage - startPage + 1 < maxVisiblePages) {
            startPage = Math.max(1, endPage - maxVisiblePages + 1);
        }

        for (let i = startPage; i <= endPage; i++) {
            pages += `
                <button class="pagination-btn ${i === this.currentPage ? 'active' : ''}" 
                        onclick="adminUsers.goToPage(${i})">
                    ${i}
                </button>
            `;
        }

        return pages;
    }

    goToPage(page) {
        const totalPages = Math.ceil(this.filteredUsers.length / this.usersPerPage);
        if (page >= 1 && page <= totalPages) {
            this.currentPage = page;
            this.renderUsers();
        }
    }

    // ===============================================
    // USER ACTIONS
    // ===============================================

    async viewUser(userId) {
        try {
            const response = await fetch(`http://localhost:5000/api/admin/users/${userId}`);
            const user = response.ok ? await response.json() : this.users.find(u => u._id === userId);
            
            if (user) {
                // Create a more elegant modal view instead of alert
                const details = `
                    Name: ${user.name}
                    Email: ${user.email}
                    Role: ${user.role}
                    Status: ${user.status || 'N/A'}
                    Phone: ${user.phone || 'N/A'}
                    Address: ${user.address || 'N/A'}
                    Join Date: ${user.joinDate ? this.formatDate(user.joinDate) : 'N/A'}
                    Last Login: ${user.lastLogin ? this.formatDateTime(user.lastLogin) : 'N/A'}
                `;
                alert(`User Details:\n\n${details}`);
            } else {
                this.showNotification('User not found', 'error');
            }
        } catch (error) {
            console.log('Error viewing user:', error);
            this.showNotification('Error loading user details', 'error');
        }
    }

    async editUser(userId) {
        try {
            const response = await fetch(`http://localhost:5000/api/admin/users/${userId}`);
            const user = response.ok ? await response.json() : this.users.find(u => u._id === userId);
            
            if (user) {
                this.openEditUserModal(user);
            } else {
                this.showNotification('User not found', 'error');
            }
        } catch (error) {
            console.log('Error loading user for edit:', error);
            this.showNotification('Error loading user for edit', 'error');
        }
    }

    async deleteUser(userId) {
        const user = this.users.find(u => u._id === userId);
        if (user && confirm(`Are you sure you want to delete ${user.name}?`)) {
            try {
                const response = await fetch(`http://localhost:5000/api/admin/users/${userId}`, {
                    method: 'DELETE'
                });
                
                if (response.ok) {
                    this.users = this.users.filter(u => u._id !== userId);
                    this.filterUsers();
                    this.showNotification('User deleted successfully', 'success');
                } else {
                    throw new Error('Failed to delete user');
                }
            } catch (error) {
                console.error('Error deleting user:', error);
                this.showNotification('Failed to delete user', 'error');
            }
        }
    }

    async saveUser(formData) {
        const userId = formData.get('userId');
        const userData = {
            name: formData.get('userName'),
            email: formData.get('userEmail'),
            role: formData.get('userRole'),
            status: formData.get('userStatus') || 'active',
            phone: formData.get('userPhone'),
            address: formData.get('userAddress')
        };
        
        const password = formData.get('userPassword');
        if (password) {
            userData.password = password;
        }
        
        try {
            const url = userId ? 
                `http://localhost:5000/api/admin/users/${userId}` : 
                'http://localhost:5000/api/admin/users';
                
            const method = userId ? 'PUT' : 'POST';
            
            const response = await fetch(url, {
                method: method,
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(userData)
            });
            
            if (response.ok) {
                this.showNotification(userId ? 'User updated successfully!' : 'User added successfully!', 'success');
                this.closeModals();
                this.loadUsers();
            } else {
                throw new Error('API error');
            }
        } catch (error) {
            console.error('Error saving user:', error);
            this.showNotification('Failed to save user. Please try again.', 'error');
        }
    }

    // ===============================================
    // MODALS
    // ===============================================

    openAddUserModal() {
        const modal = document.getElementById('userModal');
        const modalTitle = document.getElementById('modalTitle');
        const userForm = document.getElementById('userForm');
        
        if (modal && modalTitle && userForm) {
            modalTitle.textContent = 'Add New User';
            userForm.reset();
            
            // Set up form submission
            const formHandler = async (e) => {
                e.preventDefault();
                const formData = new FormData(userForm);
                await this.saveUser(formData);
                userForm.removeEventListener('submit', formHandler);
            };
            
            userForm.addEventListener('submit', formHandler);
            modal.classList.add('active');
        }
    }

    openEditUserModal(user) {
        const modal = document.getElementById('userModal');
        const modalTitle = document.getElementById('modalTitle');
        const userForm = document.getElementById('userForm');
        
        if (modal && modalTitle && userForm) {
            modalTitle.textContent = 'Edit User';
            
            // Populate form fields
            const fields = {
                'userId': user._id,
                'userName': user.name,
                'userEmail': user.email,
                'userRole': user.role,
                'userStatus': user.status || 'active',
                'userPhone': user.phone || '',
                'userAddress': user.address || ''
            };
            
            Object.entries(fields).forEach(([fieldId, value]) => {
                const field = document.getElementById(fieldId);
                if (field) field.value = value;
            });
            
            // Make password optional for editing
            const passwordField = document.getElementById('userPassword');
            if (passwordField) {
                passwordField.required = false;
                passwordField.value = '';
            }
            
            // Set up form submission
            const formHandler = async (e) => {
                e.preventDefault();
                const formData = new FormData(userForm);
                await this.saveUser(formData);
                userForm.removeEventListener('submit', formHandler);
            };
            
            userForm.addEventListener('submit', formHandler);
            modal.classList.add('active');
        }
    }

    closeModals() {
        const modals = document.querySelectorAll('.modal-overlay');
        modals.forEach(modal => {
            modal.classList.remove('active');
        });
        
        // Reset forms
        const forms = document.querySelectorAll('form');
        forms.forEach(form => {
            form.reset();
            const passwordField = form.querySelector('#userPassword');
            if (passwordField) passwordField.required = true;
        });
    }

    // ===============================================
    // UTILITIES
    // ===============================================

    formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    }

    formatDateTime(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    }

    showNotification(message, type = 'info') {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 1rem 1.5rem;
            border-radius: 8px;
            color: white;
            font-weight: 500;
            z-index: 9999;
            transform: translateX(100%);
            transition: transform 0.3s ease;
            max-width: 400px;
        `;
        
        // Set background color based on type
        const colors = {
            success: '#10b981',
            error: '#ef4444',
            warning: '#f59e0b',
            info: '#3b82f6'
        };
        notification.style.backgroundColor = colors[type] || colors.info;
        notification.textContent = message;
        
        // Add to document
        document.body.appendChild(notification);
        
        // Show notification
        setTimeout(() => {
            notification.style.transform = 'translateX(0)';
        }, 100);
        
        // Remove notification after 3 seconds
        setTimeout(() => {
            notification.style.transform = 'translateX(100%)';
            setTimeout(() => {
                if (document.body.contains(notification)) {
                    document.body.removeChild(notification);
                }
            }, 300);
        }, 3000);
    }
}

// Initialize the admin users manager
let adminUsers;

// Function to initialize the admin users manager
function initializeAdminUsers() {
    // Always create fresh instance if needed
    if (!window.adminUsers || !window.adminUsers.isInitialized) {
        window.adminUsers = new AdminUsersManager();
        window.userManager = window.adminUsers;
    }
    // Built-in retry mechanism for failed loads
}

// Initialize on DOM ready - Primary initialization
document.addEventListener('DOMContentLoaded', () => {
    console.log('DOM Content Loaded - Initializing Admin Users');
    initializeAdminUsers();
});

// Backup initialization for already loaded DOM
if (document.readyState === 'complete' || document.readyState === 'interactive') {
    console.log('DOM already loaded, initializing immediately');
    setTimeout(initializeAdminUsers, 50);
}

// Additional backup initialization
setTimeout(() => {
    if (!window.adminUsers || !window.adminUsers.isInitialized) {
        console.log('Fallback initialization triggered');
        initializeAdminUsers();
    }
}, 1000);

// Initialize when page becomes visible (for navigation)
document.addEventListener('visibilitychange', () => {
    if (!document.hidden) {
        initializeAdminUsers();
    }
});

// Initialize on window focus (backup)
window.addEventListener('focus', () => {
    if (window.location.pathname.includes('admin-users.html')) {
        initializeAdminUsers();
    }
});

// Initialize on page load (for navigation without refresh)
window.addEventListener('load', () => {
    if (window.location.pathname.includes('admin-users.html')) {
        setTimeout(initializeAdminUsers, 500);
    }
});

// Initialize on hashchange (if using hash routing)
window.addEventListener('hashchange', () => {
    if (window.location.pathname.includes('admin-users.html')) {
        setTimeout(initializeAdminUsers, 200);
    }
});

// Aggressive initialization - run after 1 second to catch any missed scenarios
setTimeout(() => {
    if (window.location.pathname.includes('admin-users.html')) {
        console.log('Running aggressive initialization check...');
        const usersContainer = document.getElementById('usersContainer');
        const loadingState = document.getElementById('loadingState');
        
        // If the page elements exist but no users are showing, force initialize
        if (usersContainer && loadingState && (!adminUsers || !adminUsers.isInitialized)) {
            console.log('Forcing initialization due to missed initialization');
            initializeAdminUsers();
        }
        
        // Additional check - if we have empty state showing, try initialization
        const emptyState = document.getElementById('emptyState');
        if (emptyState && emptyState.style.display !== 'none') {
            console.log('Empty state showing, trying initialization...');
            initializeAdminUsers();
        }
    }
}, 1000);

// Auto-refresh users every 30 seconds
setInterval(() => {
    if (window.userManager) {
        console.log('Auto-refreshing users...');
        window.userManager.loadUsers();
    }
}, 30000);

// Initialize theme manager for consistent theming across pages
class GlobalThemeManager {
    constructor() {
        this.currentTheme = localStorage.getItem('techbuild-theme') || 'light';
        this.init();
    }

    init() {
        this.applyTheme(this.currentTheme);
        this.setupThemeToggle();
        this.listenForThemeChanges();
    }

    applyTheme(theme) {
        document.documentElement.setAttribute('data-theme', theme);
        localStorage.setItem('techbuild-theme', theme);
        this.currentTheme = theme;
        this.updateThemeToggleIcons();
        
        // Broadcast theme change to other tabs/pages
        localStorage.setItem('techbuild-theme-changed', Date.now().toString());
    }

    updateThemeToggleIcons() {
        const themeToggle = document.getElementById('themeToggle');
        if (themeToggle) {
            const lightIcon = themeToggle.querySelector('.light-icon');
            const darkIcon = themeToggle.querySelector('.dark-icon');
            
            if (this.currentTheme === 'dark') {
                if (lightIcon) lightIcon.style.display = 'inline-block';
                if (darkIcon) darkIcon.style.display = 'none';
            } else {
                if (lightIcon) lightIcon.style.display = 'none';
                if (darkIcon) darkIcon.style.display = 'inline-block';
            }
        }
    }

    setupThemeToggle() {
        const themeToggle = document.getElementById('themeToggle');
        if (themeToggle) {
            themeToggle.addEventListener('click', () => {
                this.toggleTheme();
            });
        }
    }

    toggleTheme() {
        const newTheme = this.currentTheme === 'light' ? 'dark' : 'light';
        this.applyTheme(newTheme);
    }

    listenForThemeChanges() {
        // Listen for theme changes from other tabs/pages
        window.addEventListener('storage', (e) => {
            if (e.key === 'techbuild-theme-changed') {
                const newTheme = localStorage.getItem('techbuild-theme');
                if (newTheme && newTheme !== this.currentTheme) {
                    this.currentTheme = newTheme;
                    document.documentElement.setAttribute('data-theme', newTheme);
                    this.updateThemeToggleIcons();
                }
            }
        });
    }
}

// Initialize global theme manager
const globalThemeManager = new GlobalThemeManager();

// Legacy function support for HTML onclick attributes
function logout() {
    if (adminUsers) {
        adminUsers.logout();
    }
}

// Utility functions for date formatting
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
}

function formatDateTime(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = AdminUsersManager;
}