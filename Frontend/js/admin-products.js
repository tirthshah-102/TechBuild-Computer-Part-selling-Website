// Render products in the admin table
function renderProducts(products) {
    const tbody = document.getElementById('productsTableBody');
    if (!Array.isArray(products) || products.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" style="text-align:center;">No products found.</td></tr>';
        return;
    }
    tbody.innerHTML = products.map(product => `
        <tr>
            <td><input type="checkbox" class="checkbox product-checkbox" data-id="${product._id}"></td>
            <td>${product.name || ''}</td>
            <td>${product.category || ''}</td>
            <td>₹${product.price || 0}</td>
            <td>${product.stock || 0}</td>
            <td>
                <span class="status-badge ${product.status === 'active' ? 'status-active' : 'status-inactive'}">
                    ${product.status === 'active' ? 'Active' : 'Inactive'}
                </span>
            </td>
            <td class="action-buttons">
                <button class="btn btn-primary btn-edit" data-id="${product._id}"><i class="fas fa-edit"></i> Edit</button>
                <button class="btn btn-danger btn-delete" data-id="${product._id}"><i class="fas fa-trash"></i> Delete</button>
            </td>
        </tr>
    `).join('');

    // Add event listeners for edit and delete buttons
    tbody.querySelectorAll('.btn-edit').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const id = btn.getAttribute('data-id');
            editProduct(id);
        });
    });
    tbody.querySelectorAll('.btn-delete').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const id = btn.getAttribute('data-id');
            deleteProduct(id);
        });
    });
}

// Edit product handler
async function editProduct(productId) {
    try {
        const response = await fetch(`http://localhost:5000/api/admin/products`);
        const products = await response.json();
        const product = products.find(p => p._id === productId);
        if (!product) return alert('Product not found');
    document.getElementById('productId').value = product._id;
    document.getElementById('productName').value = product.name;
    document.getElementById('productCategory').value = product.category;
    document.getElementById('productMRP').value = product.mrp || '';
    document.getElementById('productPrice').value = product.price;
    document.getElementById('productStock').value = product.stock;
    document.getElementById('productBrand').value = product.brand;
    document.getElementById('productDescription').value = product.description;
    document.getElementById('productStatus').value = product.status || 'active';
    document.getElementById('modalTitle').textContent = 'Edit Product';
    // Auto-calculate discount
    updateDiscountField();
// Auto-calculate discount when MRP or Selling Price changes
function updateDiscountField() {
    const mrp = parseFloat(document.getElementById('productMRP').value) || 0;
    const price = parseFloat(document.getElementById('productPrice').value) || 0;
    let discount = 0;
    if (mrp > 0 && price > 0 && price < mrp) {
        discount = Math.round(((mrp - price) / mrp) * 100);
    }
    document.getElementById('productDiscount').value = discount > 0 ? `-${discount}%` : '0%';
}
document.getElementById('productMRP').addEventListener('input', updateDiscountField);
document.getElementById('productPrice').addEventListener('input', updateDiscountField);
        // Specifications removed
        // Show existing images (as preview)
        for (let i = 1; i <= 5; i++) {
            const imgInput = document.getElementById(`productImage${i}`);
            if (imgInput) {
                imgInput.value = '';
                if (product.images && product.images[i-1]) {
                    // Show preview next to input
                    let preview = imgInput.nextElementSibling;
                    if (!preview || preview.tagName !== 'IMG') {
                        preview = document.createElement('img');
                        preview.style.maxWidth = '60px';
                        preview.style.marginLeft = '8px';
                        imgInput.parentNode.insertBefore(preview, imgInput.nextSibling);
                    }
                    preview.src = product.images[i-1].startsWith('http') ? product.images[i-1] : `http://localhost:5000/uploads/${product.images[i-1]}`;
                    preview.style.display = 'inline-block';
                } else if (imgInput.nextElementSibling && imgInput.nextElementSibling.tagName === 'IMG') {
                    imgInput.nextElementSibling.style.display = 'none';
                }
            }
        }
        document.getElementById('productModal').style.display = 'block';
    } catch (error) {
        alert('Failed to load product for editing.');
    }
}

