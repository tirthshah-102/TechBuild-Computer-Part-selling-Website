/* ===== 🤖 AMAZON-STYLE INTELLIGENT CHATBOT WITH PC BUILDER ===== */

class TechBuildChatbot {
  constructor() {
    this.conversationHistory = [];
    this.currentContext = null;
    this.pcBuilderMode = false;
    this.pcBuilderState = {
      step: 0,
      budget: null,
      usage: null,
      preferences: {},
      recommendations: []
    };
    
    // Check for PC Builder mode from URL
    this.checkPCBuilderMode();
    
    // Knowledge Base
    this.knowledgeBase = {
      // Product Information - ONLY from TechBuild website
      products: {
        keywords: ['show products', 'list products', 'what do you have', 'what products'],
        responses: [
          "I can show you products available on our TechBuild website! Just tell me what you're looking for - GPU, CPU, RAM, SSD, or Motherboard, and I'll fetch real-time availability from our inventory.",
          "All products I show are from our TechBuild store only. We have detailed specifications and competitive pricing. What specific component are you looking for - GPU, CPU, RAM, SSD, or Motherboard?",
          "I'll show you products currently in stock on TechBuild! Tell me which component you need - Graphics Card, Processor, Memory, Storage, or Motherboard?"
        ]
      },
      
      // Shipping & Delivery
      shipping: {
        keywords: ['shipping', 'delivery', 'ship', 'deliver', 'when', 'arrive', 'tracking', 'freight'],
        responses: [
          "We offer FREE shipping on all orders! Typically, orders are delivered within 3-5 business days. You'll receive a tracking number once your order ships.",
          "Standard delivery takes 3-5 business days. Express delivery (1-2 days) is available for an additional fee. Would you like to place an order?",
          "Once shipped, you can track your order using the tracking number sent to your email. Need help with an existing order?"
        ]
      },
      
      // Returns & Warranty
      warranty: {
        keywords: ['warranty', 'return', 'refund', 'replace', 'defect', 'broken', 'faulty', 'rma'],
        responses: [
          "All our products come with manufacturer warranty (typically 1-3 years). We also offer a 30-day return policy for unused items in original packaging.",
          "If you receive a defective product, we'll replace it or provide a full refund within 30 days. Contact our support team for assistance.",
          "Warranty periods vary by product. Check the product details page for specific warranty information. Need help with a warranty claim?"
        ]
      },
      
      // Payment
      payment: {
        keywords: ['payment', 'pay', 'credit', 'debit', 'card', 'cod', 'cash', 'online', 'upi', 'wallet'],
        responses: [
          "We accept multiple payment methods including Cash on Delivery (COD), Credit/Debit Cards, UPI, and Digital Wallets. All transactions are secure and encrypted.",
          "Currently, Cash on Delivery is available! Other payment methods (cards, UPI) are coming soon. Which payment method do you prefer?",
          "Your payment information is 100% secure with bank-level encryption. We never store your card details."
        ]
      },
      
      // Account & Orders
      account: {
        keywords: ['account', 'login', 'register', 'sign up', 'password', 'forgot', 'order', 'history', 'track'],
        responses: [
          "You can create an account easily by clicking 'Register' in the top menu. It only takes a minute! Registered users get exclusive discounts.",
          "Track your orders anytime by logging into your account and visiting the 'My Orders' section. Each order has detailed tracking information.",
          "Forgot your password? No problem! Use the 'Forgot Password' link on the login page to reset it via email."
        ]
      },
      
      // Technical Support
      technical: {
        keywords: ['help', 'support', 'problem', 'issue', 'error', 'not working', 'compatibility', 'install'],
        responses: [
          "I'm here to help! Please describe your issue and I'll do my best to assist you. For complex technical issues, our support team is available 24/7.",
          "Having compatibility issues? Check our product specifications or contact our technical team for personalized recommendations.",
          "Need installation help? We provide detailed guides and videos for most products. I can also connect you with our support team."
        ]
      },
      
      // Discounts & Offers
      discounts: {
        keywords: ['discount', 'offer', 'sale', 'coupon', 'promo', 'deal', 'cheap'],
        responses: [
          "We regularly run special promotions! Check our homepage for current deals. Sign up for our newsletter to get exclusive discount codes.",
          "First-time buyers get 10% off on orders above ₹16,000. Use code WELCOME10 at checkout!",
          "Looking for deals? Browse our special offers section or add products to your wishlist to get price drop notifications."
        ]
      },
      
      // Store Information
      store: {
        keywords: ['store', 'location', 'address', 'contact', 'phone', 'email', 'hours'],
        responses: [
          "We're an online store serving customers nationwide. You can contact us at support@techbuild.com or through the contact form on our website.",
          "Our customer support is available 24/7 via chat, email, or phone. How can I assist you today?",
          "Visit our Contact page for more ways to reach us. We typically respond within 24 hours!"
        ]
      }
    };
    
    // PC Builder budget recommendations
    this.pcBuilderBudgets = {
      budget: {
        range: '₹40,000-₹65,000',
        description: 'Perfect for basic tasks, web browsing, and light gaming',
        specs: {
          cpu: 'AMD Ryzen 5 5600G / Intel i3-12100',
          gpu: 'Integrated Graphics / GTX 1650',
          ram: '8GB DDR4',
          storage: '256GB NVMe SSD',
          motherboard: 'B450 / H610',
          psu: '450W 80+ Bronze'
        }
      },
      midRange: {
        range: '₹65,000-₹1,25,000',
        description: '1080p gaming, content creation, and multitasking',
        specs: {
          cpu: 'AMD Ryzen 5 5600X / Intel i5-12400F',
          gpu: 'RTX 3060 / RX 6600 XT',
          ram: '16GB DDR4',
          storage: '500GB NVMe SSD + 1TB HDD',
          motherboard: 'B550 / B660',
          psu: '650W 80+ Gold'
        }
      },
      highEnd: {
        range: '₹1,25,000-₹2,00,000',
        description: '1440p gaming, video editing, and professional work',
        specs: {
          cpu: 'AMD Ryzen 7 5800X3D / Intel i7-12700K',
          gpu: 'RTX 3070 Ti / RX 6800 XT',
          ram: '32GB DDR4',
          storage: '1TB NVMe SSD + 2TB HDD',
          motherboard: 'X570 / Z690',
          psu: '750W 80+ Gold'
        }
      },
      enthusiast: {
        range: '₹2,00,000+',
        description: '4K gaming, 3D rendering, and extreme performance',
        specs: {
          cpu: 'AMD Ryzen 9 5950X / Intel i9-12900K',
          gpu: 'RTX 4080 / RX 7900 XTX',
          ram: '64GB DDR5',
          storage: '2TB NVMe Gen4 SSD + 4TB HDD',
          motherboard: 'X570S / Z790',
          psu: '1000W 80+ Platinum'
        }
      }
    };
    
    this.init();
  }
  
