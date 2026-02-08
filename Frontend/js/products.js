// Socket.io client for real-time updates
let socket;

// Initialize socket connection
function initSocket() {
    try {
        socket = io('http://localhost:5000');
        setupSocketListeners();
    } catch (error) {
        console.error('Failed to initialize socket connection:', error);
    }
}

let products = [];
let currentPage = 1;
let totalPages = 1;
let isLoading = false;
let currentFilters = {
    category: '',
    search: '',
    maxPrice: 1000000,
    minRating: 0,
    minDiscount: 0,
    sortBy: 'default'
};

// Initialize products page
document.addEventListener('DOMContentLoaded', () => {
        // --- Mobile Menu Toggle (match home page) ---
        const menuButton = document.getElementById("menuToggle");
        const navbar = document.querySelector(".navbar");
        if (menuButton && navbar) {
                menuButton.addEventListener("click", () => {
                        navbar.classList.toggle("active");
                        menuButton.classList.toggle("active");
                });
        }
        // Close menu when a nav link is clicked (mobile)
        document.querySelectorAll('.nav-link').forEach(function(link) {
            link.addEventListener('click', function() {
                if(window.innerWidth <= 768) {
                    navbar.classList.remove('active');
                    menuButton.classList.remove('active');
                }
            });
        });
        
    // Handle URL search parameters
    handleURLSearchParams();
    
    // FIXED: Removed the login check. Products are now publically visible.
    initSocket();
    fetchProducts();
    setupEventListeners();
    updateCartCount();
    
    // Ensure load more button is visible by default
    const loadMoreContainer = document.querySelector('.load-more-container');
    if (loadMoreContainer) {
        loadMoreContainer.style.display = 'block';
    }
});

// Handle URL search parameters
function handleURLSearchParams() {
    const urlParams = new URLSearchParams(window.location.search);
    const searchQuery = urlParams.get('search');
    const categoryParam = urlParams.get('category');
    
    if (searchQuery) {
        // Set the search bar value
        const searchBar = document.querySelector('.search-bar');
        if (searchBar) {
            searchBar.value = decodeURIComponent(searchQuery);
        }
        
        // Update the current filters
        currentFilters.search = decodeURIComponent(searchQuery);
    }
    
    if (categoryParam) {
        // Set the category filter
        const categoryFilter = document.querySelector(`input[value="${categoryParam}"]`);
        if (categoryFilter) {
            categoryFilter.checked = true;
        }
        
        // Update the current filters
        currentFilters.category = categoryParam;
        
        console.log(`Category filter applied: ${categoryParam}`);
    }
    
    // Apply filters after a short delay to ensure DOM is ready
    setTimeout(() => {
        if (searchQuery || categoryParam) {
            filterProducts();
        }
    }, 100);
}

