document.addEventListener("DOMContentLoaded", () => {
  const productTableBody = document.getElementById("productTableBody");

  // Simulated product data (replace with API fetch later)
  const products = [
    {
      id: "1",
      name: "AMD Ryzen 5 5600X",
      price: 16499,
      stock: 10,
      category: "Processor",
      image: "images/ryzen.png"
    },
    {
      id: "2",
      name: "Samsung 980 NVMe SSD 1TB",
      price: 8299,
      stock: 5,
      category: "Storage",
      image: "images/ssd.png"
    }
  ];

  // Render products
  products.forEach(product => {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td><img src="${product.image}" alt="${product.name}" /></td>
      <td>${product.name}</td>
      <td>${product.category}</td>
      <td>₹${product.price}</td>
      <td>${product.stock}</td>
      <td>
        <button class="action-btn edit" onclick="editProduct('${product.id}')"><i class="fas fa-edit"></i></button>
        <button class="action-btn delete" onclick="deleteProduct('${product.id}')"><i class="fas fa-trash-alt"></i></button>
      </td>
    `;
    productTableBody.appendChild(row);
  });
});

// Edit and delete logic (placeholder)
function editProduct(id) {
  alert(`Edit product with ID: ${id}`);
  // Redirect or show modal for editing
}

function deleteProduct(id) {
  if (confirm("Are TechBuildu sure TechBuildu want to delete this product?")) {
    alert(`Deleted product with ID: ${id}`);
    // Remove from DB later
  }
}