  init() {
    const chatBtn = document.querySelector('.chat-btn');
    const chatWidget = document.querySelector('.chat-widget');
    const chatClose = document.querySelector('.chat-close');
    const chatSendBtn = document.querySelector('.chat-send');
    const chatInput = document.querySelector('.chat-input-field');
    
    if (chatBtn) {
      chatBtn.addEventListener('click', () => this.openChat());
    }
    
    if (chatClose) {
      chatClose.addEventListener('click', () => this.closeChat());
    }
    
    if (chatSendBtn) {
      chatSendBtn.addEventListener('click', () => this.sendMessage());
    }
    
    if (chatInput) {
      chatInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
          this.sendMessage();
        }
      });
    }
    
    // Auto-open chat if URL parameter is present
    if (this.pcBuilderMode || new URLSearchParams(window.location.search).get('openChat') === 'true') {
      setTimeout(() => this.openChat(), 500);
    }
  }
  
  checkPCBuilderMode() {
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('mode') === 'pcbuilder') {
      this.pcBuilderMode = true;
    }
  }
  
  openChat() {
    const chatWidget = document.querySelector('.chat-widget');
    const chatBody = document.querySelector('.chat-body');
    
    if (chatWidget) {
      chatWidget.classList.add('active');
      
      // Clear previous messages
      if (chatBody) {
        chatBody.innerHTML = '';
      }
      
      // Start conversation based on mode
      if (this.pcBuilderMode) {
        this.startPCBuilderConversation();
      } else {
        this.showWelcomeMessage();
      }
    }
  }
  
  closeChat() {
    const chatWidget = document.querySelector('.chat-widget');
    if (chatWidget) {
      chatWidget.classList.remove('active');
    }
    
    // Reset PC builder state
    this.pcBuilderState = {
      step: 0,
      budget: null,
      usage: null,
      preferences: {},
      recommendations: []
    };
  }
  
  showWelcomeMessage() {
    const welcomeHTML = `
      <div class="welcome-message">
        <div class="bot-icon">🤖</div>
        <h4>Welcome to TechBuild Support!</h4>
        <p>I'm your AI assistant. How can I help you today?</p>
      </div>
    `;
    
    const chatBody = document.querySelector('.chat-body');
    if (chatBody) {
      chatBody.innerHTML = welcomeHTML;
      this.showQuickReplies([
        { text: '🛍️ Browse Products', action: 'products' },
        { text: '🚚 Shipping Info', action: 'shipping' },
        { text: '💰 Discounts', action: 'discounts' },
        { text: '🖥️ Build a PC', action: 'pcbuilder' }
      ]);
    }
  }
  
  startPCBuilderConversation() {
    const welcomeMessage = {
      text: "👋 Hi! I'm your PC Building Assistant. I'll help you build the perfect PC based on your needs and budget. Let's get started!",
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    
    this.addBotMessage(welcomeMessage.text);
    
    setTimeout(() => {
      this.askBudget();
    }, 1000);
  }
  
  askBudget() {
    const message = "💰 What's your budget for the PC build?";
    this.addBotMessage(message);
    
    setTimeout(() => {
      this.showBudgetOptions();
    }, 500);
  }
  
  showBudgetOptions() {
    const budgetHTML = `
      <div class="budget-options">
        <div class="budget-option" data-budget="budget">
          <div class="budget-label">Budget Build</div>
          <div class="budget-amount">₹40,000-₹65,000</div>
        </div>
        <div class="budget-option" data-budget="midRange">
          <div class="budget-label">Mid-Range</div>
          <div class="budget-amount">₹65,000-₹1,25,000</div>
        </div>
        <div class="budget-option" data-budget="highEnd">
          <div class="budget-label">High-End</div>
          <div class="budget-amount">₹1,25,000-₹2,00,000</div>
        </div>
        <div class="budget-option" data-budget="enthusiast">
          <div class="budget-label">Enthusiast</div>
          <div class="budget-amount">₹2,00,000+</div>
        </div>
      </div>
    `;
    
    const chatBody = document.querySelector('.chat-body');
    if (chatBody) {
      chatBody.insertAdjacentHTML('beforeend', budgetHTML);
      chatBody.scrollTop = chatBody.scrollHeight;
      
      // Add click handlers
      document.querySelectorAll('.budget-option').forEach(option => {
        option.addEventListener('click', (e) => {
          const budget = e.currentTarget.dataset.budget;
          this.handleBudgetSelection(budget);
        });
      });
    }
  }
  
  handleBudgetSelection(budget) {
    this.pcBuilderState.budget = budget;
    this.pcBuilderState.step = 1;
    
    // Remove budget options
    const budgetOptions = document.querySelector('.budget-options');
    if (budgetOptions) {
      budgetOptions.remove();
    }
    
    // Add user message
    const budgetInfo = this.pcBuilderBudgets[budget];
    this.addUserMessage(`I choose ${budgetInfo.range} budget`);
    
    setTimeout(() => {
      this.askUsage();
    }, 1000);
  }
  
  askUsage() {
    const message = "🎮 What will you primarily use this PC for?";
    this.addBotMessage(message);
    
    setTimeout(() => {
      this.showQuickReplies([
        { text: '🎮 Gaming', action: 'gaming' },
        { text: '💼 Work & Productivity', action: 'work' },
        { text: '🎬 Content Creation', action: 'creation' },
        { text: '🌐 General Use', action: 'general' }
      ]);
    }, 500);
  }
  
  handleUsageSelection(usage) {
    this.pcBuilderState.usage = usage;
    this.pcBuilderState.step = 2;
    
    setTimeout(() => {
      this.generateRecommendations();
    }, 1000);
  }
  
  generateRecommendations() {
    const { budget, usage } = this.pcBuilderState;
    const budgetInfo = this.pcBuilderBudgets[budget];
    
    const message = `✅ Perfect! Based on your ${budgetInfo.range} budget for ${usage}, here's my recommendation:`;
    this.addBotMessage(message);
    
    setTimeout(() => {
      this.showPCBuildCard(budgetInfo);
    }, 1000);
  }
  
  showPCBuildCard(budgetInfo) {
    const cardHTML = `
      <div class="pc-builder-card">
        <h4>💻 Recommended Build: ${budgetInfo.range}</h4>
        <p><strong>Description:</strong> ${budgetInfo.description}</p>
        <div style="margin-top: 12px;">
          <p><strong>🔧 Specifications:</strong></p>
          <p>• <strong>CPU:</strong> ${budgetInfo.specs.cpu}</p>
          <p>• <strong>GPU:</strong> ${budgetInfo.specs.gpu}</p>
          <p>• <strong>RAM:</strong> ${budgetInfo.specs.ram}</p>
          <p>• <strong>Storage:</strong> ${budgetInfo.specs.storage}</p>
          <p>• <strong>Motherboard:</strong> ${budgetInfo.specs.motherboard}</p>
          <p>• <strong>PSU:</strong> ${budgetInfo.specs.psu}</p>
        </div>
        <div class="price">💰 Budget: ${budgetInfo.range}</div>
      </div>
    `;
    
    const chatBody = document.querySelector('.chat-body');
    if (chatBody) {
      chatBody.insertAdjacentHTML('beforeend', cardHTML);
      chatBody.scrollTop = chatBody.scrollHeight;
    }
    
    setTimeout(() => {
      this.addBotMessage("Would you like to browse our products to find these components?");
      this.showQuickReplies([
        { text: '🛍️ Browse Products', action: 'browseProducts' },
        { text: '📧 Email This Build', action: 'emailBuild' },
        { text: '🔄 Start Over', action: 'restart' }
      ]);
    }, 1000);
  }
  
  showQuickReplies(replies) {
    const quickRepliesHTML = `
      <div class="quick-replies">
        ${replies.map(reply => `
          <button class="quick-reply-btn" data-action="${reply.action}">
            ${reply.text}
          </button>
        `).join('')}
      </div>
    `;
    
    const chatBody = document.querySelector('.chat-body');
    if (chatBody) {
      chatBody.insertAdjacentHTML('beforeend', quickRepliesHTML);
      chatBody.scrollTop = chatBody.scrollHeight;
      
      // Add click handlers
      document.querySelectorAll('.quick-reply-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
          const action = e.currentTarget.dataset.action;
          this.handleQuickReply(action, e.currentTarget.textContent);
        });
      });
    }
  }
  
  async handleQuickReply(action, text) {
    // Remove quick replies
    const quickReplies = document.querySelector('.quick-replies');
    if (quickReplies) {
      quickReplies.remove();
    }
    
    // Add user message
    this.addUserMessage(text);
    
    // Show typing indicator
    this.showTypingIndicator();
    
    // Handle action
    setTimeout(async () => {
      this.hideTypingIndicator();
      
      switch(action) {
        case 'products':
          await this.showFeaturedProducts();
          break;
        case 'shipping':
          this.showShippingInfo();
          break;
        case 'discounts':
          this.showDiscountsInfo();
          break;
        case 'pcbuilder':
          this.pcBuilderMode = true;
          this.startPCBuilderConversation();
          break;
        case 'gaming':
        case 'work':
        case 'creation':
        case 'general':
          this.handleUsageSelection(action);
          break;
        case 'browseProducts':
          window.open('products.html', '_blank');
          this.addBotMessage("Opening products page for you! You can find all components there.");
          break;
        case 'emailBuild':
          this.addBotMessage("To email this build, please contact us at support@techbuild.com with your requirements. Our team will send you a detailed quotation!");
          break;
        case 'restart':
          this.pcBuilderState = {
            step: 0,
            budget: null,
            usage: null,
            preferences: {},
            recommendations: []
          };
          this.askBudget();
          break;
        default:
          this.addBotMessage("How else can I assist you today?");
      }
    }, 800);
  }
  
  async showFeaturedProducts() {
    try {
      const response = await fetch('http://localhost:3000/api/products/featured/products');
      if (!response.ok) {
        // Fallback to all products if featured endpoint fails
        const allResponse = await fetch('http://localhost:3000/api/products');
        if (!allResponse.ok) throw new Error('Failed to fetch products');
        const allProducts = await allResponse.json();
        this.displayProductsInChat(allProducts.slice(0, 4));
        return;
      }
      const products = await response.json();
      this.displayProductsInChat(products.slice(0, 4));
    } catch (error) {
      console.error('Error fetching products:', error);
      this.addBotMessage("Here are our product categories:\n\n• 🎮 Graphics Cards (GPU)\n• 💻 Processors (CPU)\n• 🧠 RAM Memory\n• 💾 Storage (SSD/HDD)\n• 🔧 Motherboards\n\n<a href='products.html' target='_blank' style='color: #667eea; font-weight: 600;'>View All Products →</a>");
    }
  }
  
  displayProductsInChat(products) {
    if (!products || products.length === 0) {
      this.addBotMessage("No products available at the moment. Please check back later!");
      return;
    }
    
    let message = "✨ <strong>Featured Products from TechBuild:</strong>\n\n";
    
    products.forEach((product, index) => {
      const stockStatus = product.stock > 0 
        ? `✅ <span style="color: #10b981;">In Stock (${product.stock})</span>` 
        : `❌ <span style="color: #ef4444;">Out of Stock</span>`;
      
      message += `<div style="background: #f8fafc; padding: 12px; border-radius: 8px; margin: 8px 0; border-left: 3px solid #667eea;">\n`;
      message += `  <strong>${index + 1}. ${product.name}</strong>\n`;
      message += `  💰 <strong style="color: #667eea;">₹${product.price.toLocaleString()}</strong>\n`;
      message += `  ${stockStatus}\n`;
      message += `  <a href="product-details.html?id=${product._id}" style="color: #667eea; font-weight: 600;">View Details →</a>\n`;
      message += `</div>\n\n`;
    });
    
    message += `<a href="products.html" target="_blank" style="display: inline-block; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 10px 20px; border-radius: 6px; text-decoration: none; margin-top: 10px;">🛍️ Browse All Products</a>`;
    
    this.addBotMessage(message);
  }
  
  showShippingInfo() {
    const message = `📦 <strong>Shipping & Delivery Information:</strong>\n\n` +
      `✅ <strong>FREE Shipping</strong> on all orders across India!\n\n` +
      `⏱️ <strong>Delivery Time:</strong>\n` +
      `• Standard: 3-5 business days\n` +
      `• Express: 1-2 business days (extra charges apply)\n\n` +
      `📍 <strong>Tracking:</strong>\n` +
      `• Track your order anytime from the "My Orders" page\n` +
      `• Real-time updates via email & SMS\n\n` +
      `📦 <strong>Packaging:</strong>\n` +
      `• Secure anti-static packaging\n` +
      `• Bubble wrap & reinforced boxes\n` +
      `• Tamper-proof sealing\n\n` +
      `Need help with an order? <a href="orders.html" style="color: #667eea; font-weight: 600;">View My Orders →</a>`;
    
    this.addBotMessage(message);
  }
  
  showDiscountsInfo() {
    const message = `🎉 <strong>Current Offers & Discounts:</strong>\n\n` +
      `<div style="background: linear-gradient(135deg, #ffd89b 0%, #19547b 100%); padding: 15px; border-radius: 8px; color: white; margin: 10px 0;">\n` +
      `  <strong>🎁 WELCOME10</strong>\n` +
      `  Get 10% OFF on orders above ₹16,000\n` +
      `  <em>Valid for first-time users</em>\n` +
      `</div>\n\n` +
      `<div style="background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%); padding: 15px; border-radius: 8px; color: white; margin: 10px 0;">\n` +
      `  <strong>💎 SAVE20</strong>\n` +
      `  Get 20% OFF on orders above ₹50,000\n` +
      `  <em>Limited time offer</em>\n` +
      `</div>\n\n` +
      `💡 <strong>How to use:</strong>\n` +
      `1. Add products to cart\n` +
      `2. Go to checkout\n` +
      `3. Enter coupon code\n` +
      `4. Enjoy your discount!\n\n` +
      `<a href="checkout.html" style="color: #667eea; font-weight: 600;">Apply Coupon at Checkout →</a>`;
    
    this.addBotMessage(message);
  }
  
  async sendMessage() {
    const input = document.querySelector('.chat-input-field');
    if (!input) return;
    
    const message = input.value.trim();
    if (!message) return;
    
    // Add user message
    this.addUserMessage(message);
    input.value = '';
    
    // Show typing indicator
    this.showTypingIndicator();
    
    // Process message asynchronously to fetch real products
    setTimeout(async () => {
      this.hideTypingIndicator();
      const response = await this.getResponse(message);
      this.addBotMessage(response);
    }, 1500);
  }
  
  async getResponse(message) {
    const lowerMessage = message.toLowerCase();
    
    // Check for specific product queries from OUR website only
    const productKeywords = {
      'gpu': ['gpu', 'graphics card', 'graphics', 'rtx', 'gtx', 'radeon', 'video card'],
      'cpu': ['cpu', 'processor', 'ryzen', 'intel', 'core i5', 'core i7', 'core i9'],
      'ram': ['ram', 'memory', 'ddr4', 'ddr5'],
      'ssd': ['ssd', 'storage', 'hard drive', 'nvme'],
      'motherboard': ['motherboard', 'mobo', 'mainboard']
    };
    
    // Check if user is asking about our products
    for (const [category, keywords] of Object.entries(productKeywords)) {
      const hasKeyword = keywords.some(keyword => lowerMessage.includes(keyword));
      if (hasKeyword) {
        // Fetch real products from our website
        const products = await this.fetchOurProducts(category);
        if (products && products.length > 0) {
          return this.formatProductResponse(category, products);
        }
      }
    }
    
    // Check general knowledge base
    for (const [category, data] of Object.entries(this.knowledgeBase)) {
      const hasKeyword = data.keywords.some(keyword => lowerMessage.includes(keyword));
      if (hasKeyword) {
        const randomResponse = data.responses[Math.floor(Math.random() * data.responses.length)];
        return randomResponse;
      }
    }
    
    // Greetings
    if (this.isGreeting(lowerMessage)) {
      return "Hello! 👋 Welcome to TechBuild. How can I assist you today?";
    }
    
    // Thank you
    if (this.isThankYou(lowerMessage)) {
      return "You're welcome! Feel free to ask if you need anything else. Happy shopping! 🛍️";
    }
    
    // Default response
    return "I'm here to help! Could you please provide more details about what you're looking for? You can ask about products, shipping, payments, or our PC building service.";
  }
  
  async fetchOurProducts(category) {
    try {
      // Fetch products from OUR website's backend API only
      const response = await fetch(`http://localhost:3000/api/products/category/${category}`);
      if (!response.ok) {
        console.log('Fetching all products as fallback');
        // Fallback: fetch all products and filter by category
        const allResponse = await fetch('http://localhost:3000/api/products');
        if (!allResponse.ok) return null;
        const allProducts = await allResponse.json();
        // Filter by category name in product name
        return allProducts.filter(p => 
          p.name.toLowerCase().includes(category) || 
          p.category?.toLowerCase().includes(category)
        ).slice(0, 3); // Show top 3
      }
      const products = await response.json();
      return products.slice(0, 3); // Show top 3 products from our website
    } catch (error) {
      console.error('Error fetching our products:', error);
      return null;
    }
  }
  
  formatProductResponse(category, products) {
    let response = `Here are some ${category.toUpperCase()} products available on our TechBuild website:\n\n`;
    
    products.forEach((product, index) => {
      response += `${index + 1}. **${product.name}**\n`;
      response += `   💰 Price: ₹${product.price.toLocaleString()}\n`;
      if (product.stock > 0) {
        response += `   ✅ In Stock (${product.stock} available)\n`;
      } else {
        response += `   ❌ Out of Stock\n`;
      }
      response += `   <a href="product-details.html?id=${product._id}" style="color: #667eea; font-weight: 600;">View Details</a>\n\n`;
    });
    
    response += `\nView all products: <a href="products.html" target="_blank" style="color: #667eea; font-weight: 600;">Browse Our Catalog</a>`;
    
    return response;
  }
  
  isGreeting(message) {
    const greetings = ['hello', 'hi', 'hey', 'good morning', 'good afternoon', 'good evening'];
    return greetings.some(greeting => message.includes(greeting));
  }
  
  isThankYou(message) {
    const thanks = ['thank', 'thanks', 'appreciate'];
    return thanks.some(thank => message.includes(thank));
  }
  
  addUserMessage(text) {
    const messageHTML = `
      <div class="chat-message user">
        <div class="message-content">
          <p>${text}</p>
          <span class="message-time">${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
        </div>
        <div class="message-avatar">
          <i class="fas fa-user"></i>
        </div>
      </div>
    `;
    
    const chatBody = document.querySelector('.chat-body');
    if (chatBody) {
      chatBody.insertAdjacentHTML('beforeend', messageHTML);
      chatBody.scrollTop = chatBody.scrollHeight;
    }
  }
  
  addBotMessage(text) {
    const messageHTML = `
      <div class="chat-message bot">
        <div class="message-avatar">
          <i class="fas fa-robot"></i>
        </div>
        <div class="message-content">
          <p>${text}</p>
          <span class="message-time">${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
        </div>
      </div>
    `;
    
    const chatBody = document.querySelector('.chat-body');
    if (chatBody) {
      chatBody.insertAdjacentHTML('beforeend', messageHTML);
      chatBody.scrollTop = chatBody.scrollHeight;
    }
  }
  
  showTypingIndicator() {
    const typingHTML = `
      <div class="typing-indicator">
        <div class="message-avatar">
          <i class="fas fa-robot"></i>
        </div>
        <div class="typing-dots">
          <span></span>
          <span></span>
          <span></span>
        </div>
      </div>
    `;
    
    const chatBody = document.querySelector('.chat-body');
    if (chatBody) {
      chatBody.insertAdjacentHTML('beforeend', typingHTML);
      chatBody.scrollTop = chatBody.scrollHeight;
    }
  }
  
  hideTypingIndicator() {
    const typingIndicator = document.querySelector('.typing-indicator');
    if (typingIndicator) {
      typingIndicator.remove();
    }
  }
}

// Initialize chatbot when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  new TechBuildChatbot();
});