// Set up event listeners
function setupEventListeners() {
    // Price range filter
    const priceRange = document.getElementById('priceRange');
    if (priceRange) {
        priceRange.addEventListener('input', (e) => {
            const price = parseInt(e.target.value);
            document.getElementById('priceValue').textContent = price.toLocaleString('en-IN');
        });
        priceRange.addEventListener('change', filterProducts);
    }

    // Category filter checkboxes
    document.querySelectorAll('.category-filter').forEach(checkbox => {
        checkbox.addEventListener('change', filterProducts);
    });

    // Discount filter checkboxes
    document.querySelectorAll('.discount-filter').forEach(checkbox => {
        checkbox.addEventListener('change', filterProducts);
    });

    // Clear filters button
    const clearFiltersBtn = document.getElementById('clearFilters');
    if (clearFiltersBtn) {
        clearFiltersBtn.addEventListener('click', () => {
            document.querySelectorAll('.category-filter, .discount-filter').forEach(cb => cb.checked = false);
            priceRange.value = priceRange.max;
            const maxPrice = parseInt(priceRange.max);
            document.getElementById('priceValue').textContent = maxPrice.toLocaleString('en-IN');
            fetchProducts();
        });
    }

    // Sort functionality
    const sortSelect = document.getElementById('sortSelect');
    if (sortSelect) {
        sortSelect.addEventListener('change', (e) => {
            const newSortBy = e.target.value;
            currentFilters.sortBy = newSortBy;
            
            // Apply sorting immediately to current products
            products = sortProducts(products, newSortBy);
            renderProducts(products);
            
            console.log('🔄 Sorted products by:', newSortBy);
            
            // Debug: Log first few products to verify sorting
            if (products.length > 0) {
                const debugInfo = products.slice(0, 3).map(p => ({
                    name: p.name,
                    price: p.price,
                    discount: p.discount,
                    actualPrice: p.discount > 0 ? p.price * (1 - p.discount / 100) : p.price,
                    rating: p.rating,
                    createdAt: p.createdAt,
                    featured: p.featured
                }));
                console.log('First 3 products after sorting:', debugInfo);
                
                // Check for any products with missing data
                const missingData = products.filter(p => !p.name || p.price === undefined || p.price === null);
                if (missingData.length > 0) {
                    console.warn('⚠️ Found', missingData.length, 'products with missing data:', missingData);
                }
            }
        });
    }

    // Load more button
    const loadMoreBtn = document.getElementById('loadMoreBtn');
    if (loadMoreBtn) {
        loadMoreBtn.addEventListener('click', loadMoreProducts);
    }
}

// Function to render a single product card
// (Unused function declaration removed)

// Set up Socket.io listeners for real-time updates
function setupSocketListeners() {
    if (!socket) return;
    
    // Listen for new products added by admin
    socket.on('productAdded', (product) => {
        console.log('New product added:', product);
        // Only add if product is active
        if (product.status === 'active') {
            products.unshift(product);
            renderProducts(products);
            showNotification('New product added successfully!');
        }
    });
    
    // Listen for product updates
    socket.on('productUpdated', (product) => {
        console.log('Product updated:', product);
        // Update the product in our array
        const index = products.findIndex(p => p._id === product._id);
        if (index !== -1) {
            // If product status changed to inactive, remove it
            if (product.status === 'inactive') {
                products.splice(index, 1);
            } else {
                products[index] = product;
            }
            renderProducts(products);
            showNotification(`Product updated: ${product.name}`);
        } else if (product.status === 'active') {
            // If it's a new active product that wasn't in our list
            products.unshift(product);
            renderProducts(products);
        }
    });
    
    // Listen for product deletions - PERMANENT DELETION
    socket.on('productDeleted', (productId) => {
        console.log('Product deleted:', productId);
        // Remove the product from our array
        const index = products.findIndex(p => p._id === productId);
        if (index !== -1) {
            products.splice(index, 1);
            renderProducts(products);
            showNotification('Product permanently removed from catalog');
        }
    });
}

// Show notification to user
function showNotification(message) {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = 'notification';
    notification.innerHTML = `
        <div class="notification-content">
            <i class="fas fa-info-circle"></i>
            <span>${message}</span>
        </div>
    `;
    
    // Add styles if not already added
    if (!document.querySelector('#notification-styles')) {
        const styles = document.createElement('style');
        styles.id = 'notification-styles';
        styles.textContent = `
            .notification {
                position: fixed;
                top: 20px;
                right: 20px;
                background: #4CAF50;
                color: white;
                padding: 15px 20px;
                border-radius: 5px;
                box-shadow: 0 4px 12px rgba(0,0,0,0.15);
                z-index: 1000;
                animation: slideIn 0.3s ease;
            }
            .notification-content {
                display: flex;
                align-items: center;
                gap: 10px;
            }
            @keyframes slideIn {
                from { transform: translateX(100%); opacity: 0; }
                to { transform: translateX(0); opacity: 1; }
            }
        `;
        document.head.appendChild(styles);
    }
    
    // Add to page
    document.body.appendChild(notification);
    
    // Remove after 3 seconds
    setTimeout(() => {
        notification.remove();
    }, 3000);
}

