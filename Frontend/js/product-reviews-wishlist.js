// Product Reviews and Wishlist Extension
// This file extends product-details.js with review and wishlist functionality

const REVIEWS_API_URL = 'http://localhost:5000/api/reviews';
const WISHLIST_API_URL = 'http://localhost:5000/api/wishlist';

// Initialize reviews and wishlist when product details page loads
document.addEventListener('DOMContentLoaded', () => {
  const productId = getProductIdFromUrl();
  if (productId) {
    setTimeout(() => {
      loadProductReviews(productId);
      checkWishlistStatus(productId);
      setupWishlistButton();
      setupReviewForm();
      setupQASection();
      setupSupportSection();
      setupTabs(); // Make sure tabs work
    }, 1000);
  }
});

// Setup tab functionality
function setupTabs() {
  const tabButtons = document.querySelectorAll('.tab-btn');
  const tabPanes = document.querySelectorAll('.tab-pane');
  
  tabButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      // Remove active class from all buttons and panes
      tabButtons.forEach(b => b.classList.remove('active'));
      tabPanes.forEach(p => p.classList.remove('active'));
      
      // Add active class to clicked button
      btn.classList.add('active');
      
      // Show corresponding pane
      const tabId = btn.getAttribute('data-tab');
      const targetPane = document.getElementById(tabId);
      if (targetPane) {
        targetPane.classList.add('active');
      }
    });
  });
  
  // Activate first tab by default
  if (tabButtons.length > 0) {
    tabButtons[0].click();
  }
}

