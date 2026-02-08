// Universal header logic for login/profile state
// Add this script to all pages after the header

document.addEventListener('DOMContentLoaded', function () {
  console.log('Auth header loading...');
  // Detect header elements
  const headerRight = document.querySelector('.header-right');
  if (!headerRight) return;

  // Preserve existing cart button if it exists
  const existingCartBtn = headerRight.querySelector('.cart-btn');
  
  // Remove existing auth/profile elements but preserve cart and menu toggle
  const authElements = headerRight.querySelectorAll('.auth-btn, .profile-dropdown');
  authElements.forEach(element => element.remove());

  // Get user info from localStorage with proper validation
  let user = null;
  let token = null;
  
  try {
    const userData = localStorage.getItem('TechBuildUser');
    const userToken = localStorage.getItem('TechBuildToken');
    
    if (userData && userToken && userData !== 'null' && userToken !== 'null') {
      user = JSON.parse(userData);
      token = userToken;
    }
    
    // Fallback check for alternative storage keys
    if (!user || !token) {
      const altUserData = localStorage.getItem('userInfo');
      if (altUserData && altUserData !== 'null') {
        const altUser = JSON.parse(altUserData);
        if (altUser && altUser.token) {
          user = altUser;
          token = altUser.token;
        }
      }
      
      // Try lowercase keys as additional fallback
      if (!user || !token) {
        const lowerUserData = localStorage.getItem('techbuildUser');
        const lowerUserToken = localStorage.getItem('techbuildToken');
        if (lowerUserData && lowerUserToken && lowerUserData !== 'null' && lowerUserToken !== 'null') {
          user = JSON.parse(lowerUserData);
          token = lowerUserToken;
        }
      }
    }
  } catch (error) {
    console.log('Error parsing user data:', error);
    // Clear invalid data more thoroughly
    const allAuthKeys = [
      'TechBuildUser', 'TechBuildToken', 'userInfo', 'userToken',
      'techbuildUser', 'techbuildToken', 'yoUser', 'yoToken'
    ];
    allAuthKeys.forEach(key => localStorage.removeItem(key));
    user = null;
    token = null;
  }

  // Additional validation to ensure data integrity
  if (user && token) {
    // Validate user object has required properties
    if (!user._id || (!user.email && !user.name) || typeof user !== 'object') {
      console.log('Invalid user data detected, clearing auth');
      const allAuthKeys = [
        'TechBuildUser', 'TechBuildToken', 'userInfo', 'userToken',
        'techbuildUser', 'techbuildToken', 'yoUser', 'yoToken'
      ];
      allAuthKeys.forEach(key => localStorage.removeItem(key));
      user = null;
      token = null;
    }
    
    // Validate token is not empty or null string
    if (token === '' || token === 'null' || token === 'undefined') {
      console.log('Invalid token detected, clearing auth');
      const allAuthKeys = [
        'TechBuildUser', 'TechBuildToken', 'userInfo', 'userToken',
        'techbuildUser', 'techbuildToken', 'yoUser', 'yoToken'
      ];
      allAuthKeys.forEach(key => localStorage.removeItem(key));
      user = null;
      token = null;
    }
  }

  // If admin, redirect to admin dashboard (prevent access to main site)
  if (user && token && user.role === 'admin' && !window.location.pathname.includes('admin-dashboard.html')) {
    window.location.href = '../html/admin-dashboard.html';
    return;
  }

  // Debug logging
  console.log('Auth check - Valid user:', !!(user && token && typeof user === 'object' && (user.email || user.name) && user._id));

  if (user && token && typeof user === 'object' && (user.email || user.name) && user._id) {
    // User is logged in: show profile dropdown styled as a white button
    console.log('Showing profile button for user:', user.email || user.name);
    const profileDiv = document.createElement('div');
    profileDiv.className = 'profile-dropdown';
    profileDiv.innerHTML = `
      <button class="profile-btn white-btn" id="profileBtn" title="Profile">
        <i class="fas fa-user-circle"></i>
      </button>
      <div class="profile-menu" id="profileMenu">
        <div class="user-info">
          <div class="user-name">${user?.name || user?.email || 'User'}</div>
          <div class="user-email">${user?.email || ''}</div>
        </div>
        <a href="../html/dashboard.html"><i class="fas fa-tachometer-alt"></i>Dashboard</a>
        <a href="../html/orders.html"><i class="fas fa-shopping-bag"></i>My Orders</a>
        <a href="../html/settings.html"><i class="fas fa-cog"></i>Settings</a>
        <a href="#" class="logout-btn" id="logoutLink"><i class="fas fa-sign-out-alt"></i>Logout</a>
      </div>
    `;
    headerRight.appendChild(profileDiv);

    // Toggle dropdown with smooth animations
    const profileBtn = profileDiv.querySelector('#profileBtn');
    const profileMenu = profileDiv.querySelector('#profileMenu');
    profileBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      profileMenu.classList.toggle('show');
    });
    document.addEventListener('click', function () {
      profileMenu.classList.remove('show');
    });

    // Logout logic
    const logoutLink = profileDiv.querySelector('#logoutLink');
    logoutLink.addEventListener('click', function (e) {
      e.preventDefault();
      
      // Clear ALL possible authentication data
      const authKeys = [
        'TechBuildUser', 'TechBuildToken', 'userInfo', 'userToken',
        'yoUser', 'yoToken', 'techbuildUser', 'techbuildToken'
      ];
      
      authKeys.forEach(key => localStorage.removeItem(key));
      
      // Also clear any other potential auth-related data
      for (let i = localStorage.length - 1; i >= 0; i--) {
        const key = localStorage.key(i);
        if (key && (key.toLowerCase().includes('user') || key.toLowerCase().includes('token') || key.toLowerCase().includes('auth'))) {
          localStorage.removeItem(key);
        }
      }
      
      console.log('Authentication data cleared - redirecting to home');
      
      // Redirect to home page to show login button
      window.location.href = '../html/home.html';
    });
  } else {
    // Not logged in: show Login/Register
    console.log('No valid user - showing login/register button');
    
    const authBtn = document.createElement('a');
    authBtn.href = '../html/login.html';
    authBtn.className = 'auth-btn';
    authBtn.innerHTML = '<i class="fas fa-user"></i>Login / Register';
    headerRight.appendChild(authBtn);
  }
});