// Fetch products from API
async function fetchProducts() {
    if (isLoading) return;
    isLoading = true;
    showLoading();
    
    // Reset filters when fetching all products
    currentFilters = {
        category: '',
        search: '',
        maxPrice: 1000000,
        minRating: 0,
        minDiscount: 0,
        sortBy: 'default'
    };
    
    const token = localStorage.getItem('techbuildToken');
    const headers = token ? { 'Authorization': `Bearer ${token}` } : {};
    
    try {
        currentPage = 1; // Reset to first page
        const response = await fetch(`http://localhost:5000/api/products?page=${currentPage}&limit=20`, { headers });
        const data = await response.json();
        
        if (response.ok) {
            products = data.products || [];
            
            // Apply default sorting if needed
            const currentSort = document.getElementById('sortSelect')?.value || 'default';
            if (currentSort !== 'default') {
                currentFilters.sortBy = currentSort;
                products = sortProducts(products, currentSort);
            }
            
            totalPages = data.pagination?.totalPages || 1;
            renderProducts(products);
            updateLoadMoreButton(data.pagination);
        } else {
            console.error('Failed to fetch products');
            loadSampleProducts();
        }
    } catch (error) {
        console.error('Error fetching products:', error);
        loadSampleProducts();
    } finally {
        isLoading = false;
        hideLoading();
    }
}

// Validate and clean product data for sorting
function validateProductData(products) {
    return products.map(product => ({
        ...product,
        name: product.name || 'Unnamed Product',
        price: typeof product.price === 'number' ? product.price : 0,
        discount: typeof product.discount === 'number' ? product.discount : 0,
        rating: typeof product.rating === 'number' ? product.rating : 0,
        numReviews: typeof product.numReviews === 'number' ? product.numReviews : 0,
        featured: Boolean(product.featured),
        createdAt: product.createdAt || new Date().toISOString()
    }));
}

// Sort products based on selected option
function sortProducts(products, sortBy) {
    if (!products || products.length === 0) {
        console.log('⚠️ No products to sort');
        return [];
    }
    
    // Validate and clean product data
    const cleanProducts = validateProductData(products);
    const sortedProducts = [...cleanProducts]; // Create a copy to avoid mutating original array
    
    console.log('🔄 Sorting', products.length, 'products by:', sortBy);
    
    try {
        switch (sortBy) {
            case 'priceLowHigh':
                return sortedProducts.sort((a, b) => {
                    // Calculate actual price after discount
                    const priceA = a.discount && a.discount > 0 ? a.price * (1 - a.discount / 100) : a.price;
                    const priceB = b.discount && b.discount > 0 ? b.price * (1 - b.discount / 100) : b.price;
                    return (priceA || 0) - (priceB || 0);
                });
            case 'priceHighLow':
                return sortedProducts.sort((a, b) => {
                    // Calculate actual price after discount
                    const priceA = a.discount && a.discount > 0 ? a.price * (1 - a.discount / 100) : a.price;
                    const priceB = b.discount && b.discount > 0 ? b.price * (1 - b.discount / 100) : b.price;
                    return (priceB || 0) - (priceA || 0);
                });
            case 'nameAZ':
                return sortedProducts.sort((a, b) => {
                    const nameA = (a.name || '').toLowerCase();
                    const nameB = (b.name || '').toLowerCase();
                    return nameA.localeCompare(nameB);
                });
            case 'nameZA':
                return sortedProducts.sort((a, b) => {
                    const nameA = (a.name || '').toLowerCase();
                    const nameB = (b.name || '').toLowerCase();
                    return nameB.localeCompare(nameA);
                });
            case 'rating':
                return sortedProducts.sort((a, b) => {
                    const ratingA = a.rating || 0;
                    const ratingB = b.rating || 0;
                    // If ratings are equal, sort by number of reviews, then by name
                    if (ratingA === ratingB) {
                        const reviewsA = a.numReviews || 0;
                        const reviewsB = b.numReviews || 0;
                        if (reviewsA === reviewsB) {
                            return (a.name || '').localeCompare(b.name || '');
                        }
                        return reviewsB - reviewsA;
                    }
                    return ratingB - ratingA;
                });
            case 'newest':
                return sortedProducts.sort((a, b) => {
                    const dateA = a.createdAt ? new Date(a.createdAt) : new Date(0);
                    const dateB = b.createdAt ? new Date(b.createdAt) : new Date(0);
                    return dateB - dateA;
                });
            case 'default':
            default:
                // For featured/default, prioritize featured products, then by creation date
                return sortedProducts.sort((a, b) => {
                    // Featured products first
                    if (a.featured && !b.featured) return -1;
                    if (!a.featured && b.featured) return 1;
                    
                    // Then by creation date (newest first)
                    const dateA = a.createdAt ? new Date(a.createdAt) : new Date(0);
                    const dateB = b.createdAt ? new Date(b.createdAt) : new Date(0);
                    return dateB - dateA;
                });
        }
    } catch (error) {
        console.error('❌ Error sorting products:', error);
        return cleanProducts; // Return cleaned array if sorting fails
    }
}

