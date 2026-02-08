document.addEventListener("DOMContentLoaded", () => {
  const users = [
    {
      id: "1",
      name: "Tirth Shah",
      email: "tirth@example.com",
      role: "User",
      status: "active"
    },
    {
      id: "2",
      name: "Admin Master",
      email: "admin@techbuild.com",
      role: "Admin",
      status: "active"
    },
    {
      id: "3",
      name: "Blocked User",
      email: "block@user.com",
      role: "User",
      status: "blocked"
    }
  ];

  const tbody = document.getElementById("usersTableBody");

  users.forEach(user => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${user.name}</td>
      <td>${user.email}</td>
      <td>${user.role}</td>
      <td><span class="status ${user.status}">${user.status}</span></td>
      <td>
        <button class="btn-action block" onclick="toggleBlock('${user.id}')">
          ${user.status === "active" ? "Block" : "Unblock"}
        </button>
        <button class="btn-action delete" onclick="deleteUser('${user.id}')">Delete</button>
      </td>
    `;
    tbody.appendChild(tr);
  });
});

function toggleBlock(userId) {
  alert(`Toggle block status for user ID: ${userId}`);
  // TechBuildu can implement real toggle logic here (API call)
}

function deleteUser(userId) {
  if (confirm("Are TechBuildu sure TechBuildu want to delete this user?")) {
    alert(`User ID ${userId} deleted.`);
    // Remove from database via API call later
  }
}