// Delete product handler - PERMANENT DELETION
async function deleteProduct(productId) {
    if (!confirm('Are TechBuildu sure TechBuildu want to PERMANENTLY delete this product? This action cannot be undone.')) return;
    
    try {
        const response = await fetch(`http://localhost:5000/api/admin/products/${productId}`, { 
            method: 'DELETE',
            headers: {
                'Content-Type': 'application/json'
            }
        });
        
        const data = await response.json();
        
        if (response.ok && data.message && data.message.toLowerCase().includes('deleted')) {
            alert('Product permanently deleted successfully!');
            
            // Emit socket event for product deletion
            if (typeof io !== 'undefined') {
                const socket = io('http://localhost:5000');
                socket.emit('productDeleted', productId);
            }
            
            // Remove the product from the local array and re-render
            products = products.filter(p => p._id !== productId);
            renderProducts(products);
        } else {
            alert('Failed to delete product: ' + (data.message || 'Unknown error'));
        }
    } catch (error) {
        console.error('Delete error:', error);
        alert('Failed to delete product. Please check TechBuildur connection.');
    }
}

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

// Validate image file formats
function validateImageFile(file) {
    const allowedTypes = [
        'image/jpeg',
        'image/jpg', 
        'image/png',
        'image/gif',
        'image/webp',
        'image/bmp',
        'image/tiff',
        'image/svg+xml',
        'image/avif',
        'image/heic',
        'image/heif'
    ];
    
    const allowedExtensions = /\.(jpg|jpeg|png|gif|webp|bmp|tiff|tif|svg|avif|heic|heif)$/i;
    
    // Check file type
    if (!allowedTypes.includes(file.type.toLowerCase())) {
        return {
            valid: false,
            message: `Invalid file type: ${file.type}. Please use JPEG, PNG, GIF, WEBP, BMP, TIFF, SVG, AVIF, HEIC, or HEIF formats.`
        };
    }
    
    // Check file extension
    if (!allowedExtensions.test(file.name)) {
        return {
            valid: false,
            message: `Invalid file extension. Please use: .jpg, .jpeg, .png, .gif, .webp, .bmp, .tiff, .svg, .avif, .heic, .heif`
        };
    }
    
    // Check file size (10MB limit)
    const maxSize = 10 * 1024 * 1024; // 10MB in bytes
    if (file.size > maxSize) {
        return {
            valid: false,
            message: `File too large: ${(file.size / 1024 / 1024).toFixed(1)}MB. Maximum size is 10MB.`
        };
    }
    
    return { valid: true };
}

// Enhanced image validation for multiple files
function validateImageFiles(files) {
    const errors = [];
    
    for (let i = 0; i < files.length; i++) {
        const result = validateImageFile(files[i]);
        if (!result.valid) {
            errors.push(`File ${i + 1} (${files[i].name}): ${result.message}`);
        }
    }
    
    return {
        valid: errors.length === 0,
        errors: errors
    };
}

