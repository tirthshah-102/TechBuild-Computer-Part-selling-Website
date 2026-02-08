// Check authentication
function getStoredUser() {
    let user = JSON.parse(localStorage.getItem('techbuildUser')) || JSON.parse(localStorage.getItem('TechBuildUser'));
    let token = localStorage.getItem('techbuildToken') || localStorage.getItem('TechBuildToken');
    if (!user && localStorage.getItem('userInfo')) {
        const ui = JSON.parse(localStorage.getItem('userInfo'));
        if (ui && ui.token) { user = ui; token = ui.token; }
    }
    return { user, token };
}

function checkAuth() {
    const { user, token } = getStoredUser();
    if (!user || !token || user.role !== 'admin') {
        window.location.href = 'login.html';
        return false;
    }
    localStorage.setItem('techbuildUser', JSON.stringify(user));
    if (token) localStorage.setItem('techbuildToken', token);
    return true;
}

// Logout function
function logout() {
    ['techbuildUser','techbuildToken','TechBuildUser','TechBuildToken','userInfo'].forEach(k => localStorage.removeItem(k));
    window.location.href = 'login.html';
}

// Theme management
function initTheme() {
    const theme = localStorage.getItem('theme') || 'light';
    document.body.setAttribute('data-theme', theme);
    
    const themeToggle = document.getElementById('themeToggle');
    if (themeToggle) {
        themeToggle.addEventListener('click', () => {
            const currentTheme = document.body.getAttribute('data-theme');
            const newTheme = currentTheme === 'light' ? 'dark' : 'light';
            document.body.setAttribute('data-theme', newTheme);
            localStorage.setItem('theme', newTheme);
        });
    }
}

// Mobile menu removed
function initMobileMenu() {
    // Mobile functionality removed
    if (false) {
        // Placeholder
            sidebarOverlay.classList.remove('active');
        });
    }
}

// Modal functionality
function initModals() {
    const modals = document.querySelectorAll('.modal-overlay');
    const closeButtons = document.querySelectorAll('.modal-close');
    
    // Close modal functions
    function closeModal(modal) {
        modal.classList.remove('active');
    }
    
    function openModal(modal) {
        modal.classList.add('active');
    }
    
    // Close button listeners
    closeButtons.forEach(btn => {
        btn.addEventListener('click', (e) => {
            const modal = e.target.closest('.modal-overlay');
            if (modal) closeModal(modal);
        });
    });
    
    // Overlay click to close
    modals.forEach(modal => {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                closeModal(modal);
            }
        });
    });
    
    // Export functions for use in other functions
    window.openModal = openModal;
    window.closeModal = closeModal;
}

// Orders data and state
let allOrders = [];
let filteredOrders = [];
let currentPage = 1;
const itemsPerPage = 10;
let currentSort = { field: 'createdAt', direction: 'desc' };

// Initialize orders page
document.addEventListener('DOMContentLoaded', () => {
    // Check authentication
    if (!checkAuth()) return;
    
    // Initialize components
    initTheme();
    initMobileMenu();
    initModals();
    initSearch();
    initFilters();
    initTableSorting();
    initViewToggle();
    
    // Add event listeners
    document.getElementById('logoutBtn').addEventListener('click', (e) => {
        e.preventDefault();
        logout();
    });
    
    document.getElementById('exportOrders').addEventListener('click', exportOrders);
    document.getElementById('refreshOrders').addEventListener('click', loadOrders);
    
    // Load orders
    loadOrders();
    
    // Auto-refresh every 30 seconds
    setInterval(loadOrders, 30000);
});

// Search functionality
function initSearch() {
    const searchInput = document.getElementById('searchOrders');
    const clearSearchBtn = document.getElementById('clearSearch');
    
    if (searchInput) {
        searchInput.addEventListener('input', debounce(handleSearch, 300));
    }
    
    if (clearSearchBtn) {
        clearSearchBtn.addEventListener('click', () => {
            searchInput.value = '';
            clearSearchBtn.style.display = 'none';
            handleSearch();
        });
    }
}