// Filter products based on current filters
// Filter products based on current filters
async function filterProducts() {
    const priceFilter = parseInt(document.getElementById('priceRange')?.value || '1000000');
    const sortBy = document.getElementById('sortSelect')?.value || 'default';
    const searchQuery = document.querySelector('.search-bar')?.value || '';
    
    // Get selected categories
    const selectedCategories = [];
    document.querySelectorAll('.category-filter:checked').forEach(checkbox => {
        selectedCategories.push(checkbox.value);
    });
    
    // Get selected ratings
    const selectedRatings = [];
    document.querySelectorAll('.rating-filter:checked').forEach(checkbox => {
        selectedRatings.push(parseInt(checkbox.value));
    });
    
    // Get selected discounts
    const selectedDiscounts = [];
    document.querySelectorAll('.discount-filter:checked').forEach(checkbox => {
        selectedDiscounts.push(parseInt(checkbox.value));
    });

    // Store current filters globally
    currentFilters = {
        category: selectedCategories.length > 0 ? selectedCategories[0] : '',
        search: searchQuery,
        maxPrice: priceFilter,
        minRating: selectedRatings.length > 0 ? Math.min(...selectedRatings) : 0,
        minDiscount: selectedDiscounts.length > 0 ? Math.max(...selectedDiscounts) : 0,
        sortBy: sortBy
    };

    console.log('🔍 Filtering products with:', currentFilters);

    isLoading = true;
    showLoading();
    
    try {
        // Build query string for new API
        const params = new URLSearchParams();
        params.append('page', '1');
        params.append('limit', '20');
        params.append('maxPrice', currentFilters.maxPrice);
        
        if (currentFilters.search) {
            params.append('search', currentFilters.search);
        }
        if (currentFilters.category) {
            params.append('category', currentFilters.category);
        }
        
        const response = await fetch(`http://localhost:5000/api/products?${params.toString()}`);
        
        if (response.ok) {
            const data = await response.json();
            let filteredProducts = data.products || [];
            
            // Apply additional client-side filters
            if (currentFilters.minDiscount > 0) {
                filteredProducts = filteredProducts.filter(product => {
                    return (product.discount || 0) >= currentFilters.minDiscount;
                });
            }
            
            if (currentFilters.minRating > 0) {
                filteredProducts = filteredProducts.filter(product => {
                    return (product.rating || 0) >= currentFilters.minRating;
                });
            }
            
            // Apply sorting to filtered products
            filteredProducts = sortProducts(filteredProducts, currentFilters.sortBy);
            
            products = filteredProducts;
            currentPage = 1;
            totalPages = data.pagination?.totalPages || 1;
            renderProducts(products);
            updateLoadMoreButton(data.pagination);
        } else {
            console.error('Failed to filter products');
        }
    } catch (error) {
        console.error('Error filtering products:', error);
    } finally {
        isLoading = false;
        hideLoading();
    }
}