// Save product (add or update)
async function saveProduct() {
    const productId = document.getElementById('productId').value;
    const formData = new FormData();
    
    // Add basic product data
    formData.append('name', document.getElementById('productName').value);
    formData.append('category', document.getElementById('productCategory').value);
    formData.append('mrp', document.getElementById('productMRP').value);
    formData.append('price', document.getElementById('productPrice').value);
    formData.append('discount', document.getElementById('productDiscount').value.replace('%','').replace('-',''));
    formData.append('stock', document.getElementById('productStock').value);
    formData.append('brand', document.getElementById('productBrand').value || 'TechBuild');
    formData.append('description', document.getElementById('productDescription').value);
    formData.append('status', document.getElementById('productStatus').value);
    // Specifications removed
    // Add up to 5 image files, but require at least 2
    let imageCount = 0;
    const imagesToValidate = [];
    
    for (let i = 1; i <= 5; i++) {
        const imgInput = document.getElementById(`productImage${i}`);
        if (imgInput && imgInput.files[0]) {
            imagesToValidate.push(imgInput.files[0]);
            imageCount++;
        }
    }
    
    // Validate image files before uploading
    if (imagesToValidate.length > 0) {
        const validation = validateImageFiles(imagesToValidate);
        if (!validation.valid) {
            alert('Image validation failed:\n\n' + validation.errors.join('\n\n'));
            return;
        }
    }
    
    if (imageCount < 2) {
        alert('At least 2 images are required.');
        return;
    }
    
    // Add validated images to form data
    for (let i = 1; i <= 5; i++) {
        const imgInput = document.getElementById(`productImage${i}`);
        if (imgInput && imgInput.files[0]) {
            formData.append('images', imgInput.files[0]);
        }
    }
    
    try {
        const url = productId ? 
            `http://localhost:5000/api/admin/products/${productId}` : 
            'http://localhost:5000/api/admin/products';
        const method = productId ? 'PUT' : 'POST';
        
        console.log('Uploading to:', url);
        console.log('Method:', method);
        console.log('FormData contents:', [...formData.entries()]);
        
        const response = await fetch(url, {
            method: method,
            body: formData
        });
        
        console.log('Response status:', response.status);
        console.log('Response headers:', response.headers);
        
        let data;
        const contentType = response.headers.get('content-type');
        if (contentType && contentType.includes('application/json')) {
            data = await response.json();
        } else {
            // If not JSON, get text (likely HTML error page)
            const text = await response.text();
            console.error('Non-JSON response:', text);
            // Show a more helpful error message
            alert('Server returned an unexpected response. Please check backend logs.\n\nResponse:\n' + text.substring(0, 500));
            return;
        }
        if (response.ok) {
            alert(productId ? 'Product updated successfully!' : 'Product added successfully!');
            closeModal();
            loadProducts();
            // Emit socket event for product update
            if (typeof io !== 'undefined') {
                const socket = io('http://localhost:5000');
                if (productId) {
                    socket.emit('productUpdated', data);
                } else {
                    socket.emit('productAdded', data);
                }
            }
        } else {
            alert('Error: ' + (data.message || 'Failed to save product'));
        }
    } catch (error) {
        console.error('Error saving product:', error);
        alert('Failed to save product. Check console for details. Error: ' + error.message);
    }
}

// Load products from API with better error handling
async function loadProducts() {
    try {
        const response = await fetch('http://localhost:5000/api/admin/products');
        let products = [];
        if (response.ok) {
            products = await response.json();
            // Only show active products by default
            const showAll = window.showAllProducts || false;
            const filtered = showAll ? products : products.filter(p => p.status === 'active');
            renderProducts(filtered);
        } else {
            let errorMsg = 'Failed to load products.';
            try {
                const errData = await response.json();
                if (errData && errData.message) errorMsg = errData.message;
            } catch (parseErr) {
                // ignore
            }
            document.getElementById('productsTableBody').innerHTML = `<tr><td colspan="6" style="color:red;text-align:center;">${errorMsg}</td></tr>`;
            alert(errorMsg);
        }
    } catch (error) {
        console.log('Error loading products:', error);
        document.getElementById('productsTableBody').innerHTML = `<tr><td colspan="6" style="color:red;text-align:center;">Failed to load products. ${error.message}</td></tr>`;
        alert('Failed to load products. ' + error.message);
    }
}

// Initialize products page with connection test

// Modal open/close helpers
function openModal() {
    // Reset form
    document.getElementById('productForm').reset();
    document.getElementById('productId').value = '';
    document.getElementById('modalTitle').textContent = 'Add Product';
    document.getElementById('productModal').style.display = 'block';
}

function closeModal() {
    document.getElementById('productModal').style.display = 'none';
}

// Logout function

function logout() {
    localStorage.removeItem('TechBuildUser');
    localStorage.removeItem('TechBuildToken');
    window.location.href = 'login.html';
}