// Debounce function for search
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Handle search
function handleSearch() {
    const searchTerm = document.getElementById('searchOrders').value.toLowerCase();
    const clearBtn = document.getElementById('clearSearch');
    
    if (searchTerm) {
        clearBtn.style.display = 'block';
        filteredOrders = allOrders.filter(order => 
            order._id.toLowerCase().includes(searchTerm) ||
            (order.user?.name || '').toLowerCase().includes(searchTerm) ||
            (order.user?.email || '').toLowerCase().includes(searchTerm)
        );
    } else {
        clearBtn.style.display = 'none';
        filteredOrders = [...allOrders];
    }
    
    currentPage = 1;
    applyFiltersAndRender();
}

// Initialize filters
function initFilters() {
    const statusFilter = document.getElementById('statusFilter');
    const dateFilter = document.getElementById('dateFilter');
    const clearFiltersBtn = document.getElementById('clearFilters');
    const clearFiltersEmpty = document.getElementById('clearFiltersEmpty');
    
    if (statusFilter) {
        statusFilter.addEventListener('change', applyFiltersAndRender);
    }
    
    if (dateFilter) {
        dateFilter.addEventListener('change', applyFiltersAndRender);
    }
    
    if (clearFiltersBtn) {
        clearFiltersBtn.addEventListener('click', clearAllFilters);
    }
    
    if (clearFiltersEmpty) {
        clearFiltersEmpty.addEventListener('click', clearAllFilters);
    }
}

// Clear all filters
function clearAllFilters() {
    document.getElementById('statusFilter').value = '';
    document.getElementById('dateFilter').value = '';
    document.getElementById('searchOrders').value = '';
    document.getElementById('clearSearch').style.display = 'none';
    
    filteredOrders = [...allOrders];
    currentPage = 1;
    applyFiltersAndRender();
}

// Apply filters and render
function applyFiltersAndRender() {
    let orders = [...filteredOrders];
    
    // Apply status filter
    const statusFilter = document.getElementById('statusFilter').value;
    if (statusFilter) {
        orders = orders.filter(order => order.status === statusFilter);
    }
    
    // Apply date filter
    const dateFilter = document.getElementById('dateFilter').value;
    if (dateFilter) {
        const now = new Date();
        let startDate;
        
        switch (dateFilter) {
            case 'today':
                startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
                break;
            case 'week':
                startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
                break;
            case 'month':
                startDate = new Date(now.getFullYear(), now.getMonth(), 1);
                break;
            case 'quarter':
                const quarter = Math.floor(now.getMonth() / 3);
                startDate = new Date(now.getFullYear(), quarter * 3, 1);
                break;
        }
        
        if (startDate) {
            orders = orders.filter(order => new Date(order.createdAt) >= startDate);
        }
    }
    
    // Apply sorting
    orders.sort((a, b) => {
        let valueA = a[currentSort.field];
        let valueB = b[currentSort.field];
        
        if (currentSort.field === 'customer') {
            valueA = a.user?.name || '';
            valueB = b.user?.name || '';
        } else if (currentSort.field === 'amount') {
            valueA = a.totalPrice || 0;
            valueB = b.totalPrice || 0;
        } else if (currentSort.field === 'date') {
            valueA = new Date(a.createdAt);
            valueB = new Date(b.createdAt);
        }
        
        if (typeof valueA === 'string') {
            valueA = valueA.toLowerCase();
            valueB = valueB.toLowerCase();
        }
        
        if (currentSort.direction === 'asc') {
            return valueA < valueB ? -1 : valueA > valueB ? 1 : 0;
        } else {
            return valueA > valueB ? -1 : valueA < valueB ? 1 : 0;
        }
    });
    
    updateStats(orders);
    renderOrders(orders);
    renderPagination(orders);
}

// Initialize table sorting
function initTableSorting() {
    const sortableHeaders = document.querySelectorAll('.sortable');
    
    sortableHeaders.forEach(header => {
        header.addEventListener('click', () => {
            const field = header.dataset.sort;
            
            if (currentSort.field === field) {
                currentSort.direction = currentSort.direction === 'asc' ? 'desc' : 'asc';
            } else {
                currentSort.field = field;
                currentSort.direction = 'asc';
            }
            
            // Update sort icons
            sortableHeaders.forEach(h => h.classList.remove('sorted'));
            header.classList.add('sorted');
            
            const icon = header.querySelector('.sort-icon');
            icon.className = `fas fa-sort-${currentSort.direction === 'asc' ? 'up' : 'down'} sort-icon`;
            
            applyFiltersAndRender();
        });
    });
}