// Render products in the grid
function renderProducts(productsToRender) {
    const productGrid = document.getElementById('productGrid');
    
    if (!productGrid) return;
    
    if (productsToRender.length === 0) {
        productGrid.innerHTML = `
            <div class="no-products">
                <i class="fas fa-search"></i>
                <h3>No products found</h3>
                <p>Try adjusting TechBuildur search or filters</p>
            </div>
        `;
        return;
    }
    
    productGrid.innerHTML = '';
    
    productsToRender.forEach(product => {
        const productCard = document.createElement('div');
        productCard.className = 'product-card';
        productCard.style.cursor = 'pointer';
        productCard.addEventListener('click', (e) => {
            if (e.target.closest('.btn-cart') || e.target.closest('.btn-buy')) return;
            window.location.href = `../html/product-details.html?id=${product._id}`;
        });
        // Always use the first image in the images array for thumbnail
        let imageSrc;
        if (product.images && Array.isArray(product.images) && product.images.length > 0) {
            const firstImg = product.images[0];
            if (firstImg && firstImg.trim() !== '') {
                if (firstImg.startsWith('http')) {
                    imageSrc = firstImg;
                } else if (firstImg.startsWith('/')) {
                    imageSrc = `http://localhost:5000${firstImg}`;
                } else {
                    imageSrc = `http://localhost:5000/uploads/${firstImg}`;
                }
            } else {
                imageSrc = 'https://via.placeholder.com/300x200?text=No+Image';
            }
        } else if (!product.image) {
            imageSrc = 'https://via.placeholder.com/300x200?text=No+Image';
        } else if (product.image.startsWith('http')) {
            imageSrc = product.image;
        } else if (product.image.startsWith('/')) {
            imageSrc = `http://localhost:5000${product.image}`;
        } else {
            imageSrc = `http://localhost:5000/uploads/${product.image}`;
        }
        
        // Unify pricing logic with product detail page
        let price = product.price || 0;
        let mrp = product.mrp || 0;
        let discount = 0;
        if (mrp > 0 && price > 0 && price < mrp) {
            discount = Math.round(((mrp - price) / mrp) * 100);
        } else if (product.discount) {
            discount = product.discount;
        }
        productCard.innerHTML = `
            <div class="product-image">
                <img src="${imageSrc}" alt="${product.name}" onerror="this.src='https://via.placeholder.com/300x200?text=Image+Not+Found'">
                ${product.stock < 5 ? '<span class="low-stock">Low Stock</span>' : ''}
                <!-- Discount badge removed from image area -->
            </div>
            <div class="product-info">
                <h3 class="product-name">${product.name}</h3>
                <p class="product-brand">${product.brand}</p>
                <div class="product-price">
                    ${discount > 0 ? `
                        <span class="discounted-price">₹${price.toLocaleString()}</span>
                        <span class="mrp">M.R.P: <s>₹${mrp.toLocaleString()}</s></span> <span class='discount-percent' style='color:${discount >= 50 ? '#d32f2f' : discount >= 20 ? '#fbc02d' : '#388e3c'};font-weight:bold;'>(${discount}% off)</span>
                    ` : `
                        <span>₹${price.toLocaleString()}</span>
                    `}
                </div>
                <div class="product-actions">
                    <button class="btn-cart" onclick="addToCart('${product._id}');event.stopPropagation();">
                        <i class="fas fa-shopping-cart"></i> Add to Cart
                    </button>
                    <button class="btn-buy" onclick="buyNow('${product._id}');event.stopPropagation();">
                        <i class="fas fa-bolt"></i> Buy Now
                    </button>
                </div>
                <div class="product-quick-actions">
                    <button class="btn-icon quick-view" onclick="showQuickView('${product._id}');event.stopPropagation();" title="Quick View">
                        <i class="fas fa-eye"></i>
                    </button>
                    <button class="btn-icon wishlist" onclick="addToWishlist('${product._id}');event.stopPropagation();" title="Add to Wishlist">
                        <i class="far fa-heart"></i>
                    </button>
                </div>
            </div>
        `;
        productGrid.appendChild(productCard);
    });
}

