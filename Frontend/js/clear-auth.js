// Quick script to clear authentication data
// Use this if you're experiencing authentication issues

function clearAuthData() {
  // Clear all possible authentication keys
  const authKeys = [
    'TechBuildUser',
    'TechBuildToken', 
    'userInfo',
    'userToken',
    'yoUser',
    'yoToken'
  ];
  
  authKeys.forEach(key => {
    localStorage.removeItem(key);
    console.log(`Cleared: ${key}`);
  });
  
  console.log('All authentication data cleared!');
  
  // Reload the page to refresh the header
  window.location.reload();
}

// Run this in browser console if you're having auth issues:
// clearAuthData();

console.log('Auth cleanup script loaded. Run clearAuthData() to clear all auth data.');