// Initialize view toggle
function initViewToggle() {
    const viewBtns = document.querySelectorAll('.view-btn');
    const tableView = document.getElementById('tableView');
    const gridView = document.getElementById('gridView');
    
    viewBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const view = btn.dataset.view;
            
            viewBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            if (view === 'table') {
                tableView.style.display = 'block';
                gridView.style.display = 'none';
            } else {
                tableView.style.display = 'none';
                gridView.style.display = 'block';
            }
        });
    });
}

// Load orders from API
async function loadOrders() {
    const loadingState = document.getElementById('loadingState');
    const emptyState = document.getElementById('emptyState');
    
    try {
        if (loadingState) loadingState.style.display = 'flex';
        if (emptyState) emptyState.style.display = 'none';
        
        const token = localStorage.getItem('TechBuildToken');
        const response = await fetch('http://localhost:5000/api/admin/orders', {
            headers: {
                'Authorization': token ? `Bearer ${token}` : ''
            }
        });
        
        if (response.ok) {
            allOrders = await response.json();
            filteredOrders = [...allOrders];
        } else {
            allOrders = [];
            filteredOrders = [];
        }
        
        if (loadingState) loadingState.style.display = 'none';
        applyFiltersAndRender();
        
    } catch (error) {
        console.log('Error loading orders:', error);
        if (loadingState) loadingState.style.display = 'none';
        allOrders = [];
        filteredOrders = [];
        applyFiltersAndRender();
    }
}

// Update stats
function updateStats(orders) {
    document.getElementById('totalOrders').textContent = orders.length;
    document.getElementById('processingOrders').textContent = orders.filter(o => o.status === 'processing').length;
    document.getElementById('shippedOrders').textContent = orders.filter(o => o.status === 'shipped').length;
    document.getElementById('deliveredOrders').textContent = orders.filter(o => o.status === 'delivered').length;
}