// Helper function to generate star rating HTML
function generateStarRating(rating) {
    const fullStars = Math.floor(rating);
    const halfStar = rating % 1 >= 0.5;
    const emptyStars = 5 - fullStars - (halfStar ? 1 : 0);
    
    let starsHTML = '';
    
    for (let i = 0; i < fullStars; i++) {
        starsHTML += '<i class="fas fa-star"></i>';
    }
    
    if (halfStar) {
        starsHTML += '<i class="fas fa-star-half-alt"></i>';
    }
    
    for (let i = 0; i < emptyStars; i++) {
        starsHTML += '<i class="far fa-star"></i>';
    }
    
    return starsHTML;
}

// Helper function to calculate discounted price
function calculateDiscountedPrice(price, discount) {
    return Math.round(price * (1 - discount / 100));
}

// Update pagination controls
function updatePagination(paginationData) {
    let pagination = document.getElementById('pagination');
    
    // Create pagination container if it doesn't exist
    if (!pagination) {
        pagination = document.createElement('div');
        pagination.id = 'pagination';
        pagination.className = 'pagination-container';
        
        // Insert after load more container or before footer
        const loadMoreContainer = document.querySelector('.load-more-container');
        const main = document.querySelector('main');
        if (loadMoreContainer) {
            loadMoreContainer.style.display = 'none'; // Hide load more button
            main.insertBefore(pagination, loadMoreContainer);
        } else {
            main.appendChild(pagination);
        }
    }
    
    if (!paginationData || paginationData.totalPages <= 1) {
        pagination.style.display = 'none';
        return;
    }
    
    const { currentPage, totalPages, hasNextPage, hasPrevPage } = paginationData;
    
    let paginationHTML = '<div class="pagination-controls">';
    
    // Previous button
    if (hasPrevPage) {
        paginationHTML += `<button class="pagination-btn prev-btn" onclick="changePage(${currentPage - 1})">
            <i class="fas fa-chevron-left"></i> Previous
        </button>`;
    }
    
    // Page numbers
    paginationHTML += '<div class="page-numbers">';
    
    // First page
    if (currentPage > 3) {
        paginationHTML += `<button class="page-btn" onclick="changePage(1)">1</button>`;
        if (currentPage > 4) {
            paginationHTML += '<span class="pagination-ellipsis">...</span>';
        }
    }
    
    // Pages around current page
    for (let i = Math.max(1, currentPage - 2); i <= Math.min(totalPages, currentPage + 2); i++) {
        paginationHTML += `<button class="page-btn ${i === currentPage ? 'active' : ''}" onclick="changePage(${i})">${i}</button>`;
    }
    
    // Last page
    if (currentPage < totalPages - 2) {
        if (currentPage < totalPages - 3) {
            paginationHTML += '<span class="pagination-ellipsis">...</span>';
        }
        paginationHTML += `<button class="page-btn" onclick="changePage(${totalPages})">${totalPages}</button>`;
    }
    
    paginationHTML += '</div>';
    
    // Next button
    if (hasNextPage) {
        paginationHTML += `<button class="pagination-btn next-btn" onclick="changePage(${currentPage + 1})">
            Next <i class="fas fa-chevron-right"></i>
        </button>`;
    }
    
    paginationHTML += '</div>';
    
    // Page info
    paginationHTML += `<div class="pagination-info">
        Showing page ${currentPage} of ${totalPages} 
        (${paginationData.totalProducts || 0} total products)
    </div>`;
    
    pagination.innerHTML = paginationHTML;
    pagination.style.display = 'block';
}

