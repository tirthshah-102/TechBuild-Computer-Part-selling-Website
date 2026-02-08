document.addEventListener("DOMContentLoaded", async () => {
  const orderId = new URLSearchParams(window.location.search).get("id");
  const token = localStorage.getItem("techbuildToken");

  if (!orderId || !token) {
    return (window.location.href = "orders.html");
  }

  const container = document.getElementById("orderDetails");

  try {
    const res = await fetch(`http://localhost:5000/api/orders/${orderId}`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    if (!res.ok) {
      container.innerHTML = '<p>Order not found or failed to load.</p>';
      return;
    }
    const order = await res.json();

    // Defensive: handle missing fields
    const orderItems = Array.isArray(order.orderItems) ? order.orderItems : [];
    const shipping = order.shippingAddress || {};
    const status = order.status || 'Pending';
    const payment = order.paymentMethod || 'N/A';
    const createdAt = order.createdAt ? new Date(order.createdAt).toLocaleDateString() : '';

    // Breakdown for each item
    let subtotal = 0;
    const breakdownRows = orderItems.map(item => {
      const totalPrice = Number(item.price) || 0;
      const qty = Number(item.qty || item.quantity) || 1;
      const base = +(totalPrice / 1.18).toFixed(2);
      const gst = +(totalPrice - base).toFixed(2);
      const itemTotal = totalPrice * qty;
      subtotal += itemTotal;
      
      let imgSrc = item.image;
      
      // Handle different image URL formats
      if (!imgSrc || imgSrc === '/uploads/default-product.png') {
        imgSrc = 'https://via.placeholder.com/80x80?text=No+Image';
      } else if (imgSrc.startsWith('/uploads/')) {
        imgSrc = `http://localhost:5000${imgSrc}`;
      } else if (imgSrc.startsWith('uploads/')) {
        imgSrc = `http://localhost:5000/${imgSrc}`;
      } else if (!imgSrc.startsWith('http')) {
        imgSrc = `http://localhost:5000/${imgSrc}`;
      }

      return `
        <div class="item-card">
          <div class="item-header">
            <div style="display: flex; align-items: center; gap: 1rem;">
              <img src="${imgSrc}" 
                   alt="${item.name || 'Product'}" 
                   style="width: 80px; height: 80px; object-fit: cover; border-radius: 8px;"
                   onerror="this.src='https://via.placeholder.com/80x80?text=No+Image'">
              <div>
                <div class="item-name">${item.name || 'Unnamed Product'}</div>
                <div style="color: var(--text-muted); margin-top: 0.5rem;">Quantity: ${qty}</div>
              </div>
            </div>
            <div class="item-price">₹${itemTotal.toFixed(2)}</div>
          </div>
          <div class="price-breakdown">
            <div class="breakdown-item">
              <span>Base Price:</span> <span>₹${base}</span>
            </div>
            <div class="breakdown-item">
              <span>GST (18%):</span> <span>₹${gst}</span>
            </div>
            <div class="breakdown-item">
              <span>Unit Price:</span> <span>₹${totalPrice.toFixed(2)}</span>
            </div>
            <div class="breakdown-item total">
              <span>Total (${qty} item${qty > 1 ? 's' : ''}):</span> <span>₹${itemTotal.toFixed(2)}</span>
            </div>
          </div>
        </div>
      `;
    }).join("");
    const total = subtotal;

    function getStatusInfo(status, deliveredAt) {
      status = (status || '').toLowerCase();
      let badgeClass = 'status-pending';
      let statusText = 'Pending';
      let statusIcon = 'fa-clock';
      
      if (status === 'delivered') {
        badgeClass = 'status-delivered';
        statusText = 'Delivered';
        statusIcon = 'fa-check-circle';
      } else if (status === 'shipped') {
        badgeClass = 'status-shipped';
        statusText = 'Shipped';
        statusIcon = 'fa-truck';
      } else if (status === 'processing') {
        badgeClass = 'status-shipped';
        statusText = 'Processing';
        statusIcon = 'fa-spinner';
      } else if (status === 'cancelled') {
        badgeClass = 'status-cancelled';
        statusText = 'Cancelled';
        statusIcon = 'fa-times-circle';
      }
      
      return { badgeClass, statusText, statusIcon, deliveredAt };
    }

    const statusInfo = getStatusInfo(status, order.deliveredAt);

    container.innerHTML = `
      <div class="order-summary">
        <div class="order-info-grid">
          <div class="info-card">
            <h3>Order ID</h3>
            <div class="value">#${order._id ? order._id.slice(-8).toUpperCase() : 'N/A'}</div>
          </div>
          <div class="info-card">
            <h3>Order Date</h3>
            <div class="value">${createdAt}</div>
          </div>
          <div class="info-card">
            <h3>Status</h3>
            <div class="value">
              <span class="status-badge ${statusInfo.badgeClass}">
                <i class="fas ${statusInfo.statusIcon}"></i> ${statusInfo.statusText}
              </span>
            </div>
          </div>
          <div class="info-card">
            <h3>Total Amount</h3>
            <div class="value">₹${total.toFixed(2)}</div>
          </div>
        </div>
      </div>

      <div class="order-items">
        <h2><i class="fas fa-box"></i> Order Items</h2>
        ${breakdownRows}
        
        <div style="background: var(--bg-card); border: 1px solid var(--border-default); border-radius: 12px; padding: 1.5rem; margin-top: 1rem;">
          <h3 style="margin-bottom: 1rem; color: var(--text-main);"><i class="fas fa-calculator"></i> Order Summary</h3>
          <div style="display: flex; justify-content: space-between; margin-bottom: 0.5rem;">
            <span>Subtotal:</span> <span>₹${subtotal.toFixed(2)}</span>
          </div>
          <div style="display: flex; justify-content: space-between; margin-bottom: 0.5rem;">
            <span>Shipping:</span> <span>Free</span>
          </div>
          <div style="display: flex; justify-content: space-between; padding-top: 1rem; border-top: 2px solid var(--color-primary); font-size: 1.2rem; font-weight: 700; color: var(--color-primary);">
            <span>Grand Total:</span> <span>₹${total.toFixed(2)}</span>
          </div>
        </div>
      </div>

      <div class="shipping-address">
        <h3><i class="fas fa-shipping-fast"></i> Shipping Address</h3>
        <div class="address-details">
          <div style="font-weight: 600; margin-bottom: 0.5rem;">${shipping.fullName || 'Not provided'}</div>
          <div>${shipping.address || 'Address not provided'}</div>
          <div>${shipping.city || ''}${shipping.state ? ', ' + shipping.state : ''} ${shipping.postalCode || ''}</div>
          <div>${shipping.country || ''}</div>
        </div>
      </div>

      <div style="background: var(--bg-card); border: 1px solid var(--border-default); border-radius: 12px; padding: 1.5rem; margin-top: 1rem;">
        <h3 style="color: var(--text-main); margin-bottom: 1rem; display: flex; align-items: center; gap: 0.5rem;">
          <i class="fas fa-credit-card"></i> Payment Information
        </h3>
        <div style="color: var(--text-muted);">
          <div><strong>Payment Method:</strong> ${payment}</div>
          <div style="margin-top: 0.5rem;"><strong>Payment Status:</strong> <span style="color: var(--color-success);">Paid</span></div>
        </div>
      </div>
    `;
  } catch (err) {
    container.innerHTML = `
      <div style="text-align: center; padding: 3rem 0; color: var(--text-muted);">
        <i class="fas fa-exclamation-triangle" style="font-size: 3rem; margin-bottom: 1rem; color: var(--color-error);"></i>
        <p style="font-size: 1.1rem;">Failed to load order details.</p>
        <button onclick="window.location.reload()" style="background: var(--color-primary); color: white; border: none; padding: 0.75rem 1.5rem; border-radius: 8px; cursor: pointer; margin-top: 1rem;">
          Try Again
        </button>
      </div>
    `;
  }

  // Search bar functionality for product name/category
  const searchBar = document.querySelector('.search-bar');
  if (searchBar) {
    searchBar.addEventListener('keyup', async (e) => {
      const query = e.target.value.trim().toLowerCase();
      if (!query) return;
      try {
        const res = await fetch(`http://localhost:5000/api/products?search=${encodeURIComponent(query)}`);
        if (!res.ok) return;
        const data = await res.json();
        // Show results in a dropdown below the search bar
        let results = data.products || [];
        let dropdown = document.getElementById('search-dropdown');
        if (!dropdown) {
          dropdown = document.createElement('div');
          dropdown.id = 'search-dropdown';
          dropdown.style.position = 'absolute';
          dropdown.style.background = '#fff';
          dropdown.style.border = '1px solid #ccc';
          dropdown.style.width = searchBar.offsetWidth + 'px';
          dropdown.style.zIndex = 1000;
          searchBar.parentNode.appendChild(dropdown);
        }
        if (results.length === 0) {
          dropdown.innerHTML = '<div style="padding:8px;">No products found</div>';
        } else {
          dropdown.innerHTML = results.map(product => `
            <div style="padding:8px;cursor:pointer;" onclick="window.location.href='../html/product-details.html?id=${product._id}'">
              <strong>${product.name}</strong> <span style='color:#888;'>(${product.category})</span>
            </div>
          `).join('');
        }
      } catch (err) {
        // Optionally handle error
      }
    });
    // Hide dropdown on blur
    searchBar.addEventListener('blur', () => {
      setTimeout(() => {
        const dropdown = document.getElementById('search-dropdown');
        if (dropdown) dropdown.remove();
      }, 200);
    });
  }
});