// Render orders in table/grid
function renderOrders(orders) {
    const tableBody = document.getElementById('ordersTableBody');
    const gridContainer = document.getElementById('ordersGridContainer');
    const emptyState = document.getElementById('emptyState');
    const ordersCount = document.getElementById('ordersCount');
    
    // Update count
    if (ordersCount) {
        ordersCount.textContent = `${orders.length} order${orders.length !== 1 ? 's' : ''}`;
    }
    
    // Show/hide empty state
    if (orders.length === 0) {
        if (emptyState) emptyState.style.display = 'flex';
        if (tableBody) tableBody.innerHTML = '';
        if (gridContainer) gridContainer.innerHTML = '';
        return;
    } else {
        if (emptyState) emptyState.style.display = 'none';
    }
    
    // Pagination
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const paginatedOrders = orders.slice(startIndex, endIndex);
    
    // Render table view
    if (tableBody) {
        tableBody.innerHTML = '';
        paginatedOrders.forEach(order => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td><span class="order-id">#${order._id.slice(-8)}</span></td>
                <td>
                    <div class="customer-info">
                        <div class="customer-name">${order.user?.name || 'Guest'}</div>
                        <div class="customer-email">${order.user?.email || 'N/A'}</div>
                    </div>
                </td>
                <td>${formatDate(order.createdAt)}</td>
                <td><strong>₹${(order.totalPrice || 0).toLocaleString()}</strong></td>
                <td><span class="status-badge ${order.status || 'processing'}">${order.status || 'processing'}</span></td>
                <td>
                    <div class="table-actions-cell">
                        <button class="table-action-btn" onclick="viewOrderDetails('${order._id}')">
                            <i class="fas fa-eye"></i> View
                        </button>
                        <button class="table-action-btn" onclick="updateOrderStatus('${order._id}')">
                            <i class="fas fa-edit"></i> Update
                        </button>
                    </div>
                </td>
            `;
            tableBody.appendChild(row);
        });
    }
    
    // Render grid view
    if (gridContainer) {
        gridContainer.innerHTML = '';
        paginatedOrders.forEach(order => {
            const card = document.createElement('div');
            card.className = 'order-card';
            card.innerHTML = `
                <div class="order-card-header">
                    <div class="order-card-id">#${order._id.slice(-8)}</div>
                    <span class="status-badge ${order.status || 'processing'}">${order.status || 'processing'}</span>
                </div>
                <div class="order-card-body">
                    <div class="customer-info">
                        <div class="customer-name">${order.user?.name || 'Guest'}</div>
                        <div class="customer-email">${order.user?.email || 'N/A'}</div>
                    </div>
                    <div class="order-meta">
                        <div class="order-date">${formatDate(order.createdAt)}</div>
                        <div class="order-amount">₹${(order.totalPrice || 0).toLocaleString()}</div>
                    </div>
                </div>
                <div class="order-card-actions">
                    <button class="action-btn secondary" onclick="viewOrderDetails('${order._id}')">
                        <i class="fas fa-eye"></i> View Details
                    </button>
                    <button class="action-btn primary" onclick="updateOrderStatus('${order._id}')">
                        <i class="fas fa-edit"></i> Update Status
                    </button>
                </div>
            `;
            gridContainer.appendChild(card);
        });
    }
}

// Render pagination
function renderPagination(orders) {
    const paginationContainer = document.getElementById('paginationContainer');
    const pagination = document.getElementById('pagination');
    const showingStart = document.getElementById('showingStart');
    const showingEnd = document.getElementById('showingEnd');
    const totalOrdersCount = document.getElementById('totalOrdersCount');
    
    if (!paginationContainer || orders.length === 0) {
        if (paginationContainer) paginationContainer.style.display = 'none';
        return;
    }
    
    paginationContainer.style.display = 'flex';
    
    const totalPages = Math.ceil(orders.length / itemsPerPage);
    const startIndex = (currentPage - 1) * itemsPerPage + 1;
    const endIndex = Math.min(currentPage * itemsPerPage, orders.length);
    
    // Update info
    if (showingStart) showingStart.textContent = startIndex;
    if (showingEnd) showingEnd.textContent = endIndex;
    if (totalOrdersCount) totalOrdersCount.textContent = orders.length;
    
    // Render pagination buttons
    if (pagination) {
        pagination.innerHTML = '';
        
        // Previous button
        const prevBtn = document.createElement('button');
        prevBtn.className = `pagination-btn ${currentPage === 1 ? 'disabled' : ''}`;
        prevBtn.innerHTML = '<i class="fas fa-chevron-left"></i>';
        prevBtn.onclick = () => {
            if (currentPage > 1) {
                currentPage--;
                applyFiltersAndRender();
            }
        };
        pagination.appendChild(prevBtn);
        
        // Page numbers
        const startPage = Math.max(1, currentPage - 2);
        const endPage = Math.min(totalPages, currentPage + 2);
        
        for (let i = startPage; i <= endPage; i++) {
            const pageBtn = document.createElement('button');
            pageBtn.className = `pagination-btn ${i === currentPage ? 'active' : ''}`;
            pageBtn.textContent = i;
            pageBtn.onclick = () => {
                currentPage = i;
                applyFiltersAndRender();
            };
            pagination.appendChild(pageBtn);
        }
        
        // Next button
        const nextBtn = document.createElement('button');
        nextBtn.className = `pagination-btn ${currentPage === totalPages ? 'disabled' : ''}`;
        nextBtn.innerHTML = '<i class="fas fa-chevron-right"></i>';
        nextBtn.onclick = () => {
            if (currentPage < totalPages) {
                currentPage++;
                applyFiltersAndRender();
            }
        };
        pagination.appendChild(nextBtn);
    }
}

// Format date
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

// View order details
async function viewOrderDetails(orderId) {
    try {
        const order = allOrders.find(o => o._id === orderId);
        if (order) {
            displayOrderDetails(order);
            const modal = document.getElementById('orderModal');
            if (modal && window.openModal) {
                window.openModal(modal);
            }
        } else {
            alert('Order not found.');
        }
    } catch (error) {
        console.log('Error loading order details:', error);
        alert('Error loading order details.');
    }
}

// Display order details in modal
function displayOrderDetails(order) {
    console.log('Displaying order details:', order);
    console.log('Order items with images:', order.orderItems?.map(item => ({
        name: item.name,
        image: item.image,
        finalImagePath: item.image ? (item.image.startsWith('/uploads/') ? item.image : `/uploads/${item.image.split('/').pop()}`) : '/uploads/placeholder.png'
    })));
    
    const orderDetails = document.getElementById('orderDetails');
    
    orderDetails.innerHTML = `
        <div class="order-detail-section">
            <div class="order-detail-title">Order Information</div>
            <div class="order-detail-grid">
                <div class="order-detail-item">
                    <div class="order-detail-label">Order ID</div>
                    <div class="order-detail-value">#${order._id}</div>
                </div>
                <div class="order-detail-item">
                    <div class="order-detail-label">Status</div>
                    <div class="order-detail-value">
                        <span class="status-badge ${order.status}">${order.status}</span>
                    </div>
                </div>
                <div class="order-detail-item">
                    <div class="order-detail-label">Order Date</div>
                    <div class="order-detail-value">${formatDate(order.createdAt)}</div>
                </div>
                <div class="order-detail-item">
                    <div class="order-detail-label">Total Amount</div>
                    <div class="order-detail-value"><strong>₹${(order.totalPrice || 0).toLocaleString()}</strong></div>
                </div>
            </div>
        </div>
        
        <div class="order-detail-section">
            <div class="order-detail-title">Customer Information</div>
            <div class="order-detail-grid">
                <div class="order-detail-item">
                    <div class="order-detail-label">Name</div>
                    <div class="order-detail-value">${order.user?.name || 'N/A'}</div>
                </div>
                <div class="order-detail-item">
                    <div class="order-detail-label">Email</div>
                    <div class="order-detail-value">${order.user?.email || 'N/A'}</div>
                </div>
                <div class="order-detail-item">
                    <div class="order-detail-label">Phone</div>
                    <div class="order-detail-value">${order.shippingAddress?.phone || 'N/A'}</div>
                </div>
            </div>
        </div>
        
        <div class="order-detail-section">
            <div class="order-detail-title">Shipping Address</div>
            <div class="order-detail-grid">
                <div class="order-detail-item">
                    <div class="order-detail-label">Full Name</div>
                    <div class="order-detail-value">${order.shippingAddress?.fullName || 'N/A'}</div>
                </div>
                <div class="order-detail-item">
                    <div class="order-detail-label">Address</div>
                    <div class="order-detail-value">${order.shippingAddress?.address || 'N/A'}</div>
                </div>
            </div>
        </div>
        
        <div class="order-detail-section">
            <div class="order-detail-title">Order Items</div>
            <table class="order-items-table">
                <thead>
                    <tr>
                        <th>Image</th>
                        <th>Product</th>
                        <th>Quantity</th>
                        <th>Unit Price</th>
                        <th>Total</th>
                    </tr>
                </thead>
                <tbody>
                    ${order.orderItems?.map(item => {
                        // Get base URL for API
                        const baseURL = 'http://localhost:5000'; // You can make this dynamic later
                        
                        // Handle different image path formats
                        let imageSrc = `${baseURL}/uploads/placeholder.png`; // default with server URL
                        if (item.image) {
                            if (item.image.startsWith('http')) {
                                // Already a full URL
                                imageSrc = item.image;
                            } else if (item.image.startsWith('/uploads/')) {
                                imageSrc = baseURL + item.image;
                            } else if (item.image.startsWith('uploads/')) {
                                imageSrc = baseURL + '/' + item.image;
                            } else if (item.image.includes('/uploads/')) {
                                imageSrc = baseURL + '/uploads/' + item.image.split('/uploads/')[1];
                            } else {
                                // Assume it's just a filename
                                imageSrc = baseURL + '/uploads/' + item.image.split('/').pop();
                            }
                        }
                        
                        return `
                        <tr>
                            <td>
                                <div class="product-image-cell">
                                    <img src="${imageSrc}" 
                                         alt="${item.name || 'Product'}" 
                                         class="order-item-image"
                                         onerror="this.src='${baseURL}/uploads/placeholder.png'; console.log('Image failed to load:', '${imageSrc}');"
                                         onload="console.log('Image loaded successfully:', '${imageSrc}');">
                                </div>
                            </td>
                            <td>
                                <div class="product-name-cell">
                                    ${item.name || 'Unknown Product'}
                                </div>
                            </td>
                            <td class="text-center">${item.quantity || 0}</td>
                            <td class="text-right">₹${(item.price || 0).toLocaleString()}</td>
                            <td class="text-right"><strong>₹${((item.price || 0) * (item.quantity || 0)).toLocaleString()}</strong></td>
                        </tr>`;
                    }).join('') || '<tr><td colspan="5">No items found</td></tr>'}
                </tbody>
            </table>
            
            <div class="order-total-section">
                <div class="order-total-row">
                    <span>Subtotal:</span>
                    <span>₹${(order.totalPrice || 0).toLocaleString()}</span>
                </div>
                <div class="order-total-row">
                    <span>Total:</span>
                    <span>₹${(order.totalPrice || 0).toLocaleString()}</span>
                </div>
            </div>
        </div>
        
        <div class="order-detail-section">
            <div class="order-detail-title">Quick Actions</div>
            <div class="bulk-actions">
                <button class="action-btn warning" onclick="updateOrderStatusQuick('${order._id}', 'processing')">
                    <i class="fas fa-clock"></i> Mark Processing
                </button>
                <button class="action-btn primary" onclick="updateOrderStatusQuick('${order._id}', 'shipped')">
                    <i class="fas fa-truck"></i> Mark Shipped
                </button>
                <button class="action-btn success" onclick="updateOrderStatusQuick('${order._id}', 'delivered')">
                    <i class="fas fa-check-circle"></i> Mark Delivered
                </button>
                <button class="action-btn danger" onclick="updateOrderStatusQuick('${order._id}', 'canceled')">
                    <i class="fas fa-times-circle"></i> Mark Canceled
                </button>
            </div>
        </div>
    `;
}

// Update order status with modern modal
async function updateOrderStatus(orderId) {
    const order = allOrders.find(o => o._id === orderId);
    if (!order) return;
    
    // Store current order ID for the update
    window.currentUpdateOrderId = orderId;
    
    // Update the modal content
    const currentStatusBadge = document.getElementById('currentStatusBadge');
    const newStatusSelect = document.getElementById('newStatusSelect');
    
    if (currentStatusBadge) {
        currentStatusBadge.textContent = order.status;
        currentStatusBadge.className = `status-badge ${order.status}`;
    }
    
    if (newStatusSelect) {
        newStatusSelect.value = order.status;
    }
    
    // Show the modal
    const modal = document.getElementById('updateStatusModal');
    if (modal) {
        modal.classList.add('active');
    }
}

// Update order status directly
async function updateOrderStatusQuick(orderId, newStatus) {
    try {
        const token = localStorage.getItem('TechBuildToken');
        const response = await fetch(`http://localhost:5000/api/admin/orders/${orderId}/status`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': token ? `Bearer ${token}` : ''
            },
            body: JSON.stringify({ status: newStatus })
        });
        
        if (response.ok) {
            // Update local data
            const orderIndex = allOrders.findIndex(o => o._id === orderId);
            if (orderIndex !== -1) {
                allOrders[orderIndex].status = newStatus;
                filteredOrders = [...allOrders];
                applyFiltersAndRender();
            }
            
            // Close modal if open
            const modal = document.getElementById('orderModal');
            if (modal && window.closeModal) {
                window.closeModal(modal);
            }
            
            // Show success message
            showNotification('Order status updated successfully!', 'success');
        } else {
            const data = await response.json();
            showNotification('Error updating order status: ' + (data.message || 'Unknown error'), 'error');
        }
    } catch (error) {
        console.log('Error updating order:', error);
        showNotification('Error updating order status: ' + error.message, 'error');
    }
}