// Change page
function changePage(page) {
    currentPage = page;
    fetchProducts();
    window.scrollTo(0, 0);
}

// Show loading indicator
function showLoading() {
    let loader = document.getElementById('loadingIndicator');
    
    if (!loader) {
        loader = document.createElement('div');
        loader.id = 'loadingIndicator';
        loader.innerHTML = '<div class="loader"></div>';
        document.getElementById('productGrid').after(loader);
    }
    
    loader.style.display = 'block';
}

// Hide loading indicator
function hideLoading() {
    const loader = document.getElementById('loadingIndicator');
    if (loader) {
        loader.style.display = 'none';
    }
}


// Add to cart function
function addToCart(productId) {
    // Require login before adding to cart
    let user = JSON.parse(localStorage.getItem('techbuildUser'));
    let token = localStorage.getItem('techbuildToken');
    if (!user || !token) {
        // fallback for legacy/local login
        const alt = JSON.parse(localStorage.getItem('userInfo'));
        if (!alt || !alt.token) {
            alert('Please login to add products to TechBuildur cart.');
            window.location.href = '../html/login.html';
            return;
        }
    }
    const product = products.find(p => p._id === productId);
    if (product) {
        // ...existing code...
        let cart = JSON.parse(localStorage.getItem('cart')) || [];
        const existingItem = cart.find(item => item.id === productId);
        if (existingItem) {
            existingItem.quantity += 1;
        } else {
            let imageSrc;
            if (product.images && Array.isArray(product.images) && product.images.length > 0) {
                const firstImg = product.images[0];
                if (firstImg && firstImg.trim() !== '') {
                    // Always store as /uploads/filename
                    let imgName = firstImg;
                    if (imgName.startsWith('/uploads/')) {
                        imageSrc = imgName;
                    } else if (imgName.startsWith('/')) {
                        imageSrc = `/uploads/${imgName.substring(1)}`;
                    } else {
                        imageSrc = `/uploads/${imgName}`;
                    }
                } else {
                    imageSrc = '/uploads/default-product.png';
                }
            } else {
                imageSrc = '/uploads/default-product.png';
            }
            cart.push({
                id: productId,
                name: product.name,
                price: product.discount > 0 ? calculateDiscountedPrice(product.price, product.discount) : product.price,
                image: imageSrc,
                quantity: 1
            });
        }
        localStorage.setItem('cart', JSON.stringify(cart));
        showNotification('Product added to cart successfully!');
        updateCartCount();
    }
}

// Buy now function
function buyNow(productId) {
    // Require login before buying
    let user = JSON.parse(localStorage.getItem('techbuildUser'));
    let token = localStorage.getItem('techbuildToken');
    if (!user || !token) {
        // fallback for legacy/local login
        const alt = JSON.parse(localStorage.getItem('userInfo'));
        if (!alt || !alt.token) {
            alert('Please login to purchase products.');
            // After login, redirect back to checkout
            localStorage.setItem('pendingBuyNow', productId);
            window.location.href = '../html/login.html';
            return;
        }
    }
    addToCart(productId);
    window.location.href = '../html/checkout.html';
    // If user just logged in and had a pending Buy Now, go to checkout
    const pendingBuyNow = localStorage.getItem('pendingBuyNow');
    if (pendingBuyNow) {
        localStorage.removeItem('pendingBuyNow');
        addToCart(pendingBuyNow);
        window.location.href = '../html/checkout.html';
        return;
    }
}

