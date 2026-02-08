# TechBuild - E-Commerce Platform

## 📋 Table of Contents
- [Overview](#overview)
- [Features](#features)
- [Technology Stack](#technology-stack)
- [Project Structure](#project-structure)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Configuration](#configuration)
- [Running the Application](#running-the-application)
- [API Documentation](#api-documentation)
- [Database Models](#database-models)
- [Frontend Pages](#frontend-pages)
- [Security Features](#security-features)
- [Testing](#testing)
- [Troubleshooting](#troubleshooting)
- [Contributing](#contributing)
- [License](#license)

---

## 🎯 Overview

**TechBuild** is a full-stack e-commerce platform designed for selling computer hardware and tech products. The platform provides a comprehensive online shopping experience with user authentication, product management, order processing, payment integration, and an admin dashboard for managing the entire system.

### Key Highlights
- 🛒 Complete e-commerce functionality
- 👤 User authentication and authorization
- 📦 Product catalog with advanced search and filtering
- 💳 Secure checkout and order management
- 📊 Admin dashboard for product and order management
- ⭐ Product reviews and ratings
- ❤️ Wishlist functionality
- 🎟️ Coupon/discount system
- 📧 Email notifications
- 🔔 Stock alert system
- 💬 Chatbot integration
- 🔄 Real-time updates with Socket.io

---

## ✨ Features

### Customer Features
- **User Authentication**
  - Registration and Login
  - JWT-based authentication
  - Password reset functionality
  - Email verification
  
- **Product Browsing**
  - Browse products by categories
  - Advanced search functionality
  - Product filtering and sorting
  - Quick view modal
  - Product comparison tool
  - Recently viewed products
  
- **Shopping Cart**
  - Add/remove items
  - Update quantities
  - Real-time price calculation
  - Cart persistence
  
- **Checkout Process**
  - Multiple payment options
  - Order summary
  - Coupon code application
  - Address management
  
- **Order Management**
  - Order history
  - Order tracking
  - Order details view
  - Order status updates
  
- **Wishlist**
  - Save favorite products
  - Move items to cart
  - Wishlist sharing
  
- **Reviews & Ratings**
  - Write product reviews
  - Rate products
  - View customer feedback
  
- **User Dashboard**
  - Profile management
  - Settings management
  - Change password
  - View order history

### Admin Features
- **Dashboard**
  - Sales analytics
  - Order statistics
  - Revenue tracking
  - User metrics
  
- **Product Management**
  - Add/Edit/Delete products
  - Product image upload
  - Inventory management
  - Stock alerts
  
- **Order Management**
  - View all orders
  - Update order status
  - Order details tracking
  - Order item status management
  
- **User Management**
  - View all users
  - User role management
  - User activity monitoring
  
- **Coupon Management**
  - Create discount coupons
  - Set expiry dates
  - Usage tracking

---

## 🛠️ Technology Stack

### Backend
- **Runtime:** Node.js
- **Framework:** Express.js v5.1.0
- **Database:** MongoDB with Mongoose ODM v8.18.1
- **Authentication:** JWT (jsonwebtoken v9.0.2)
- **Password Hashing:** bcrypt v6.0.0 / bcryptjs v3.0.2
- **Real-time Communication:** Socket.io v4.8.1
- **Email Service:** Nodemailer v6.10.1
- **File Upload:** Multer v2.0.2
- **Security:** 
  - Helmet.js v7.2.0
  - Express Rate Limit v7.5.1
  - CORS v2.8.5
- **Environment Variables:** dotenv v17.2.2
- **HTTP Client:** Axios v1.12.2

### Frontend
- **Core:** HTML5, CSS3, JavaScript (ES6+)
- **Styling:** Custom CSS with responsive design
- **Real-time Features:** Socket.io Client v4.8.1
- **HTTP Requests:** Fetch API / Axios

### Development Tools
- **Process Manager:** Nodemon v3.1.10
- **Version Control:** Git

---

## 📁 Project Structure

```
TechBuild/
│
├── Backend/
│   ├── config/
│   │   ├── db.js                    # MongoDB connection configuration
│   │   └── email.js                 # Email service configuration
│   │
│   ├── controllers/
│   │   ├── adminController.js       # Admin operations logic
│   │   ├── orderController.js       # Order management logic
│   │   └── productController.js     # Product management logic
│   │
│   ├── middleware/
│   │   ├── auth.js                  # Authentication middleware
│   │   └── upload.js                # File upload middleware
│   │
│   ├── models/
│   │   ├── coupon.js                # Coupon schema
│   │   ├── order.js                 # Order schema
│   │   ├── product.js               # Product schema
│   │   ├── review.js                # Review schema
│   │   ├── stockAlert.js            # Stock alert schema
│   │   ├── user.js                  # User schema
│   │   └── wishlist.js              # Wishlist schema
│   │
│   ├── routes/
│   │   ├── admin.js                 # Admin routes
│   │   ├── auth.js                  # Authentication routes
│   │   ├── couponRoutes.js          # Coupon routes
│   │   ├── orderRoutes.js           # Order routes
│   │   ├── productRoutes.js         # Product routes
│   │   ├── reviewRoutes.js          # Review routes
│   │   ├── stockAlertRoutes.js      # Stock alert routes
│   │   └── wishlistRoutes.js        # Wishlist routes
│   │
│   ├── scripts/
│   │   └── syncOrderItemStatus.js   # Order status sync utility
│   │
│   ├── uploads/                     # Uploaded files directory
│   ├── package.json                 # Backend dependencies
│   └── server.js                    # Main server file
│
├── Frontend/
│   ├── html/
│   │   ├── home.html               # Homepage
│   │   ├── login.html              # Login page
│   │   ├── register.html           # Registration page
│   │   ├── products.html           # Products listing
│   │   ├── product-details.html    # Product details view
│   │   ├── cart.html               # Shopping cart
│   │   ├── checkout.html           # Checkout page
│   │   ├── orders.html             # Order history
│   │   ├── order-details.html      # Order details view
│   │   ├── order-confirmation.html # Order confirmation
│   │   ├── wishlist.html           # Wishlist page
│   │   ├── compare.html            # Product comparison
│   │   ├── dashboard.html          # User dashboard
│   │   ├── settings.html           # User settings
│   │   ├── change-password.html    # Change password
│   │   ├── forgot-password.html    # Forgot password
│   │   ├── reset-password.html     # Reset password
│   │   ├── about.html              # About page
│   │   ├── contact.html            # Contact page
│   │   ├── admin-dashboard.html    # Admin dashboard
│   │   ├── admin-products.html     # Admin product management
│   │   ├── admin-orders.html       # Admin order management
│   │   └── admin-users.html        # Admin user management
│   │
│   ├── css/
│   │   ├── home.css                # Homepage styles
│   │   ├── login.css               # Login page styles
│   │   ├── register.css            # Registration styles
│   │   ├── products.css            # Product listing styles
│   │   ├── product-details.css     # Product details styles
│   │   ├── cart.css                # Cart styles
│   │   ├── checkout.css            # Checkout styles
│   │   ├── orders.css              # Order history styles
│   │   ├── order-details.css       # Order details styles
│   │   ├── order-confirmation.css  # Order confirmation styles
│   │   ├── dashboard.css           # User dashboard styles
│   │   ├── settings.css            # Settings styles
│   │   ├── change-password.css     # Change password styles
│   │   ├── forgot-password.css     # Forgot password styles
│   │   ├── contact.css             # Contact page styles
│   │   ├── about.css               # About page styles
│   │   ├── advanced-search.css     # Advanced search styles
│   │   ├── quick-view.css          # Quick view modal styles
│   │   ├── chatbot.css             # Chatbot styles
│   │   ├── admin-dashboard.css     # Admin dashboard styles
│   │   ├── admin-products.css      # Admin products styles
│   │   ├── admin-orders.css        # Admin orders styles
│   │   ├── admin-users.css         # Admin users styles
│   │   ├── mobile-header.css       # Mobile header styles
│   │   └── mobile-responsive.css   # Mobile responsive styles
│   │
│   └── js/
│       ├── home.js                 # Homepage functionality
│       ├── login.js                # Login functionality
│       ├── register.js             # Registration functionality
│       ├── products.js             # Product listing functionality
│       ├── product-details.js      # Product details functionality
│       ├── cart.js                 # Cart functionality
│       ├── checkout.js             # Checkout functionality
│       ├── orders.js               # Order history functionality
│       ├── order-details.js        # Order details functionality
│       ├── order-confirmation.js   # Order confirmation functionality
│       ├── dashboard.js            # User dashboard functionality
│       ├── settings.js             # Settings functionality
│       ├── change-password.js      # Change password functionality
│       ├── forgot-password.js      # Forgot password functionality
│       ├── reset-password.js       # Reset password functionality
│       ├── contact.js              # Contact functionality
│       ├── compare.js              # Product comparison functionality
│       ├── admin-dashboard.js      # Admin dashboard functionality
│       ├── admin-products.js       # Admin products functionality
│       ├── admin-orders.js         # Admin orders functionality
│       ├── admin-users.js          # Admin users functionality
│       ├── auth-header.js          # Authentication header
│       ├── chatbot.js              # Chatbot functionality
│       ├── chatbot-amazon.js       # Amazon chatbot integration
│       ├── quick-view.js           # Quick view modal
│       ├── advanced-search.js      # Advanced search
│       ├── recently-viewed.js      # Recently viewed products
│       ├── product-reviews-wishlist.js # Reviews & wishlist
│       ├── mobile-nav.js           # Mobile navigation
│       ├── clear-auth.js           # Clear authentication
│       ├── duplicate-cleanup.js    # Cleanup duplicates
│       └── manage-products.js      # Product management
│
└── img/                            # Product images and assets
    ├── GPU/                        # GPU product images
    ├── Ram/                        # RAM product images
    └── SSD/                        # SSD product images
```

---

## 📋 Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (v14.0.0 or higher)
- **npm** (v6.0.0 or higher) or **yarn**
- **MongoDB** (v4.0 or higher)
  - Local installation OR
  - MongoDB Atlas account (cloud database)
- **Git** (for version control)
- A modern web browser (Chrome, Firefox, Safari, Edge)
- A code editor (VS Code recommended)

---

## 🚀 Installation

### Step 1: Clone the Repository

```bash
git clone <your-repository-url>
cd "TechBuild Project Sem 5/TechBuild"
```

### Step 2: Install Backend Dependencies

```bash
cd Backend
npm install
```

### Step 3: MongoDB Setup

**Option A: Local MongoDB**
```bash
# Start MongoDB service
# Windows:
net start MongoDB

# macOS (using Homebrew):
brew services start mongodb-community

# Linux:
sudo systemctl start mongod
```

**Option B: MongoDB Atlas (Cloud)**
1. Create account at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create a new cluster
3. Get your connection string
4. Whitelist your IP address

---

## ⚙️ Configuration

### Environment Variables

Create a `.env` file in the `Backend` directory:

```bash
cd Backend
touch .env  # Linux/macOS
# Or create .env file manually on Windows
```

Add the following environment variables:

```env
# Server Configuration
PORT=5000
NODE_ENV=development

# Database Configuration
MONGODB_URI=mongodb://localhost:27017/techbuild
# For MongoDB Atlas:
# MONGODB_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/techbuild?retryWrites=true&w=majority

# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
JWT_EXPIRE=7d

# Email Configuration (for Nodemailer)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-app-specific-password
EMAIL_FROM=TechBuild <noreply@techbuild.com>

# Frontend URL (for CORS and email links)
FRONTEND_URL=http://localhost:3000

# File Upload Configuration
MAX_FILE_SIZE=5242880
UPLOAD_PATH=./uploads
```

### Important Notes:

1. **JWT_SECRET**: Generate a strong random string:
   ```bash
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```

2. **Email Configuration**: 
   - For Gmail, enable "2-Step Verification" and create an "App Password"
   - Use the App Password in `EMAIL_PASSWORD`

3. **MongoDB URI**: 
   - Replace `<username>` and `<password>` with your actual credentials for Atlas
   - Ensure to URL-encode special characters in password

---

## 🏃‍♂️ Running the Application

### Development Mode

**Backend:**
```bash
cd Backend
npm run server
# Server will run on http://localhost:5000 with auto-reload
```

**Frontend:**
Open `Frontend/html/home.html` in your browser or use a live server:

```bash
# Using VS Code Live Server extension
# Right-click on home.html and select "Open with Live Server"

# Or using Python
cd Frontend
python -m http.server 3000

# Or using Node.js http-server
npx http-server ./Frontend -p 3000
```

### Production Mode

```bash
cd Backend
npm start
```

### Concurrent Development (Backend + Frontend)

```bash
cd Backend
npm run dev
```

---

## 📡 API Documentation

### Base URL
```
http://localhost:5000/api
```

### Authentication Endpoints

#### Register User
```http
POST /api/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "securePassword123"
}
```

#### Login User
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "securePassword123"
}
```

#### Get Current User
```http
GET /api/auth/me
Authorization: Bearer <token>
```

#### Forgot Password
```http
POST /api/auth/forgot-password
Content-Type: application/json

{
  "email": "john@example.com"
}
```

#### Reset Password
```http
POST /api/auth/reset-password/:token
Content-Type: application/json

{
  "password": "newPassword123"
}
```

---

### Product Endpoints

#### Get All Products
```http
GET /api/products
Query Parameters:
  - page (default: 1)
  - limit (default: 12)
  - category
  - minPrice
  - maxPrice
  - search
  - sort (price, name, rating)
```

#### Get Single Product
```http
GET /api/products/:id
```

#### Create Product (Admin)
```http
POST /api/products
Authorization: Bearer <admin-token>
Content-Type: multipart/form-data

{
  "name": "Product Name",
  "description": "Product Description",
  "price": 999.99,
  "category": "GPU",
  "stock": 50,
  "images": [file1, file2]
}
```

#### Update Product (Admin)
```http
PUT /api/products/:id
Authorization: Bearer <admin-token>
```

#### Delete Product (Admin)
```http
DELETE /api/products/:id
Authorization: Bearer <admin-token>
```

---

### Order Endpoints

#### Create Order
```http
POST /api/orders
Authorization: Bearer <token>
Content-Type: application/json

{
  "orderItems": [
    {
      "product": "productId",
      "quantity": 2
    }
  ],
  "shippingAddress": {
    "address": "123 Main St",
    "city": "New York",
    "postalCode": "10001",
    "country": "USA"
  },
  "paymentMethod": "Credit Card"
}
```

#### Get User Orders
```http
GET /api/orders/myorders
Authorization: Bearer <token>
```

#### Get Order by ID
```http
GET /api/orders/:id
Authorization: Bearer <token>
```

#### Update Order Status (Admin)
```http
PUT /api/orders/:id/status
Authorization: Bearer <admin-token>
Content-Type: application/json

{
  "status": "Shipped"
}
```

#### Get All Orders (Admin)
```http
GET /api/admin/orders
Authorization: Bearer <admin-token>
```

---

### Review Endpoints

#### Add Product Review
```http
POST /api/reviews/:productId
Authorization: Bearer <token>
Content-Type: application/json

{
  "rating": 5,
  "comment": "Great product!"
}
```

#### Get Product Reviews
```http
GET /api/reviews/:productId
```

#### Delete Review
```http
DELETE /api/reviews/:reviewId
Authorization: Bearer <token>
```

---

### Wishlist Endpoints

#### Get User Wishlist
```http
GET /api/wishlist
Authorization: Bearer <token>
```

#### Add to Wishlist
```http
POST /api/wishlist/:productId
Authorization: Bearer <token>
```

#### Remove from Wishlist
```http
DELETE /api/wishlist/:productId
Authorization: Bearer <token>
```

---

### Coupon Endpoints

#### Validate Coupon
```http
POST /api/coupons/validate
Authorization: Bearer <token>
Content-Type: application/json

{
  "code": "SAVE20"
}
```

#### Create Coupon (Admin)
```http
POST /api/coupons
Authorization: Bearer <admin-token>
Content-Type: application/json

{
  "code": "SAVE20",
  "discountType": "percentage",
  "discountValue": 20,
  "expiryDate": "2024-12-31",
  "maxUses": 100
}
```

---

### Stock Alert Endpoints

#### Create Stock Alert
```http
POST /api/stock-alerts
Authorization: Bearer <token>
Content-Type: application/json

{
  "product": "productId",
  "email": "user@example.com"
}
```

#### Get User Alerts
```http
GET /api/stock-alerts
Authorization: Bearer <token>
```

---

### Admin Endpoints

#### Get Dashboard Stats
```http
GET /api/admin/stats
Authorization: Bearer <admin-token>
```

#### Get All Users
```http
GET /api/admin/users
Authorization: Bearer <admin-token>
```

#### Update User Role
```http
PUT /api/admin/users/:id/role
Authorization: Bearer <admin-token>
Content-Type: application/json

{
  "role": "admin"
}
```

#### Delete User
```http
DELETE /api/admin/users/:id
Authorization: Bearer <admin-token>
```

---

## 🗄️ Database Models

### User Model
```javascript
{
  name: String,
  email: String (unique),
  password: String (hashed),
  role: String (enum: ['user', 'admin']),
  isVerified: Boolean,
  verificationToken: String,
  resetPasswordToken: String,
  resetPasswordExpire: Date,
  createdAt: Date,
  updatedAt: Date
}
```

### Product Model
```javascript
{
  name: String,
  description: String,
  price: Number,
  category: String,
  images: [String],
  stock: Number,
  rating: Number,
  numReviews: Number,
  specifications: Object,
  featured: Boolean,
  createdAt: Date,
  updatedAt: Date
}
```

### Order Model
```javascript
{
  user: ObjectId (ref: 'User'),
  orderItems: [{
    product: ObjectId (ref: 'Product'),
    name: String,
    quantity: Number,
    price: Number,
    status: String
  }],
  shippingAddress: {
    address: String,
    city: String,
    postalCode: String,
    country: String
  },
  paymentMethod: String,
  paymentResult: Object,
  taxPrice: Number,
  shippingPrice: Number,
  totalPrice: Number,
  orderStatus: String,
  isPaid: Boolean,
  paidAt: Date,
  isDelivered: Boolean,
  deliveredAt: Date,
  createdAt: Date,
  updatedAt: Date
}
```

### Review Model
```javascript
{
  user: ObjectId (ref: 'User'),
  product: ObjectId (ref: 'Product'),
  rating: Number (1-5),
  comment: String,
  createdAt: Date,
  updatedAt: Date
}
```

### Wishlist Model
```javascript
{
  user: ObjectId (ref: 'User'),
  products: [ObjectId (ref: 'Product')],
  createdAt: Date,
  updatedAt: Date
}
```

### Coupon Model
```javascript
{
  code: String (unique),
  discountType: String (enum: ['percentage', 'fixed']),
  discountValue: Number,
  minPurchase: Number,
  maxUses: Number,
  usedCount: Number,
  expiryDate: Date,
  isActive: Boolean,
  createdAt: Date,
  updatedAt: Date
}
```

### Stock Alert Model
```javascript
{
  user: ObjectId (ref: 'User'),
  product: ObjectId (ref: 'Product'),
  email: String,
  notified: Boolean,
  createdAt: Date,
  updatedAt: Date
}
```

---

## 🌐 Frontend Pages

### Customer Pages
1. **Home** (`home.html`) - Landing page with featured products
2. **Products** (`products.html`) - Product catalog with filtering
3. **Product Details** (`product-details.html`) - Detailed product view
4. **Cart** (`cart.html`) - Shopping cart management
5. **Checkout** (`checkout.html`) - Order checkout process
6. **Orders** (`orders.html`) - Order history
7. **Order Details** (`order-details.html`) - Specific order information
8. **Order Confirmation** (`order-confirmation.html`) - Post-purchase confirmation
9. **Wishlist** (`wishlist.html`) - Saved products
10. **Compare** (`compare.html`) - Product comparison tool
11. **Dashboard** (`dashboard.html`) - User dashboard
12. **Settings** (`settings.html`) - User settings
13. **About** (`about.html`) - About page
14. **Contact** (`contact.html`) - Contact form

### Authentication Pages
1. **Login** (`login.html`) - User login
2. **Register** (`register.html`) - User registration
3. **Forgot Password** (`forgot-password.html`) - Password recovery
4. **Reset Password** (`reset-password.html`) - Password reset
5. **Change Password** (`change-password.html`) - Update password

### Admin Pages
1. **Admin Dashboard** (`admin-dashboard.html`) - Admin overview
2. **Admin Products** (`admin-products.html`) - Product management
3. **Admin Orders** (`admin-orders.html`) - Order management
4. **Admin Users** (`admin-users.html`) - User management

---

## 🔒 Security Features

### Implemented Security Measures

1. **Authentication & Authorization**
   - JWT-based authentication
   - Secure password hashing with bcrypt (salt rounds: 10)
   - Role-based access control (RBAC)
   - Protected routes middleware

2. **API Security**
   - Helmet.js for HTTP headers security
   - Rate limiting (100 requests per 15 minutes)
   - Authentication rate limiting (5 attempts per 15 minutes)
   - CORS configuration
   - Input validation and sanitization

3. **Password Security**
   - Minimum password requirements
   - Password reset with secure tokens
   - Token expiration (24 hours for reset)
   - Password hashing before storage

4. **File Upload Security**
   - File type validation
   - File size limits (5MB max)
   - Secure file storage
   - Path traversal prevention

5. **Database Security**
   - MongoDB injection prevention
   - Parameterized queries with Mongoose
   - Data validation at model level

6. **Session Management**
   - JWT token expiration (7 days default)
   - Logout functionality
   - Token refresh mechanism

### Security Best Practices Implemented

- Environment variables for sensitive data
- HTTPS recommended for production
- Error handling without exposing sensitive info
- Audit logging for admin actions
- Regular dependency updates

---

## 🧪 Testing

### Manual Testing Checklist

#### User Registration & Login
- [ ] User can register with valid credentials
- [ ] Duplicate email registration is prevented
- [ ] User can login with correct credentials
- [ ] Invalid login attempts are rejected
- [ ] Password reset email is sent
- [ ] Password can be reset with valid token

#### Product Management
- [ ] Products are displayed correctly
- [ ] Product search works
- [ ] Product filtering works
- [ ] Product sorting works
- [ ] Admin can add products
- [ ] Admin can edit products
- [ ] Admin can delete products

#### Shopping Cart
- [ ] Products can be added to cart
- [ ] Cart quantities can be updated
- [ ] Products can be removed from cart
- [ ] Cart total is calculated correctly
- [ ] Cart persists across sessions

#### Checkout & Orders
- [ ] Checkout form validation works
- [ ] Orders are created successfully
- [ ] Order confirmation is displayed
- [ ] Order history is accessible
- [ ] Order details are correct
- [ ] Admin can update order status

#### Wishlist
- [ ] Products can be added to wishlist
- [ ] Wishlist items can be removed
- [ ] Wishlist items can be moved to cart

#### Reviews
- [ ] Users can submit reviews
- [ ] Reviews are displayed on product page
- [ ] Review ratings are calculated correctly
- [ ] Users can delete their reviews

---

## 🐛 Troubleshooting

### Common Issues and Solutions

#### 1. Backend Server Won't Start

**Error:** `Cannot find module 'express'`
```bash
# Solution: Install dependencies
cd Backend
npm install
```

**Error:** `MongoDB connection failed`
```bash
# Solution: Check if MongoDB is running
# Windows:
net start MongoDB

# Check .env file for correct MONGODB_URI
```

#### 2. Authentication Issues

**Error:** `Token expired` or `Invalid token`
```javascript
// Solution: Clear localStorage and login again
localStorage.clear();
// Navigate to login page
```

#### 3. CORS Errors

**Error:** `CORS policy blocked`
```javascript
// Solution: Check CORS configuration in server.js
// Ensure frontend URL is whitelisted in CORS options
```

#### 4. File Upload Issues

**Error:** `File too large`
```javascript
// Solution: Check MAX_FILE_SIZE in .env
// Adjust multer configuration in upload.js middleware
```

#### 5. Email Not Sending

**Error:** `Email service not configured`
```bash
# Solution: Verify email configuration in .env
# For Gmail: Enable 2FA and create App Password
# Test with: node -e "require('./config/email').sendTestEmail()"
```

#### 6. Database Connection Issues

**Error:** `MongoServerError: Authentication failed`
```bash
# Solution: Verify MongoDB credentials
# For Atlas: Check IP whitelist
# For Local: Ensure MongoDB service is running
```

#### 7. Port Already in Use

**Error:** `Port 5000 is already in use`
```bash
# Solution: Kill the process using the port
# Windows:
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# Linux/macOS:
lsof -ti:5000 | xargs kill -9

# Or change PORT in .env file
```

---

## 🛠️ Development Tips

### Recommended VS Code Extensions

- ESLint
- Prettier - Code formatter
- Live Server
- MongoDB for VS Code
- Thunder Client (API testing)
- GitLens
- Path Intellisense

### Code Formatting

Create `.prettierrc` in root:
```json
{
  "semi": true,
  "trailingComma": "es5",
  "singleQuote": true,
  "printWidth": 80,
  "tabWidth": 2
}
```

### Git Workflow

```bash
# Create a feature branch
git checkout -b feature/your-feature-name

# Make changes and commit
git add .
git commit -m "Add: your feature description"

# Push to remote
git push origin feature/your-feature-name

# Create Pull Request on GitHub
```

---

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. **Fork the repository**
2. **Create a feature branch**
   ```bash
   git checkout -b feature/AmazingFeature
   ```
3. **Commit your changes**
   ```bash
   git commit -m 'Add some AmazingFeature'
   ```
4. **Push to the branch**
   ```bash
   git push origin feature/AmazingFeature
   ```
5. **Open a Pull Request**

### Contribution Guidelines

- Follow the existing code style
- Write meaningful commit messages
- Add comments for complex logic
- Update documentation as needed
- Test your changes thoroughly
- Ensure no console errors or warnings

---

## 📝 License

This project is licensed under the ISC License. See the LICENSE file for details.

---

## 👥 Authors & Contributors

- **Your Name** - *Initial work* - [Your GitHub](https://github.com/yourusername)

---

## 📞 Support & Contact

For support or queries:
- **Email:** support@techbuild.com
- **Issue Tracker:** [GitHub Issues](https://github.com/yourusername/techbuild/issues)
- **Documentation:** [Wiki](https://github.com/yourusername/techbuild/wiki)

---

## 🙏 Acknowledgments

- Express.js community
- MongoDB documentation
- Socket.io for real-time features
- All open-source contributors

---

## 📊 Project Status

**Current Version:** 1.0.0  
**Status:** Active Development  
**Last Updated:** February 2026

---

## 🗺️ Roadmap

### Planned Features
- [ ] Payment gateway integration (Stripe/PayPal)
- [ ] Advanced analytics dashboard
- [ ] Multi-language support
- [ ] Mobile application
- [ ] Social media integration
- [ ] Product recommendations AI
- [ ] Inventory management system
- [ ] Automated invoice generation
- [ ] Customer support ticket system
- [ ] Newsletter subscription

---

## 📚 Additional Resources

### Documentation Links
- [Express.js Documentation](https://expressjs.com/)
- [MongoDB Documentation](https://docs.mongodb.com/)
- [Mongoose Documentation](https://mongoosejs.com/)
- [Socket.io Documentation](https://socket.io/docs/)
- [JWT Documentation](https://jwt.io/)

### Tutorials
- [RESTful API Design](https://restfulapi.net/)
- [MongoDB Best Practices](https://docs.mongodb.com/manual/administration/production-notes/)
- [Node.js Security](https://nodejs.org/en/docs/guides/security/)

---

**Happy Coding! 🚀**

---

*For more information, please refer to the individual documentation in each module or contact the development team.*