// Show notification
function showNotification(message, type = 'info') {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <div class="notification-content">
            <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
            <span>${message}</span>
        </div>
        <button class="notification-close">
            <i class="fas fa-times"></i>
        </button>
    `;
    
    // Add styles if not already added
    if (!document.querySelector('#notification-styles')) {
        const styles = document.createElement('style');
        styles.id = 'notification-styles';
        styles.textContent = `
            .notification {
                position: fixed;
                top: 2rem;
                right: 2rem;
                background: var(--bg-card);
                border: 1px solid var(--border-primary);
                border-radius: var(--border-radius-md);
                box-shadow: var(--shadow-lg);
                padding: 1rem;
                display: flex;
                align-items: center;
                gap: 1rem;
                z-index: 10000;
                animation: slideIn 0.3s ease-out;
                max-width: 400px;
            }
            .notification-success { border-left: 4px solid var(--success-500); }
            .notification-error { border-left: 4px solid var(--danger-500); }
            .notification-info { border-left: 4px solid var(--primary-500); }
            .notification-content {
                display: flex;
                align-items: center;
                gap: 0.5rem;
                flex: 1;
                font-size: 0.875rem;
                color: var(--text-primary);
            }
            .notification-success .notification-content i { color: var(--success-500); }
            .notification-error .notification-content i { color: var(--danger-500); }
            .notification-info .notification-content i { color: var(--primary-500); }
            .notification-close {
                background: none;
                border: none;
                color: var(--text-muted);
                cursor: pointer;
                padding: 0.25rem;
                border-radius: var(--border-radius-sm);
            }
            .notification-close:hover { background: var(--bg-tertiary); }
            @keyframes slideIn {
                from { transform: translateX(100%); opacity: 0; }
                to { transform: translateX(0); opacity: 1; }
            }
        `;
        document.head.appendChild(styles);
    }
    
    // Add to page
    document.body.appendChild(notification);
    
    // Close button
    const closeBtn = notification.querySelector('.notification-close');
    closeBtn.addEventListener('click', () => {
        notification.remove();
    });
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        if (notification.parentNode) {
            notification.remove();
        }
    }, 5000);
}

// Export orders
function exportOrders() {
    try {
        const csvContent = generateCSV(filteredOrders);
        downloadCSV(csvContent, 'orders.csv');
        showNotification('Orders exported successfully!', 'success');
    } catch (error) {
        showNotification('Error exporting orders: ' + error.message, 'error');
    }
}

// Generate CSV content
function generateCSV(orders) {
    const headers = ['Order ID', 'Customer Name', 'Customer Email', 'Date', 'Status', 'Total Amount', 'Items Count'];
    const rows = orders.map(order => [
        order._id,
        order.user?.name || 'N/A',
        order.user?.email || 'N/A',
        formatDate(order.createdAt),
        order.status || 'processing',
        order.totalPrice || 0,
        order.orderItems?.length || 0
    ]);
    
    const csvContent = [headers, ...rows]
        .map(row => row.map(field => `"${field}"`).join(','))
        .join('\n');
    
    return csvContent;
}

// Download CSV file
function downloadCSV(csvContent, filename) {
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    
    if (link.download !== undefined) {
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', filename);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }
}

// Setup status update modal event listeners
document.addEventListener('DOMContentLoaded', function() {
    // Close modal buttons
    const closeStatusModal = document.getElementById('closeStatusModal');
    const cancelStatusUpdate = document.getElementById('cancelStatusUpdate');
    const confirmStatusUpdate = document.getElementById('confirmStatusUpdate');
    const statusModal = document.getElementById('updateStatusModal');
    
    // Close modal events
    if (closeStatusModal) {
        closeStatusModal.addEventListener('click', () => {
            statusModal.classList.remove('active');
        });
    }
    
    if (cancelStatusUpdate) {
        cancelStatusUpdate.addEventListener('click', () => {
            statusModal.classList.remove('active');
        });
    }
    
    // Click outside to close
    if (statusModal) {
        statusModal.addEventListener('click', (e) => {
            if (e.target === statusModal) {
                statusModal.classList.remove('active');
            }
        });
    }
    
    // Confirm status update
    if (confirmStatusUpdate) {
        confirmStatusUpdate.addEventListener('click', async () => {
            const newStatusSelect = document.getElementById('newStatusSelect');
            if (newStatusSelect && window.currentUpdateOrderId) {
                const newStatus = newStatusSelect.value;
                const order = allOrders.find(o => o._id === window.currentUpdateOrderId);
                
                if (order && newStatus !== order.status) {
                    statusModal.classList.remove('active');
                    await updateOrderStatusQuick(window.currentUpdateOrderId, newStatus);
                } else {
                    statusModal.classList.remove('active');
                }
            }
        });
    }
});

// Global functions for onclick handlers
window.viewOrderDetails = viewOrderDetails;
window.updateOrderStatus = updateOrderStatus;
window.updateOrderStatusQuick = updateOrderStatusQuick;