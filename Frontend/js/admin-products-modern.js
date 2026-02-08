// ===============================================
// MODERN ADMIN PRODUCTS PAGE - TECHBUILD
// ===============================================

// Theme Management
class ThemeManager {
    constructor() {
        this.currentTheme = localStorage.getItem('theme') || 'light';
        this.init();
    }

    init() {
        this.applyTheme(this.currentTheme);
        this.setupThemeToggle();
    }

    applyTheme(theme) {
        document.documentElement.setAttribute('data-theme', theme);
        localStorage.setItem('theme', theme);
        this.currentTheme = theme;
        this.updateThemeIcon();
    }

    updateThemeIcon() {
        const themeIcon = document.getElementById('themeIcon');
        if (themeIcon) {
            themeIcon.className = this.currentTheme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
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
}

// Product Management Class
class ProductManager {
    constructor() {
        console.log('ProductManager constructor called');
        this.products = [];
        this.filteredProducts = [];
        this.currentPage = 1;
        this.itemsPerPage = 10;
        this.sortField = 'name';
        this.sortOrder = 'asc';
        this.filters = {
            search: '',
            category: '',
            status: '',
            stock: ''
        };
        this.init();
    }

    async init() {
        console.log('ProductManager initialization started');
        this.setupEventListeners();
        this.initializeDropdowns();
        await this.loadProducts();
        this.updateStats();
        this.renderProducts();
        this.renderPagination();
        console.log('ProductManager initialization completed');
    }

    initializeDropdowns() {
        console.log('Initializing dropdowns');
        
        // Ensure all dropdowns have proper styling and functionality
        const dropdowns = document.querySelectorAll('select.filter-select, select.form-input');
        dropdowns.forEach((dropdown, index) => {
            console.log(`Dropdown ${index}:`, dropdown.id, 'options:', dropdown.options.length);
            
            // Add change event for debugging
            dropdown.addEventListener('change', (e) => {
                console.log(`Dropdown ${dropdown.id} changed to:`, e.target.value);
            });
            
            // Ensure dropdown is properly styled
            if (!dropdown.style.pointerEvents) {
                dropdown.style.pointerEvents = 'auto';
            }
        });
        
        // Specifically check category dropdowns
        const categoryFilter = document.getElementById('categoryFilter');
        const productCategory = document.getElementById('productCategory');
        const statusFilter = document.getElementById('statusFilter');
        const productStatus = document.getElementById('productStatus');
        
        if (categoryFilter) {
            console.log('Category filter options:', categoryFilter.options.length);
        }
        if (productCategory) {
            console.log('Product category options:', productCategory.options.length);
        }
        if (statusFilter) {
            console.log('Status filter options:', statusFilter.options.length);
        }
        if (productStatus) {
            console.log('Product status options:', productStatus.options.length);
        }
    }

    setupEventListeners() {
        console.log('Setting up event listeners');
        
        // Search functionality
        const searchInput = document.getElementById('searchProducts');
        if (searchInput) {
            console.log('Search input found');
            let searchTimeout;
            searchInput.addEventListener('input', (e) => {
                clearTimeout(searchTimeout);
                searchTimeout = setTimeout(() => {
                    this.filters.search = e.target.value.toLowerCase();
                    this.applyFilters();
                }, 300);
            });
        } else {
            console.error('Search input not found');
        }

        // Filter functionality with enhanced debugging
        const categoryFilter = document.getElementById('categoryFilter');
        const statusFilter = document.getElementById('statusFilter');
        const stockFilter = document.getElementById('stockFilter');
        
        if (categoryFilter) {
            console.log('Category filter found with', categoryFilter.options.length, 'options');
            categoryFilter.addEventListener('change', (e) => {
                console.log('Category filter changed to:', e.target.value);
                this.filters.category = e.target.value;
                this.applyFilters();
            });
            
            // Add click event for debugging
            categoryFilter.addEventListener('click', () => {
                console.log('Category filter clicked');
            });
        } else {
            console.error('Category filter not found');
        }

        if (statusFilter) {
            console.log('Status filter found with', statusFilter.options.length, 'options');
            statusFilter.addEventListener('change', (e) => {
                console.log('Status filter changed to:', e.target.value);
                this.filters.status = e.target.value;
                this.applyFilters();
            });
            
            // Add click event for debugging
            statusFilter.addEventListener('click', () => {
                console.log('Status filter clicked');
            });
        } else {
            console.error('Status filter not found');
        }

        if (stockFilter) {
            console.log('Stock filter found with', stockFilter.options.length, 'options');
            stockFilter.addEventListener('change', (e) => {
                console.log('Stock filter changed to:', e.target.value);
                this.filters.stock = e.target.value;
                this.applyFilters();
            });
            
            // Add click event for debugging
            stockFilter.addEventListener('click', () => {
                console.log('Stock filter clicked');
            });
        } else {
            console.error('Stock filter not found');
        }

        // Modal functionality
        this.setupModalEvents();
        
        // Form submission
        this.setupFormEvents();
        
        // Sidebar toggle
        this.setupSidebarToggle();
    }

    setupSidebarToggle() {
        const sidebarToggle = document.getElementById('sidebarToggle');
        const sidebar = document.querySelector('.sidebar');
        
        if (sidebarToggle && sidebar) {
            sidebarToggle.addEventListener('click', () => {
                sidebar.classList.toggle('active');
            });
        }

        // Close sidebar on outside click (mobile)
        document.addEventListener('click', (e) => {
            if (window.innerWidth <= 1024) {
                const sidebar = document.querySelector('.sidebar');
                const sidebarToggle = document.getElementById('sidebarToggle');
                
                if (sidebar && !sidebar.contains(e.target) && !sidebarToggle.contains(e.target)) {
                    sidebar.classList.remove('active');
                }
            }
        });
    }

    setupModalEvents() {
        console.log('Setting up modal events');
        const modal = document.getElementById('productModal');
        const closeBtns = document.querySelectorAll('.modal-close, #cancelBtn');

        // Don't set up add button here since it's handled in DOMContentLoaded
        console.log('Found', closeBtns.length, 'close buttons');

        closeBtns.forEach((btn, index) => {
            console.log('Setting up close button', index);
            btn.addEventListener('click', () => {
                console.log('Close button clicked');
                this.closeModal();
            });
        });

        if (modal) {
            console.log('Modal found, setting up click-outside-to-close');
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    console.log('Clicked outside modal, closing');
                    this.closeModal();
                }
            });
        } else {
            console.error('Product modal not found!');
        }

