// Simple search bar functionality - No suggestions dropdown
window.addEventListener('DOMContentLoaded', function() {
  const searchBar = document.querySelector('.search-bar');
  const searchBtn = document.querySelector('.search-btn');
  
  if (searchBar) {
    // Remove any existing dropdowns on page load
    function removeAllDropdowns() {
      const dropdowns = document.querySelectorAll('#search-dropdown, .search-dropdown');
      dropdowns.forEach(dropdown => dropdown.remove());
    }
    
    // Search button click handler
    if (searchBtn) {
      searchBtn.addEventListener('click', () => {
        const query = searchBar.value.trim();
        if (query) {
          window.location.href = `../html/products.html?search=${encodeURIComponent(query)}`;
        }
      });
    }
    
    // Enter key support for search
    searchBar.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        const query = searchBar.value.trim();
        if (query) {
          window.location.href = `../html/products.html?search=${encodeURIComponent(query)}`;
        }
      }
    });
    
    // Prevent dropdowns on input
    searchBar.addEventListener('input', removeAllDropdowns);
    searchBar.addEventListener('focus', removeAllDropdowns);
    searchBar.addEventListener('blur', removeAllDropdowns);
    
    // Remove dropdowns on page click
    document.addEventListener('click', removeAllDropdowns);
    
    // Initial cleanup
    removeAllDropdowns();
  }
});