// Check if product is in wishlist
async function checkWishlistStatus(productId) {
  const token = localStorage.getItem('techbuildToken');
  if (!token) return;

  try {
    const response = await fetch(WISHLIST_API_URL, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    if (response.ok) {
      const wishlist = await response.json();
      const inWishlist = wishlist.products.some(item => item.product._id === productId);
      updateWishlistButton(inWishlist);
    }
  } catch (error) {
    console.error('Error checking wishlist status:', error);
  }
}

// Setup wishlist button
function setupWishlistButton() {
  const quantitySelector = document.querySelector('.quantity-selector');
  if (!quantitySelector) return;

  // Create wishlist button if it doesn't exist
  let wishlistBtn = document.getElementById('wishlistBtn');
  if (!wishlistBtn) {
    wishlistBtn = document.createElement('button');
    wishlistBtn.id = 'wishlistBtn';
    wishlistBtn.className = 'wishlist-btn';
    wishlistBtn.innerHTML = '<i class="far fa-heart"></i> <span>Add to Wishlist</span>';
    
    const addToCartBtn = document.querySelector('.add-to-cart-btn');
    if (addToCartBtn) {
      addToCartBtn.parentElement.insertBefore(wishlistBtn, addToCartBtn.nextSibling);
      
      // Add CSS for wishlist button
      const style = document.createElement('style');
      style.textContent = `
        .wishlist-btn {
          flex: 1;
          padding: 18px 30px;
          background: white;
          color: #e74c3c;
          border: 2px solid #e74c3c;
          border-radius: 12px;
          font-size: 16px;
          font-weight: 700;
          cursor: pointer;
          transition: all 0.3s ease;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
        }
        .wishlist-btn:hover {
          background: #e74c3c;
          color: white;
          transform: translateY(-2px);
          box-shadow: 0 8px 20px rgba(231, 76, 60, 0.3);
        }
        .wishlist-btn.active {
          background: #e74c3c;
          color: white;
        }
        .wishlist-btn.active i {
          font-weight: 900;
        }
      `;
      document.head.appendChild(style);
    }
  }

  wishlistBtn.addEventListener('click', toggleWishlist);
}

function updateWishlistButton(inWishlist) {
  const wishlistBtn = document.getElementById('wishlistBtn');
  if (!wishlistBtn) return;

  if (inWishlist) {
    wishlistBtn.classList.add('active');
    wishlistBtn.innerHTML = '<i class="fas fa-heart"></i> <span>In Wishlist</span>';
  } else {
    wishlistBtn.classList.remove('active');
    wishlistBtn.innerHTML = '<i class="far fa-heart"></i> <span>Add to Wishlist</span>';
  }
}

async function toggleWishlist() {
  const token = localStorage.getItem('techbuildToken');
  if (!token) {
    alert('Please login to use wishlist');
    window.location.href = '../html/login.html';
    return;
  }

  const productId = getProductIdFromUrl();
  const wishlistBtn = document.getElementById('wishlistBtn');
  const isInWishlist = wishlistBtn.classList.contains('active');

  try {
    if (isInWishlist) {
      // Remove from wishlist
      const response = await fetch(`${WISHLIST_API_URL}/remove/${productId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        updateWishlistButton(false);
        showToast('Removed from wishlist', 'success');
      }
    } else {
      // Add to wishlist
      const response = await fetch(`${WISHLIST_API_URL}/add`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ productId })
      });

      if (response.ok) {
        updateWishlistButton(true);
        showToast('Added to wishlist', 'success');
      } else {
        const data = await response.json();
        showToast(data.message || 'Failed to add to wishlist', 'error');
      }
    }
  } catch (error) {
    console.error('Error toggling wishlist:', error);
    showToast('Failed to update wishlist', 'error');
  }
}

// Load product reviews
async function loadProductReviews(productId) {
  try {
    const response = await fetch(`${REVIEWS_API_URL}/product/${productId}`);
    if (response.ok) {
      const reviews = await response.json();
      renderReviews(reviews);
    }
  } catch (error) {
    console.error('Error loading reviews:', error);
  }
}

// Render reviews
function renderReviews(reviews) {
  const reviewsTab = document.getElementById('reviewsContent');
  if (!reviewsTab) {
    // Create reviews tab if it doesn't exist
    createReviewsTab();
  }

  const reviewsContainer = document.getElementById('reviewsList') || createReviewsContainer();
  
  if (reviews.length === 0) {
    reviewsContainer.innerHTML = `
      <div style="text-align: center; padding: 40px; color: #666;">
        <i class="fas fa-comment-slash" style="font-size: 48px; margin-bottom: 15px; color: #ddd;"></i>
        <p style="font-size: 16px;">No reviews yet. Be the first to review this product!</p>
      </div>
    `;
    return;
  }

  const reviewsHTML = reviews.map(review => `
    <div class="review-item" style="border-bottom: 1px solid #eee; padding: 20px 0; margin-bottom: 20px;">
      <div style="display: flex; justify-content: space-between; align-items: start; margin-bottom: 10px;">
        <div>
          <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 5px;">
            <strong style="font-size: 16px;">${review.user?.name || 'Anonymous'}</strong>
            ${review.verified ? '<span style="background: #27ae60; color: white; padding: 2px 8px; border-radius: 4px; font-size: 12px;"><i class="fas fa-check-circle"></i> Verified Purchase</span>' : ''}
          </div>
          <div style="color: #f39c12; margin-bottom: 5px;">
            ${'★'.repeat(review.rating)}${'☆'.repeat(5 - review.rating)}
          </div>
        </div>
        <span style="color: #999; font-size: 14px;">${new Date(review.createdAt).toLocaleDateString()}</span>
      </div>
      <h4 style="margin-bottom: 10px; font-size: 16px;">${review.title}</h4>
      <p style="color: #666; line-height: 1.6; margin-bottom: 15px;">${review.comment}</p>
      <div style="display: flex; gap: 15px; align-items: center;">
        <button class="helpful-btn" data-review-id="${review._id}" style="background: none; border: 1px solid #ddd; padding: 8px 15px; border-radius: 6px; cursor: pointer; transition: all 0.3s ease;">
          <i class="far fa-thumbs-up"></i> Helpful (${review.helpful || 0})
        </button>
      </div>
    </div>
  `).join('');

  reviewsContainer.innerHTML = reviewsHTML;

  // Add event listeners for helpful buttons
  document.querySelectorAll('.helpful-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const reviewId = e.currentTarget.dataset.reviewId;
      markReviewHelpful(reviewId);
    });
  });
}

function createReviewsContainer() {
  const reviewsTab = document.getElementById('reviewsContent');
  if (!reviewsTab) return null;

  const container = document.createElement('div');
  container.id = 'reviewsList';
  reviewsTab.appendChild(container);
  return container;
}

function createReviewsTab() {
  const tabsContainer = document.querySelector('.tab-buttons');
  if (!tabsContainer) return;

  // Add reviews tab button
  const reviewsTabBtn = document.createElement('button');
  reviewsTabBtn.className = 'tab-btn';
  reviewsTabBtn.setAttribute('data-tab', 'reviews');
  reviewsTabBtn.innerHTML = '<i class="fas fa-star"></i><span>Reviews</span>';
  tabsContainer.appendChild(reviewsTabBtn);

  // Add reviews content
  const contentContainer = document.querySelector('.tab-content');
  if (contentContainer) {
    const reviewsContent = document.createElement('div');
    reviewsContent.id = 'reviewsContent';
    reviewsContent.className = 'tab-pane';
    reviewsContent.innerHTML = `
      <div id="reviewForm"></div>
      <div id="reviewsList"></div>
    `;
    contentContainer.appendChild(reviewsContent);
  }
}

// Setup review form
function setupReviewForm() {
  const token = localStorage.getItem('techbuildToken');
  if (!token) return;

  const formContainer = document.getElementById('reviewForm');
  if (!formContainer) return;

  formContainer.innerHTML = `
    <div style="background: #f8f9fa; padding: 25px; border-radius: 12px; margin-bottom: 30px;">
      <h3 style="margin-bottom: 20px;"><i class="fas fa-edit"></i> Write a Review</h3>
      <form id="submitReviewForm">
        <div style="margin-bottom: 15px;">
          <label style="display: block; margin-bottom: 8px; font-weight: 600;">Rating *</label>
          <div class="rating-input" style="display: flex; gap: 5px;">
            ${[5,4,3,2,1].map(rating => `
              <input type="radio" name="rating" value="${rating}" id="rating${rating}" required style="display: none;">
              <label for="rating${rating}" class="star-label" style="font-size: 32px; color: #ddd; cursor: pointer; transition: color 0.2s;">★</label>
            `).join('')}
          </div>
        </div>
        <div style="margin-bottom: 15px;">
          <label style="display: block; margin-bottom: 8px; font-weight: 600;">Title *</label>
          <input type="text" name="title" required maxlength="100" style="width: 100%; padding: 12px; border: 2px solid #e0e0e0; border-radius: 8px; font-size: 14px;" placeholder="Sum up your experience">
        </div>
        <div style="margin-bottom: 15px;">
          <label style="display: block; margin-bottom: 8px; font-weight: 600;">Review *</label>
          <textarea name="comment" required maxlength="1000" rows="5" style="width: 100%; padding: 12px; border: 2px solid #e0e0e0; border-radius: 8px; font-size: 14px; resize: vertical;" placeholder="Share your thoughts about this product"></textarea>
        </div>
        <button type="submit" style="padding: 12px 30px; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; border: none; border-radius: 8px; font-weight: 600; cursor: pointer; transition: all 0.3s ease;">
          <i class="fas fa-paper-plane"></i> Submit Review
        </button>
      </form>
    </div>
  `;

  // Setup star rating
  const starLabels = formContainer.querySelectorAll('.star-label');
  starLabels.forEach((label, index) => {
    label.addEventListener('click', () => {
      starLabels.forEach((l, i) => {
        l.style.color = i >= index ? '#f39c12' : '#ddd';
      });
    });
  });

  // Handle form submission
  document.getElementById('submitReviewForm').addEventListener('submit', submitReview);
}

async function submitReview(e) {
  e.preventDefault();
  
  const token = localStorage.getItem('techbuildToken');
  if (!token) {
    alert('Please login to submit a review');
    return;
  }

  const formData = new FormData(e.target);
  const productId = getProductIdFromUrl();

  const reviewData = {
    productId,
    rating: parseInt(formData.get('rating')),
    title: formData.get('title'),
    comment: formData.get('comment')
  };

  try {
    const response = await fetch(REVIEWS_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(reviewData)
    });

    const data = await response.json();

    if (response.ok) {
      showToast('Review submitted successfully!', 'success');
      e.target.reset();
      loadProductReviews(productId);
    } else {
      showToast(data.message || 'Failed to submit review', 'error');
    }
  } catch (error) {
    console.error('Error submitting review:', error);
    showToast('Failed to submit review', 'error');
  }
}

async function markReviewHelpful(reviewId) {
  const token = localStorage.getItem('techbuildToken');
  if (!token) {
    if (window.toast) {
      window.toast.show('Please login to mark reviews as helpful', 'warning');
    } else {
      alert('Please login to mark reviews as helpful');
    }
    return;
  }

  try {
    const response = await fetch(`${REVIEWS_API_URL}/${reviewId}/helpful`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    if (response.ok) {
      const data = await response.json();
      const productId = getProductIdFromUrl();
      loadProductReviews(productId);
      if (window.toast) {
        window.toast.show('Thanks for your feedback!', 'success');
      }
    }
  } catch (error) {
    console.error('Error marking review as helpful:', error);
  }
}

// Setup Q&A Section
function setupQASection() {
  const qaSection = document.getElementById('qaSection');
  const askQuestionBtn = document.querySelector('.btn-ask-question');
  
  if (!qaSection) return;
  
  // Sample Q&A data (can be loaded from API later)
  const sampleQA = [
    {
      question: "Is this product compatible with my system?",
      answer: "This product is compatible with most modern systems. Please check the specifications tab for detailed compatibility information.",
      askedBy: "John D.",
      answeredBy: "TechBuild Support",
      date: new Date().toLocaleDateString(),
      helpful: 15
    },
    {
      question: "What is the warranty period?",
      answer: "This product comes with a 2-year manufacturer warranty covering defects and malfunctions under normal use.",
      askedBy: "Sarah M.",
      answeredBy: "TechBuild Support",
      date: new Date().toLocaleDateString(),
      helpful: 23
    },
    {
      question: "Do you offer installation support?",
      answer: "Yes! We provide free installation guides and 24/7 technical support. You can also schedule a remote assistance session with our experts.",
      askedBy: "Mike R.",
      answeredBy: "TechBuild Support",
      date: new Date().toLocaleDateString(),
      helpful: 31
    }
  ];
  
  // Render Q&A
  qaSection.innerHTML = `
    <div class="qa-list">
      ${sampleQA.map(qa => `
        <div class="qa-item" style="border: 1px solid #e0e0e0; border-radius: 12px; padding: 20px; margin-bottom: 20px; background: white;">
          <div class="question" style="margin-bottom: 15px;">
            <div style="display: flex; align-items: start; gap: 10px; margin-bottom: 10px;">
              <i class="fas fa-question-circle" style="color: #0A84FF; font-size: 20px; margin-top: 2px;"></i>
              <div style="flex: 1;">
                <h4 style="font-size: 16px; margin-bottom: 5px; color: #1F1F1F;">${qa.question}</h4>
                <p style="font-size: 13px; color: #999;">Asked by ${qa.askedBy} on ${qa.date}</p>
              </div>
            </div>
          </div>
          <div class="answer" style="background: #f8f9fa; border-left: 3px solid #27ae60; padding: 15px; border-radius: 8px; margin-left: 30px;">
            <div style="display: flex; align-items: start; gap: 10px;">
              <i class="fas fa-check-circle" style="color: #27ae60; font-size: 18px; margin-top: 2px;"></i>
              <div style="flex: 1;">
                <p style="color: #555; line-height: 1.6; margin-bottom: 8px;">${qa.answer}</p>
                <p style="font-size: 13px; color: #999;">
                  <strong style="color: #27ae60;">✓ ${qa.answeredBy}</strong> | ${qa.date}
                </p>
              </div>
            </div>
          </div>
          <div class="qa-actions" style="margin-top: 15px; padding-top: 15px; border-top: 1px solid #f0f0f0; display: flex; gap: 15px; align-items: center;">
            <button class="helpful-qa-btn" style="background: none; border: 1px solid #ddd; padding: 8px 15px; border-radius: 6px; cursor: pointer; transition: all 0.3s ease; font-size: 14px;">
              <i class="far fa-thumbs-up"></i> Helpful (${qa.helpful})
            </button>
            <button class="share-qa-btn" style="background: none; border: 1px solid #ddd; padding: 8px 15px; border-radius: 6px; cursor: pointer; transition: all 0.3s ease; font-size: 14px;">
              <i class="fas fa-share"></i> Share
            </button>
          </div>
        </div>
      `).join('')}
    </div>
  `;
  
  // Setup Ask Question button
  if (askQuestionBtn) {
    askQuestionBtn.addEventListener('click', () => {
      showAskQuestionModal();
    });
  }
}

function showAskQuestionModal() {
  const modal = document.createElement('div');
  modal.className = 'ask-question-modal';
  modal.innerHTML = `
    <div class="modal-overlay" style="position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.5); z-index: 9999; display: flex; align-items: center; justify-content: center;">
      <div class="modal-content" style="background: white; border-radius: 16px; padding: 30px; max-width: 500px; width: 90%; max-height: 80vh; overflow-y: auto;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
          <h3 style="font-size: 20px; color: #1F1F1F;">Ask a Question</h3>
          <button class="close-modal" style="background: none; border: none; font-size: 24px; cursor: pointer; color: #999;">×</button>
        </div>
        <form id="askQuestionForm">
          <div style="margin-bottom: 20px;">
            <label style="display: block; margin-bottom: 8px; font-weight: 600; color: #333;">Your Question</label>
            <textarea 
              name="question" 
              required 
              rows="4" 
              placeholder="What would you like to know about this product?"
              style="width: 100%; padding: 12px; border: 1px solid #ddd; border-radius: 8px; font-size: 14px; resize: vertical;"
            ></textarea>
          </div>
          <div style="margin-bottom: 20px;">
            <label style="display: block; margin-bottom: 8px; font-weight: 600; color: #333;">Your Name</label>
            <input 
              type="text" 
              name="name" 
              required 
              placeholder="Enter your name"
              style="width: 100%; padding: 12px; border: 1px solid #ddd; border-radius: 8px; font-size: 14px;"
            />
          </div>
          <div style="margin-bottom: 20px;">
            <label style="display: block; margin-bottom: 8px; font-weight: 600; color: #333;">Your Email</label>
            <input 
              type="email" 
              name="email" 
              required 
              placeholder="Enter your email"
              style="width: 100%; padding: 12px; border: 1px solid #ddd; border-radius: 8px; font-size: 14px;"
            />
          </div>
          <button 
            type="submit" 
            style="width: 100%; padding: 14px; background: #0A84FF; color: white; border: none; border-radius: 8px; font-size: 16px; font-weight: 600; cursor: pointer; transition: all 0.3s ease;"
          >
            Submit Question
          </button>
        </form>
      </div>
    </div>
  `;
  
  document.body.appendChild(modal);
  
  // Close modal functionality
  modal.querySelector('.close-modal').addEventListener('click', () => {
    modal.remove();
  });
  
  modal.querySelector('.modal-overlay').addEventListener('click', (e) => {
    if (e.target === modal.querySelector('.modal-overlay')) {
      modal.remove();
    }
  });
  
  // Handle form submission
  modal.querySelector('#askQuestionForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const question = formData.get('question');
    
    if (window.toast) {
      window.toast.show('Your question has been submitted! We\'ll answer soon.', 'success');
    } else {
      alert('Your question has been submitted!');
    }
    modal.remove();
  });
}

// Setup Support Section
function setupSupportSection() {
  const supportBtns = document.querySelectorAll('.support-btn');
  
  supportBtns.forEach((btn, index) => {
    btn.addEventListener('click', () => {
      const actions = [
        () => {
          if (window.toast) {
            window.toast.show('Downloads section coming soon!', 'info');
          }
        },
        () => {
          if (window.toast) {
            window.toast.show('Installation guide will be available shortly!', 'info');
          }
        },
        () => {
          // Redirect to contact page
          window.location.href = '../html/contact.html';
        }
      ];
      actions[index]();
    });
  });
}

function showToast(message, type = 'info') {
  const toast = document.createElement('div');
  toast.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    padding: 15px 25px;
    background: ${type === 'success' ? '#27ae60' : type === 'error' ? '#e74c3c' : '#3498db'};
    color: white;
    border-radius: 8px;
    box-shadow: 0 4px 12px rgba(0,0,0,0.2);
    z-index: 10000;
    font-weight: 600;
    animation: slideInRight 0.3s ease;
  `;
  toast.textContent = message;
  document.body.appendChild(toast);

  setTimeout(() => {
    toast.style.animation = 'slideOutRight 0.3s ease';
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

// Helper function to get product ID (reuse from product-details.js)
function getProductIdFromUrl() {
  const urlParams = new URLSearchParams(window.location.search);
  return urlParams.get('id');
}