        // Image upload handling
        this.setupImageUpload();
    }

    setupImageUpload() {
        const uploadSection = document.querySelector('.image-upload-section');
        const fileInput = document.getElementById('imageUpload');
        
        if (uploadSection && fileInput) {
            uploadSection.addEventListener('click', () => {
                fileInput.click();
            });

            uploadSection.addEventListener('dragover', (e) => {
                e.preventDefault();
                uploadSection.classList.add('dragover');
            });

            uploadSection.addEventListener('dragleave', () => {
                uploadSection.classList.remove('dragover');
            });

            uploadSection.addEventListener('drop', (e) => {
                e.preventDefault();
                uploadSection.classList.remove('dragover');
                this.handleFileUpload(e.dataTransfer.files);
            });

            fileInput.addEventListener('change', (e) => {
                this.handleFileUpload(e.target.files);
            });
        }
    }

    handleFileUpload(files) {
        const previewGrid = document.querySelector('.image-preview-grid');
        if (!previewGrid) return;

        Array.from(files).forEach(file => {
            if (file.type.startsWith('image/')) {
                const reader = new FileReader();
                reader.onload = (e) => {
                    const preview = document.createElement('div');
                    preview.className = 'image-preview';
                    preview.innerHTML = `
                        <img src="${e.target.result}" alt="Preview">
                        <button class="remove-image" type="button" onclick="this.parentElement.remove()">
                            <i class="fas fa-times"></i>
                        </button>
                    `;
                    previewGrid.appendChild(preview);
                };
                reader.readAsDataURL(file);
            }
        });
    }

    setupFormEvents() {
        console.log('Setting up form events');
        const form = document.getElementById('productForm');
        const saveBtn = document.getElementById('saveProductBtn');
        
        if (form) {
            form.addEventListener('submit', (e) => {
                e.preventDefault();
                console.log('Form submitted, calling saveProduct');
                this.saveProduct();
            });
        }
        
        // Also add click handler to save button as backup
        if (saveBtn) {
            saveBtn.addEventListener('click', (e) => {
                e.preventDefault();
                console.log('Save button clicked, calling saveProduct');
                this.saveProduct();
            });
        }

        // Auto-calculate discount
        const mrpInput = document.getElementById('productMRP');
        const priceInput = document.getElementById('productPrice');
        
        if (mrpInput && priceInput) {
            [mrpInput, priceInput].forEach(input => {
                input.addEventListener('input', () => {
                    this.updateDiscountField();
                });
            });
        }
    }

    updateDiscountField() {
        const mrp = parseFloat(document.getElementById('productMRP').value) || 0;
        const price = parseFloat(document.getElementById('productPrice').value) || 0;
        const discountField = document.getElementById('productDiscount');
        
        if (discountField) {
            let discount = 0;
            if (mrp > 0 && price > 0 && price < mrp) {
                discount = Math.round(((mrp - price) / mrp) * 100);
            }
            discountField.value = discount > 0 ? `-${discount}%` : '0%';
        }
    }

    async loadProducts() {
        try {
            this.showLoading(true);
            console.log('Loading products from API...');
            const response = await fetch('http://localhost:5000/api/admin/products');
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const data = await response.json();
            console.log('Raw API response:', data);
            
            // Filter out any invalid products
            this.products = Array.isArray(data) ? data.filter(product => 
                product && 
                product._id && 
                product.name && 
                typeof product === 'object'
            ) : [];
            
            this.filteredProducts = [...this.products];
            console.log('Valid products loaded:', this.products.length);
            
            if (this.products.length === 0) {
                console.warn('No valid products found in API response');
            }
            
        } catch (error) {
            console.error('Error loading products:', error);
            this.showError('Failed to load products. Please ensure the server is running.');
            // Set empty arrays to prevent errors in rendering
            this.products = [];
            this.filteredProducts = [];
        } finally {
            this.showLoading(false);
        }
    }

    applyFilters() {
        this.filteredProducts = this.products.filter(product => {
            const matchesSearch = !this.filters.search || 
                product.name.toLowerCase().includes(this.filters.search) ||
                product.category.toLowerCase().includes(this.filters.search) ||
                product.brand.toLowerCase().includes(this.filters.search);
            
            const matchesCategory = !this.filters.category || 
                product.category === this.filters.category;
            
            const matchesStatus = !this.filters.status || 
                product.status === this.filters.status;
            
            const matchesStock = !this.filters.stock || this.checkStockFilter(product.stock, this.filters.stock);
            
            return matchesSearch && matchesCategory && matchesStatus && matchesStock;
        });

        this.currentPage = 1;
        this.updateStats();
        this.renderProducts();
        this.renderPagination();
    }

    checkStockFilter(stock, filterValue) {
        switch (filterValue) {
            case 'low':
                return stock <= 5 && stock > 0;
            case 'medium':
                return stock >= 6 && stock <= 50;
            case 'high':
                return stock > 50;
            case 'out':
                return stock === 0;
            default:
                return true;
        }
    }

    updateStats() {
        const totalProducts = this.products.length;
        const lowStockProducts = this.products.filter(p => p.stock <= 5 && p.stock > 0).length;
        const outOfStockProducts = this.products.filter(p => p.stock === 0).length;

        // Update stat cards
        this.updateStatCard('totalProducts', totalProducts);
        this.updateStatCard('lowStock', lowStockProducts);
        this.updateStatCard('outOfStock', outOfStockProducts);
    }

    updateStatCard(id, value) {
        const element = document.getElementById(id);
        if (element) {
            element.textContent = value.toLocaleString();
        }
    }

    renderProducts() {
        const tbody = document.getElementById('productsTableBody');
        if (!tbody) return;

        const startIndex = (this.currentPage - 1) * this.itemsPerPage;
        const endIndex = startIndex + this.itemsPerPage;
        const paginatedProducts = this.filteredProducts.slice(startIndex, endIndex);

        if (paginatedProducts.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="7" class="text-center" style="padding: 3rem;">
                        <i class="fas fa-box-open" style="font-size: 3rem; color: var(--text-tertiary); margin-bottom: 1rem;"></i>
                        <p style="color: var(--text-secondary); font-size: 1.1rem;">No products found</p>
                        <p style="color: var(--text-tertiary); font-size: 0.9rem;">Try adjusting your filters or add a new product</p>
                    </td>
                </tr>
            `;
            return;
        }

        tbody.innerHTML = paginatedProducts.map(product => {
            // Ensure we have proper product data
            if (!product._id || !product.name) {
                console.warn('Invalid product data:', product);
                return '';
            }
            
            return `
                <tr>
                    <td>
                        <input type="checkbox" class="checkbox" data-id="${product._id}">
                    </td>
                    <td>
                        <div class="product-info">
                            <img src="${this.getProductImageUrl(product)}" 
                                 alt="${product.name}" 
                                 class="product-image"
                                 onerror="this.src='/img/placeholder.png'">
                            <div class="product-details">
                                <h4>${product.name}</h4>
                                <p>SKU: ${product._id.slice(-6).toUpperCase()}</p>
                                <p>Brand: ${product.brand || 'Unknown'}</p>
                            </div>
                        </div>
                    </td>
                    <td>${product.category}</td>
                    <td>₹${product.price ? product.price.toLocaleString() : '0'}</td>
                    <td>
                        <span class="stock-level ${this.getStockLevelClass(product.stock)}">
                            ${product.stock || 0}
                        </span>
                    </td>
                    <td>
                        <span class="status-badge ${product.status || 'active'}">
                            <i class="fas fa-circle"></i>
                            ${product.status || 'active'}
                        </span>
                    </td>
                    <td>
                        <div class="action-buttons">
                            <button class="btn btn-edit" onclick="window.productManager.editProduct('${product._id}')" title="Edit Product">
                                <i class="fas fa-edit"></i>
                            </button>
                            <button class="btn btn-delete" onclick="window.productManager.deleteProduct('${product._id}')" title="Delete Product">
                                <i class="fas fa-trash"></i>
                            </button>
                        </div>
                    </td>
                </tr>
            `;
        }).filter(html => html !== '').join('');
    }

    getProductImageUrl(product) {
        if (product.images && product.images.length > 0) {
            const image = product.images[0];
            return image.startsWith('http') ? image : `http://localhost:5000/uploads/${image}`;
        }
        return '/img/placeholder.png';
    }

    getStockLevelClass(stock) {
        if (stock === 0) return 'out';
        if (stock <= 5) return 'low';
        if (stock <= 20) return 'medium';
        return 'high';
    }

    renderPagination() {
        const pagination = document.querySelector('.pagination');
        if (!pagination) return;

        const totalPages = Math.ceil(this.filteredProducts.length / this.itemsPerPage);
        
        if (totalPages <= 1) {
            pagination.innerHTML = '';
            return;
        }

        let paginationHTML = '';

        // Previous button
        paginationHTML += `
            <button class="btn ${this.currentPage === 1 ? 'disabled' : ''}" 
                    onclick="productManager.goToPage(${this.currentPage - 1})"
                    ${this.currentPage === 1 ? 'disabled' : ''}>
                <i class="fas fa-chevron-left"></i>
            </button>
        `;

        // Page numbers
        const startPage = Math.max(1, this.currentPage - 2);
        const endPage = Math.min(totalPages, this.currentPage + 2);

        if (startPage > 1) {
            paginationHTML += `<button class="btn" onclick="productManager.goToPage(1)">1</button>`;
            if (startPage > 2) {
                paginationHTML += `<span>...</span>`;
            }
        }

        for (let i = startPage; i <= endPage; i++) {
            paginationHTML += `
                <button class="btn ${i === this.currentPage ? 'active' : ''}" 
                        onclick="productManager.goToPage(${i})">${i}</button>
            `;
        }

        if (endPage < totalPages) {
            if (endPage < totalPages - 1) {
                paginationHTML += `<span>...</span>`;
            }
            paginationHTML += `<button class="btn" onclick="productManager.goToPage(${totalPages})">${totalPages}</button>`;
        }

        // Next button
        paginationHTML += `
            <button class="btn ${this.currentPage === totalPages ? 'disabled' : ''}" 
                    onclick="productManager.goToPage(${this.currentPage + 1})"
                    ${this.currentPage === totalPages ? 'disabled' : ''}>
                <i class="fas fa-chevron-right"></i>
            </button>
        `;

        pagination.innerHTML = paginationHTML;
    }

    goToPage(page) {
        const totalPages = Math.ceil(this.filteredProducts.length / this.itemsPerPage);
        if (page >= 1 && page <= totalPages) {
            this.currentPage = page;
            this.renderProducts();
            this.renderPagination();
        }
    }

    openAddModal() {
        console.log('Opening add modal');
        this.resetForm();
        const modalTitle = document.getElementById('modalTitle');
        const modal = document.getElementById('productModal');
        
        if (modalTitle) {
            modalTitle.textContent = 'Add New Product';
            console.log('Modal title set');
        } else {
            console.error('Modal title element not found');
        }
        
        if (modal) {
            modal.classList.add('active');
            console.log('Modal shown');
        } else {
            console.error('Product modal element not found');
        }
    }

    async editProduct(productId) {
        const product = this.products.find(p => p._id === productId);
        if (!product) {
            this.showError('Product not found');
            return;
        }

        this.populateForm(product);
        document.getElementById('modalTitle').textContent = 'Edit Product';
        document.getElementById('productModal').classList.add('active');
    }

    populateForm(product) {
        console.log('Populating form with product:', product);
        
        document.getElementById('productId').value = product._id;
        document.getElementById('productName').value = product.name;
        document.getElementById('productCategory').value = product.category;
        document.getElementById('productMRP').value = product.mrp || '';
        document.getElementById('productPrice').value = product.price;
        document.getElementById('productStock').value = product.stock;
        document.getElementById('productBrand').value = product.brand;
        document.getElementById('productDescription').value = product.description;
        document.getElementById('productStatus').value = product.status || 'active';
        
        this.updateDiscountField();
        
        // Display existing images
        this.displayExistingImages(product.images || []);
    }

    displayExistingImages(images) {
        const previewGrid = document.querySelector('.image-preview-grid');
        if (!previewGrid) return;
        
        // Clear existing previews
        previewGrid.innerHTML = '';
        
        if (images && images.length > 0) {
            images.forEach((image, index) => {
                const imageUrl = image.startsWith('http') ? image : `http://localhost:5000/uploads/${image}`;
                
                const preview = document.createElement('div');
                preview.className = 'image-preview existing-image';
                preview.innerHTML = `
                    <img src="${imageUrl}" alt="Product Image ${index + 1}" onerror="this.src='/img/placeholder.png'">
                    <div class="image-info">
                        <span>Existing Image ${index + 1}</span>
                    </div>
                    <button class="remove-image" type="button" onclick="this.parentElement.remove()">
                        <i class="fas fa-times"></i>
                    </button>
                `;
                previewGrid.appendChild(preview);
            });
        }
    }

    resetForm() {
        console.log('Resetting form');
        const form = document.getElementById('productForm');
        if (form) {
            form.reset();
        }
        
        // Clear hidden product ID
        document.getElementById('productId').value = '';
        
        // Clear image previews
        const previewGrid = document.querySelector('.image-preview-grid');
        if (previewGrid) {
            previewGrid.innerHTML = '';
        }
        
        // Clear file input
        const imageInput = document.getElementById('imageUpload');
        if (imageInput) {
            imageInput.value = '';
        }
        
        // Reset discount field
        const discountField = document.getElementById('productDiscount');
        if (discountField) {
            discountField.value = '0%';
        }
        
        // Reset form validation classes
        const inputs = form ? form.querySelectorAll('.form-input') : [];
        inputs.forEach(input => {
            input.classList.remove('error', 'success');
        });
    }

    closeModal() {
        const modal = document.getElementById('productModal');
        modal.classList.remove('active');
    }

    async saveProduct() {
        try {
            console.log('Save product method called');
            
            // Validate required fields
            const name = document.getElementById('productName').value.trim();
            const category = document.getElementById('productCategory').value;
            const mrp = document.getElementById('productMRP').value;
            const price = document.getElementById('productPrice').value;
            const stock = document.getElementById('productStock').value;
            const brand = document.getElementById('productBrand').value.trim();
            const description = document.getElementById('productDescription').value.trim();
            
            console.log('Form values:', { name, category, mrp, price, stock, brand, description });
            
            if (!name || !category || !mrp || !price || !stock || !brand || !description) {
                this.showError('Please fill in all required fields.');
                return;
            }
            
            if (parseFloat(price) > parseFloat(mrp)) {
                this.showError('Selling price cannot be higher than MRP.');
                return;
            }
            
            this.showLoading(true);
            
            const formData = new FormData();
            const productId = document.getElementById('productId').value;
            
            // Add form data
            formData.append('name', name);
            formData.append('category', category);
            formData.append('mrp', mrp);
            formData.append('price', price);
            formData.append('stock', stock);
            formData.append('brand', brand);
            formData.append('description', description);
            formData.append('status', document.getElementById('productStatus').value);

            // Calculate and add discount
            const discount = mrp > 0 && price > 0 && price < mrp ? 
                Math.round(((mrp - price) / mrp) * 100) : 0;
            formData.append('discount', discount);

            // Add images
            const imageFiles = document.getElementById('imageUpload').files;
            console.log('Image files selected:', imageFiles.length);
            
            // For new products, require at least 2 images
            if (!productId && imageFiles.length < 2) {
                this.showError('At least 2 images are required for new products.');
                this.showLoading(false);
                return;
            }
            
            // Add new images if any
            for (let i = 0; i < imageFiles.length; i++) {
                formData.append('images', imageFiles[i]);
                console.log('Added image:', imageFiles[i].name);
            }

            const url = productId 
                ? `http://localhost:5000/api/admin/products/${productId}`
                : 'http://localhost:5000/api/admin/products';
            
            const method = productId ? 'PUT' : 'POST';

            console.log(`Making ${method} request to ${url}`);
            
            const response = await fetch(url, {
                method: method,
                body: formData
            });

            console.log('Response status:', response.status);

            if (!response.ok) {
                const errorData = await response.json();
                console.error('Server error response:', errorData);
                throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
            }

            const result = await response.json();
            console.log('Save product result:', result);

            this.showSuccess(productId ? 'Product updated successfully!' : 'Product added successfully!');
            this.closeModal();
            
            // Reload products and update UI
            await this.loadProducts();
            this.updateStats();
            this.renderProducts();
            this.renderPagination();
            
        } catch (error) {
            console.error('Error saving product:', error);
            this.showError(error.message || 'Failed to save product. Please check your connection and try again.');
        } finally {
            this.showLoading(false);
        }
    }

    async deleteProduct(productId) {
        if (!confirm('Are you sure you want to delete this product? This action cannot be undone.')) {
            return;
        }

        try {
            this.showLoading(true);
            
            const response = await fetch(`http://localhost:5000/api/admin/products/${productId}`, {
                method: 'DELETE'
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            this.showSuccess('Product deleted successfully!');
            await this.loadProducts();
            this.updateStats();
            this.renderProducts();
            this.renderPagination();
            
        } catch (error) {
            console.error('Error deleting product:', error);
            this.showError('Failed to delete product. Please try again.');
        } finally {
            this.showLoading(false);
        }
    }

    showLoading(show) {
        const loader = document.querySelector('.loader');
        if (loader) {
            loader.style.display = show ? 'flex' : 'none';
        }
    }

    showSuccess(message) {
        this.showToast(message, 'success');
    }

    showError(message) {
        this.showToast(message, 'error');
    }

    showToast(message, type) {
        // Create toast notification
        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        toast.innerHTML = `
            <i class="fas ${type === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle'}"></i>
            <span>${message}</span>
        `;

        // Add toast styles if they don't exist
        if (!document.querySelector('#toast-styles')) {
            const style = document.createElement('style');
            style.id = 'toast-styles';
            style.textContent = `
                .toast {
                    position: fixed;
                    top: 2rem;
                    right: 2rem;
                    background: var(--bg-card);
                    color: var(--text-primary);
                    padding: 1rem 1.5rem;
                    border-radius: var(--border-radius-md);
                    box-shadow: var(--shadow-lg);
                    border: 1px solid var(--border-primary);
                    display: flex;
                    align-items: center;
                    gap: 0.75rem;
                    z-index: 10000;
                    transform: translateX(100%);
                    transition: all var(--transition-base);
                }
                .toast.show {
                    transform: translateX(0);
                }
                .toast.toast-success {
                    border-color: var(--success-500);
                }
                .toast.toast-success i {
                    color: var(--success-500);
                }
                .toast.toast-error {
                    border-color: var(--danger-500);
                }
                .toast.toast-error i {
                    color: var(--danger-500);
                }
            `;
            document.head.appendChild(style);
        }

        document.body.appendChild(toast);

        // Show toast
        setTimeout(() => toast.classList.add('show'), 100);

        // Hide and remove toast
        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => {
                if (document.body.contains(toast)) {
                    document.body.removeChild(toast);
                }
            }, 300);
        }, 3000);
    }
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    console.log('DOM Content Loaded - Initializing admin products page');
    
    // Initialize theme manager
    try {
        window.themeManager = new ThemeManager();
        console.log('Theme manager initialized');
    } catch (error) {
        console.error('Error initializing theme manager:', error);
    }
    
    // Initialize product manager
    try {
        window.productManager = new ProductManager();
        console.log('Product manager initialized');
        
        // Set up basic modal functionality as backup
        const addBtn = document.getElementById('addProductBtn');
        const modal = document.getElementById('productModal');
        
        if (addBtn) {
            addBtn.addEventListener('click', function(e) {
                e.preventDefault();
                console.log('Add product button clicked');
                if (window.productManager && typeof window.productManager.openAddModal === 'function') {
                    window.productManager.openAddModal();
                } else {
                    // Fallback modal opening
                    if (modal) {
                        modal.classList.add('active');
                    }
                }
            });
        }
        
        // Set up logout functionality
        const logoutBtn = document.getElementById('logoutBtn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', function(e) {
                e.preventDefault();
                // Clear all localStorage data
                localStorage.removeItem('authToken');
                localStorage.removeItem('userType');
                localStorage.removeItem('userData');
                localStorage.removeItem('fullName');
                localStorage.removeItem('email');
                localStorage.removeItem('mobile');
                
                // Show logout message
                alert('You have been logged out successfully!');
                
                // Redirect to login page
                window.location.href = '../html/login.html';
            });
        }
        
    } catch (error) {
        console.error('Error initializing product manager:', error);
    }
});

// Export for global access
window.ThemeManager = ThemeManager;
window.ProductManager = ProductManager;