// Update cart count in header
function updateCartCount() {
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    
    const cartCount = document.getElementById('cartCount');
    if (cartCount) {
        cartCount.textContent = totalItems;
    }
}

// Load more products function
async function loadMoreProducts() {
    console.log('loadMoreProducts called - currentPage:', currentPage, 'totalPages:', totalPages, 'isLoading:', isLoading);
    
    // Allow loading if we're not currently loading and there might be more pages
    if (isLoading) {
        console.log('Already loading, skipping...');
        return;
    }
    
    // Don't check totalPages initially, let the API tell us if there are more products
    isLoading = true;
    showLoading();
    
    const token = localStorage.getItem('techbuildToken');
    const headers = token ? { 'Authorization': `Bearer ${token}` } : {};
    
    try {
        const nextPage = currentPage + 1;
        console.log('Fetching page:', nextPage, 'with filters:', currentFilters);
        
        // Build query string with current filters
        const params = new URLSearchParams();
        params.append('page', nextPage.toString());
        params.append('limit', '20');
        params.append('maxPrice', currentFilters.maxPrice.toString());
        
        if (currentFilters.search) {
            params.append('search', currentFilters.search);
        }
        if (currentFilters.category) {
            params.append('category', currentFilters.category);
        }
        
        const response = await fetch(`http://localhost:5000/api/products?${params.toString()}`, { headers });
        const data = await response.json();
        
        console.log('API Response:', response.ok, data);
        
        if (response.ok) {
            let newProducts = data.products || [];
            
            // Apply additional client-side filters
            if (currentFilters.minDiscount > 0) {
                newProducts = newProducts.filter(product => {
                    return (product.discount || 0) >= currentFilters.minDiscount;
                });
            }
            
            if (currentFilters.minRating > 0) {
                newProducts = newProducts.filter(product => {
                    return (product.rating || 0) >= currentFilters.minRating;
                });
            }
            
            console.log('New products loaded after filtering:', newProducts.length);
            
            if (newProducts.length > 0) {
                currentPage = nextPage; // Only increment if we got products
                products = [...products, ...newProducts]; // Append new products
                
                // Apply sorting to the complete product list
                products = sortProducts(products, currentFilters.sortBy);
                
                totalPages = data.pagination?.totalPages || 1;
                renderProducts(products); // Re-render all products
                updateLoadMoreButton(data.pagination);
                console.log('✅ Successfully loaded more products. Total products now:', products.length);
            } else {
                console.log('No more products available');
                updateLoadMoreButton(data.pagination);
            }
        } else {
            console.error('Failed to load more products:', response.status, data);
        }
    } catch (error) {
        console.error('Error loading more products:', error);
    } finally {
        isLoading = false;
        hideLoading();
    }
}

// Update load more button visibility and text
function updateLoadMoreButton(paginationData) {
    const loadMoreBtn = document.getElementById('loadMoreBtn');
    const loadMoreContainer = document.querySelector('.load-more-container');
    
    if (!loadMoreBtn || !loadMoreContainer) return;
    
    if (paginationData && paginationData.hasNextPage) {
        const remainingProducts = paginationData.totalProducts - (paginationData.currentPage * paginationData.limit);
        loadMoreBtn.innerHTML = `<i class="fas fa-plus"></i> Load More (${remainingProducts} remaining)`;
        loadMoreContainer.style.display = 'block';
        loadMoreBtn.disabled = false;
    } else if (paginationData && paginationData.currentPage > 1) {
        // If we have loaded multiple pages but no more to load
        loadMoreBtn.innerHTML = `<i class="fas fa-check"></i> All Products Loaded`;
        loadMoreBtn.disabled = true;
        loadMoreContainer.style.display = 'block';
    } else {
        // Default state - show the button enabled
        loadMoreBtn.innerHTML = `<i class="fas fa-plus"></i> Load More Products`;
        loadMoreBtn.disabled = false;
        loadMoreContainer.style.display = 'block';
    }
}