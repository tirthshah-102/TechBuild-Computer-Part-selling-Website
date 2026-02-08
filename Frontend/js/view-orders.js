document.addEventListener("DOMContentLoaded", async () => {
  const ordersContainer = document.getElementById("ordersContainer");
  ordersContainer.innerHTML = '';
  let orders = [];
  try {
    const token = localStorage.getItem("techbuildToken");
    const res = await fetch("http://localhost:5000/api/orders", {
      headers: { Authorization: `Bearer ${token}` }
    });
    if (res.ok) {
      const data = await res.json();
      orders = Array.isArray(data) ? data : (data.orders || []);
    }
  } catch (err) {
    ordersContainer.innerHTML = '<div>Failed to load orders.</div>';
    return;
  }

  if (!orders.length) {
    ordersContainer.innerHTML = '<div>No orders found.</div>';
    return;
  }

  orders.forEach(order => {
    let orderHtml = `<div class="order-card" style="margin-bottom:2rem;padding:2rem;background:#fff;border-radius:16px;box-shadow:0 2px 8px #eee;">
      <h3 style="color:#0A84FF;">Order ID: #${order._id}</h3>
      <div>Date: <b>${order.createdAt ? new Date(order.createdAt).toLocaleDateString() : ''}</b></div>
      <div>Products:</div>
      <ul style="list-style:none;padding:0;">`;
    (order.orderItems || []).forEach(item => {
      let status = (item.status || 'pending').toLowerCase();
      let color = '#ff9800';
      if (status === 'delivered') color = '#27ae60';
      else if (status === 'shipped' || status === 'processing') color = '#2196f3';
      else if (status === 'canceled') color = '#e53935';
      const statusBadge = `<span style="background:${color}20;color:${color};padding:4px 12px;border-radius:12px;font-weight:bold;">${status.charAt(0).toUpperCase() + status.slice(1)}</span>`;
      orderHtml += `<li style="margin-bottom:1rem;display:flex;align-items:center;gap:1rem;">
        <img src="${item.image}" style="width:60px;height:60px;object-fit:cover;border-radius:8px;">
        <div>
          <div style="font-weight:bold;">${item.name}</div>
          <div>Quantity: ${item.quantity}</div>
          <div>Price: ₹${item.price}</div>
          <div>Status: ${statusBadge}</div>
        </div>
      </li>`;
    });
    orderHtml += `</ul>
      <a href="order-details.html?id=${order._id}" style="color:#0A84FF;font-weight:bold;">View Details</a>
    </div>`;
    ordersContainer.innerHTML += orderHtml;
  });
});
