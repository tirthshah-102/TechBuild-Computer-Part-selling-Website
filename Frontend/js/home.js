document.addEventListener("DOMContentLoaded", () => {
  // --- 0. Hero Buttons ---
  const shopBtn = document.querySelector('.shop-btn');
  if (shopBtn) {
    shopBtn.addEventListener('click', () => {
      window.location.href = '../html/products.html';
    });
  }
  const guideBtn = document.querySelector('.guide-btn');
  if (guideBtn) {
    guideBtn.addEventListener('click', () => {
      // Redirect to contact page and open chatbot for PC building assistance
      window.location.href = '../html/contact.html?openChat=true&mode=pcbuilder';
    });
  }
    // --- 2. Data for Dynamic Content ---

    // Category data array - matches exactly with products page filters
    const categories = [
      {
        name: "CPU",
        displayName: "CPU",
        icon: "fas fa-microchip",
        desc: "High-performance processors for gaming and workstations",
        count: "150+ Products"
      },
      {
        name: "GPU",
        displayName: "GPU",
        icon: "fas fa-tv",
        desc: "Latest graphics cards for gaming and content creation",
        count: "85+ Products"
      },
      {
        name: "RAM",
        displayName: "RAM",
        icon: "fas fa-memory",
        desc: "Fast DDR4 & DDR5 memory modules",
        count: "120+ Products"
      },
      {
        name: "Storage",
        displayName: "Storage",
        icon: "fas fa-hdd",
        desc: "SSDs, HDDs and NVMe drives",
        count: "95+ Products"
      },
      {
        name: "Motherboard",
        displayName: "Motherboard",
        icon: "fas fa-chess-board",
        desc: "Feature-rich motherboards for every build",
        count: "75+ Products"
      },
      {
        name: "Cooling",
        displayName: "Cooling",
        icon: "fas fa-fan",
        desc: "CPU coolers, case fans and liquid cooling",
        count: "60+ Products"
      },
      {
        name: "Power Supply",
        displayName: "PSU",
        icon: "fas fa-plug",
        desc: "Reliable power supplies for stable operation",
        count: "45+ Products"
      },
      {
        name: "Case",
        displayName: "Case",
        icon: "fas fa-desktop",
        desc: "Computer cases and chassis",
        count: "40+ Products"
      },
      {
        name: "Accessories",
        displayName: "Accessories",
        icon: "fas fa-gamepad",
        desc: "Gaming peripherals and accessories",
        count: "200+ Products"
      }
    ];

    // --- 3. Rendering Functions ---

    // Render category cards dynamically
    const categoryGrid = document.getElementById("categoryGrid");
  if (categoryGrid) {
    categories.forEach(cat => {
      const div = document.createElement("div");
      div.className = "category-card";
      div.innerHTML = `
        <div class="category-icon">
          <i class="${cat.icon}"></i>
        </div>
        <h3>${cat.displayName}</h3>
        <p>${cat.desc}</p>
        <p class="highlight-text">${cat.count}</p>
      `;
      div.style.cursor = 'pointer';
      div.addEventListener('click', () => {
        // Use the backend category name for filtering
        window.location.href = `../html/products.html?category=${encodeURIComponent(cat.name)}`;
      });
      categoryGrid.appendChild(div);
    });
  }

  // --- 4. Footer Links ---
  // Make all footer <li> links clickable to products or support/about pages
  document.querySelectorAll('.footer ul li').forEach(li => {
    li.style.cursor = 'pointer';
    li.addEventListener('click', () => {
      const text = li.textContent.trim().toLowerCase();
      if (text.includes('processor') || text.includes('graphics') || text.includes('ram') || text.includes('storage') || text.includes('motherboard') || text.includes('cooling') || text.includes('power') || text.includes('case') || text.includes('accessories')) {
        window.location.href = `../html/products.html?category=${encodeURIComponent(li.textContent.trim())}`;
      } else if (text.includes('help')) {
        window.location.href = '../html/contact.html';
      } else if (text.includes('build guide')) {
        window.location.href = '../html/about.html';
      } else if (text.includes('contact')) {
        window.location.href = '../html/contact.html';
      } else if (text.includes('order status')) {
        window.location.href = '../html/orders.html';
      } else if (text.includes('returns') || text.includes('warranty')) {
        window.location.href = '../html/about.html';
      } else {
        window.location.href = '../html/about.html';
      }
    });
  });
});