// Wire up modal close and cancel buttons
document.addEventListener('DOMContentLoaded', async () => {
    // Add toggle to show all/active products
    const cardHeader = document.querySelector('.card-header');
    if (cardHeader && !document.getElementById('toggleShowAll')) {
        const toggle = document.createElement('button');
        toggle.id = 'toggleShowAll';
        toggle.className = 'btn btn-secondary';
        toggle.style.marginLeft = '16px';
        toggle.textContent = 'Show All Products';
        toggle.onclick = function() {
            window.showAllProducts = !window.showAllProducts;
            toggle.textContent = window.showAllProducts ? 'Show Only Active' : 'Show All Products';
            loadProducts();
        };
        cardHeader.appendChild(toggle);
    }
    
    // Check authentication
    if (!checkAuth()) return;

    // Test backend connection first
    try {
        const testResponse = await fetch('http://localhost:5000/api/test');
        const testData = await testResponse.json();
        console.log('Backend connection test:', testData);
    } catch (error) {
        console.error('Backend connection failed:', error);
        alert('Cannot connect to backend server. Please make sure it\'s running on port 5000.');
    }

    document.getElementById('logoutBtn').addEventListener('click', (e) => {
        e.preventDefault();
        logout();
    });

    const addBtn = document.getElementById('addNewProduct');
    if (addBtn) {
        addBtn.addEventListener('click', openModal);
    }

    const closeBtn = document.querySelector('#productModal .close');
    if (closeBtn) {
        closeBtn.addEventListener('click', closeModal);
    }

    const cancelBtn = document.getElementById('cancelBtn');
    if (cancelBtn) {
        cancelBtn.addEventListener('click', closeModal);
    }

        // Auto-calculate discount for Add Product modal
        function updateDiscountField() {
            const mrp = parseFloat(document.getElementById('productMRP').value) || 0;
            const price = parseFloat(document.getElementById('productPrice').value) || 0;
            let discount = 0;
            if (mrp > 0 && price > 0 && price < mrp) {
                discount = Math.round(((mrp - price) / mrp) * 100);
            }
            document.getElementById('productDiscount').value = discount > 0 ? `-${discount}%` : '0%';
        }
        document.getElementById('productMRP').addEventListener('input', updateDiscountField);
        document.getElementById('productPrice').addEventListener('input', updateDiscountField);
        // Initial calculation for Add modal
        updateDiscountField();
    
        document.getElementById('productForm').addEventListener('submit', async (e) => {
            e.preventDefault();
            await saveProduct();
        });

        // Add real-time image validation
        for (let i = 1; i <= 5; i++) {
            const imageInput = document.getElementById(`productImage${i}`);
            if (imageInput) {
                imageInput.addEventListener('change', function(e) {
                    const file = e.target.files[0];
                    if (file) {
                        const validation = validateImageFile(file);
                        const feedbackElement = document.getElementById(`imagePreview${i}`);
                        
                        if (!validation.valid) {
                            alert(`Image ${i} validation failed: ${validation.message}`);
                            e.target.value = ''; // Clear the invalid file
                            if (feedbackElement) {
                                feedbackElement.innerHTML = '<span style="color: red;">Invalid file</span>';
                            }
                        } else {
                            // Show preview for valid images
                            if (feedbackElement) {
                                const reader = new FileReader();
                                reader.onload = function(e) {
                                    feedbackElement.innerHTML = `
                                        <img src="${e.target.result}" style="width: 100px; height: 100px; object-fit: cover; border-radius: 4px;">
                                        <span style="color: green; font-size: 12px;">✓ Valid (${(file.size / 1024 / 1024).toFixed(1)}MB)</span>
                                    `;
                                };
                                reader.readAsDataURL(file);
                            }
                        }
                    }
                });
            }
        }

        // Close modal when clicking outside modal content
        window.onclick = function(event) {
            const modal = document.getElementById('productModal');
            if (event.target === modal) {
                closeModal();
            }
        };

        // Load products
        loadProducts();
});

const cors = require('cors');
app.use(cors());