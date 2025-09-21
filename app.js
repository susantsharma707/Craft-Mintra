// Craft Mitra Marketplace - Full-Stack Simulation

// Backend Simulation Classes
class CraftMitraAPI {
    constructor() {
        this.users = this.loadData('users', []);
        this.products = this.loadData('products', this.getDefaultProducts());
        this.orders = this.loadData('orders', []);
        this.cart = this.loadData('cart', []);
        this.currentUser = this.loadData('currentUser', null);
        this.categories = this.getDefaultCategories();
        this.artisans = this.getDefaultArtisans();
    }

    // Data persistence
    saveData(key, data) {
        try {
            const jsonData = JSON.stringify(data);
            // Simulate API storage - in a real app this would be sent to server
            window[`craftmitra_${key}`] = jsonData;
        } catch (error) {
            console.warn('Data saving failed:', error);
        }
    }

    loadData(key, defaultValue) {
        try {
            const data = window[`craftmitra_${key}`];
            return data ? JSON.parse(data) : defaultValue;
        } catch (error) {
            console.warn('Data loading failed:', error);
            return defaultValue;
        }
    }

    // User Management
    async registerUser(userData) {
        const existingUser = this.users.find(u => u.email === userData.email);
        if (existingUser) {
            throw new Error('User already exists');
        }

        const newUser = {
            id: Date.now(),
            ...userData,
            createdAt: new Date().toISOString(),
            isArtisan: false
        };

        this.users.push(newUser);
        this.saveData('users', this.users);
        return newUser;
    }

    async loginUser(email, password) {
        const user = this.users.find(u => u.email === email);
        if (!user || user.password !== password) {
            throw new Error('Invalid credentials');
        }

        this.currentUser = user;
        this.saveData('currentUser', this.currentUser);
        return user;
    }

    async logoutUser() {
        this.currentUser = null;
        this.saveData('currentUser', null);
        this.cart = [];
        this.saveData('cart', this.cart);
    }

    // Product Management
    getProducts(filters = {}) {
        let filteredProducts = [...this.products];

        if (filters.category) {
            filteredProducts = filteredProducts.filter(p => 
                p.category.toLowerCase() === filters.category.toLowerCase()
            );
        }

        if (filters.search) {
            const searchTerm = filters.search.toLowerCase();
            filteredProducts = filteredProducts.filter(p =>
                p.name.toLowerCase().includes(searchTerm) ||
                p.artisan.toLowerCase().includes(searchTerm) ||
                p.category.toLowerCase().includes(searchTerm)
            );
        }

        return filteredProducts;
    }

    getProduct(id) {
        return this.products.find(p => p.id === parseInt(id));
    }

    // Cart Management
    addToCart(productId, quantity = 1) {
        const product = this.getProduct(productId);
        if (!product) {
            throw new Error('Product not found');
        }

        const existingItem = this.cart.find(item => item.productId === productId);
        if (existingItem) {
            existingItem.quantity += quantity;
        } else {
            this.cart.push({
                productId,
                quantity,
                addedAt: new Date().toISOString()
            });
        }

        this.saveData('cart', this.cart);
        return this.cart;
    }

    removeFromCart(productId) {
        this.cart = this.cart.filter(item => item.productId !== productId);
        this.saveData('cart', this.cart);
        return this.cart;
    }

    getCartItems() {
        return this.cart.map(item => ({
            ...item,
            product: this.getProduct(item.productId)
        })).filter(item => item.product);
    }

    getCartTotal() {
        return this.getCartItems().reduce((total, item) => 
            total + (item.product.price * item.quantity), 0
        );
    }

    clearCart() {
        this.cart = [];
        this.saveData('cart', this.cart);
    }

    // Order Management
    async createOrder(orderData) {
        if (!this.currentUser) {
            throw new Error('User must be logged in');
        }

        const cartItems = this.getCartItems();
        if (cartItems.length === 0) {
            throw new Error('Cart is empty');
        }

        const order = {
            id: Date.now(),
            userId: this.currentUser.id,
            items: cartItems,
            total: this.getCartTotal(),
            status: 'pending',
            createdAt: new Date().toISOString(),
            ...orderData
        };

        this.orders.push(order);
        this.saveData('orders', this.orders);
        this.clearCart();
        
        return order;
    }

    getUserOrders(userId) {
        return this.orders.filter(order => order.userId === userId);
    }

    // Default Data
    getDefaultProducts() {
        return [
            {
                id: 1,
                name: "Handcrafted Clay Vase",
                price: 45,
                artisan: "Priya Sharma",
                category: "pottery",
                description: "Beautiful traditional clay vase handcrafted using ancient techniques.",
                image: "🏺",
                rating: 4.9,
                location: "Rajasthan, India"
            },
            {
                id: 2,
                name: "Traditional Bowl Set",
                price: 32,
                artisan: "Priya Sharma",
                category: "pottery",
                description: "Set of 4 traditional ceramic bowls perfect for everyday use.",
                image: "🥣",
                rating: 4.8,
                location: "Rajasthan, India"
            },
            {
                id: 3,
                name: "Zapotec Wool Rug",
                price: 120,
                artisan: "Miguel Santos",
                category: "textiles",
                description: "Authentic hand-woven rug using traditional Zapotec patterns.",
                image: "🧵",
                rating: 4.9,
                location: "Oaxaca, Mexico"
            },
            {
                id: 4,
                name: "Traditional Huipil",
                price: 85,
                artisan: "Miguel Santos",
                category: "textiles",
                description: "Beautiful traditional Mexican garment with intricate embroidery.",
                image: "👗",
                rating: 4.7,
                location: "Oaxaca, Mexico"
            },
            {
                id: 5,
                name: "Bamboo Tea Set",
                price: 75,
                artisan: "Kenji Tanaka",
                category: "bamboo",
                description: "Elegant bamboo tea set crafted using traditional Japanese techniques.",
                image: "🎋",
                rating: 4.9,
                location: "Kyoto, Japan"
            },
            {
                id: 6,
                name: "Garden Fountain",
                price: 150,
                artisan: "Kenji Tanaka",
                category: "bamboo",
                description: "Peaceful bamboo fountain perfect for gardens and meditation spaces.",
                image: "⛲",
                rating: 4.8,
                location: "Kyoto, Japan"
            },
            {
                id: 7,
                name: "Silver Pendant Necklace",
                price: 95,
                artisan: "Maria Gonzalez",
                category: "jewelry",
                description: "Handcrafted silver pendant with traditional Mayan symbols.",
                image: "💎",
                rating: 4.9,
                location: "Guatemala"
            },
            {
                id: 8,
                name: "Leather Messenger Bag",
                price: 110,
                artisan: "Ahmed Hassan",
                category: "leather",
                description: "Handstitched leather bag using traditional Moroccan techniques.",
                image: "👜",
                rating: 4.7,
                location: "Marrakech, Morocco"
            }
        ];
    }

    getDefaultCategories() {
        return [
            { id: 1, name: "Pottery & Ceramics", count: 1250, icon: "🏺", slug: "pottery" },
            { id: 2, name: "Textiles & Weaving", count: 980, icon: "🧵", slug: "textiles" },
            { id: 3, name: "Wood & Bamboo", count: 750, icon: "🎋", slug: "bamboo" },
            { id: 4, name: "Metalwork", count: 650, icon: "⚒️", slug: "metalwork" },
            { id: 5, name: "Jewelry", count: 1100, icon: "💎", slug: "jewelry" },
            { id: 6, name: "Leather Goods", count: 420, icon: "👜", slug: "leather" }
        ];
    }

    getDefaultArtisans() {
        return [
            {
                id: 1,
                name: "Priya Sharma",
                craft: "Traditional Pottery",
                rating: 4.9,
                location: "Rajasthan, India",
                avatar: "https://images.unsplash.com/photo-1494790108755-2616b612b47c?w=150&h=150&fit=crop&crop=face",
                bio: "Master potter with 25 years of experience in traditional Rajasthani pottery techniques."
            },
            {
                id: 2,
                name: "Miguel Santos",
                craft: "Hand-woven Textiles",
                rating: 4.8,
                location: "Oaxaca, Mexico",
                avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face",
                bio: "Third-generation weaver specializing in authentic Zapotec designs and natural dyes."
            },
            {
                id: 3,
                name: "Kenji Tanaka",
                craft: "Bamboo Crafts",
                rating: 4.9,
                location: "Kyoto, Japan",
                avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face",
                bio: "Artisan preserving traditional Japanese bamboo crafting techniques with modern applications."
            }
        ];
    }
}

// UI Management Class
class CraftMitraUI {
    constructor(api) {
        this.api = api;
        this.currentFilters = {};
        this.init();
    }

    init() {
        console.log('Initializing CraftMitra UI...');
        this.bindEvents();
        this.loadProducts();
        this.updateCartUI();
        this.checkUserSession();
        this.initializeAnimations();
    }

    bindEvents() {
        console.log('Binding events...');
        
        // Navigation events
        const signInBtn = document.getElementById('signInBtn');
        const cartBtn = document.getElementById('cartBtn');
        const startSellingBtn = document.getElementById('startSellingBtn');
        const exploreBtn = document.getElementById('exploreBtn');
        const calendarBtn = document.getElementById('calendarBtn');

        if (signInBtn) {
            signInBtn.addEventListener('click', (e) => {
                e.preventDefault();
                console.log('Sign in button clicked');
                if (this.api.currentUser) {
                    this.showUserDashboard();
                } else {
                    this.showSignInModal();
                }
            });
        }

        if (cartBtn) {
            cartBtn.addEventListener('click', (e) => {
                e.preventDefault();
                console.log('Cart button clicked');
                this.showCartModal();
            });
        }

        if (startSellingBtn) {
            startSellingBtn.addEventListener('click', (e) => {
                e.preventDefault();
                console.log('Start selling button clicked');
                this.handleStartSelling();
            });
        }

        if (exploreBtn) {
            exploreBtn.addEventListener('click', (e) => {
                e.preventDefault();
                console.log('Explore button clicked');
                this.scrollToMarketplace();
            });
        }

        if (calendarBtn) {
            calendarBtn.addEventListener('click', (e) => {
                e.preventDefault();
                this.showNotification('📅 Calendar feature coming soon!', 'info');
            });
        }

        // Search and filter events
        const searchInput = document.getElementById('searchInput');
        const categoryFilter = document.getElementById('categoryFilter');

        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                console.log('Search input:', e.target.value);
                this.handleSearch(e.target.value);
            });
        }

        if (categoryFilter) {
            categoryFilter.addEventListener('change', (e) => {
                console.log('Category filter:', e.target.value);
                this.handleCategoryFilter(e.target.value);
            });
        }

        // Category card events
        document.querySelectorAll('.category-card').forEach(card => {
            card.addEventListener('click', () => {
                const category = card.dataset.category;
                console.log('Category card clicked:', category);
                this.handleCategoryFilter(category);
                this.scrollToMarketplace();
            });
        });

        // Navigation links
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const href = link.getAttribute('href');
                if (href && href.startsWith('#')) {
                    const target = document.querySelector(href);
                    if (target) {
                        target.scrollIntoView({ behavior: 'smooth' });
                    }
                }
            });
        });

        // Modal events
        this.bindModalEvents();

        // Dashboard events
        this.bindDashboardEvents();
    }

    bindModalEvents() {
        console.log('Binding modal events...');

        // Sign In Modal
        const closeSignInModal = document.getElementById('closeSignInModal');
        const signInOverlay = document.getElementById('signInOverlay');
        const signInForm = document.getElementById('signInForm');

        if (closeSignInModal) {
            closeSignInModal.addEventListener('click', (e) => {
                e.preventDefault();
                this.hideModal('signInModal');
            });
        }

        if (signInOverlay) {
            signInOverlay.addEventListener('click', (e) => {
                e.preventDefault();
                this.hideModal('signInModal');
            });
        }

        if (signInForm) {
            signInForm.addEventListener('submit', (e) => {
                this.handleSignIn(e);
            });
        }

        // Cart Modal
        const closeCartModal = document.getElementById('closeCartModal');
        const cartOverlay = document.getElementById('cartOverlay');
        const clearCartBtn = document.getElementById('clearCartBtn');
        const checkoutBtn = document.getElementById('checkoutBtn');

        if (closeCartModal) {
            closeCartModal.addEventListener('click', (e) => {
                e.preventDefault();
                this.hideModal('cartModal');
            });
        }

        if (cartOverlay) {
            cartOverlay.addEventListener('click', (e) => {
                e.preventDefault();
                this.hideModal('cartModal');
            });
        }

        if (clearCartBtn) {
            clearCartBtn.addEventListener('click', (e) => {
                e.preventDefault();
                this.clearCart();
            });
        }

        if (checkoutBtn) {
            checkoutBtn.addEventListener('click', (e) => {
                e.preventDefault();
                this.handleCheckout();
            });
        }

        // Product Modal
        const closeProductModal = document.getElementById('closeProductModal');
        const productOverlay = document.getElementById('productOverlay');

        if (closeProductModal) {
            closeProductModal.addEventListener('click', (e) => {
                e.preventDefault();
                this.hideModal('productModal');
            });
        }

        if (productOverlay) {
            productOverlay.addEventListener('click', (e) => {
                e.preventDefault();
                this.hideModal('productModal');
            });
        }

        // Keyboard navigation
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.hideAllModals();
            }
        });
    }

    bindDashboardEvents() {
        // Dashboard tabs
        document.querySelectorAll('.dashboard-tab').forEach(tab => {
            tab.addEventListener('click', () => {
                const tabName = tab.dataset.tab;
                this.switchDashboardTab(tabName);
            });
        });

        // Logout button
        const logoutBtn = document.getElementById('logoutBtn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', (e) => {
                e.preventDefault();
                this.handleLogout();
            });
        }
    }

    // Authentication Methods
    async handleSignIn(e) {
        e.preventDefault();
        console.log('Handling sign in...');
        
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;

        if (!email || !password) {
            this.showNotification('Please enter both email and password', 'error');
            return;
        }

        try {
            const user = await this.api.loginUser(email, password);
            this.hideModal('signInModal');
            this.showNotification(`Welcome back, ${user.name || user.email}!`, 'success');
            this.updateUserUI();
        } catch (error) {
            console.error('Login error:', error);
            this.showNotification(error.message, 'error');
        }
    }

    async handleLogout() {
        await this.api.logoutUser();
        this.updateUserUI();
        this.showNotification('Logged out successfully', 'success');
    }

    checkUserSession() {
        if (this.api.currentUser) {
            this.updateUserUI();
        }
    }

    updateUserUI() {
        const signInBtn = document.getElementById('signInBtn');
        const userDashboard = document.getElementById('userDashboard');
        const userName = document.getElementById('userName');

        if (this.api.currentUser) {
            const displayName = this.api.currentUser.name || this.api.currentUser.email.split('@')[0];
            signInBtn.textContent = `👋 ${displayName}`;
            if (userName) {
                userName.textContent = displayName;
            }
            this.loadUserDashboard();
        } else {
            signInBtn.textContent = 'Sign In';
            if (userDashboard) {
                userDashboard.classList.add('hidden');
            }
        }
    }

    showUserDashboard() {
        const userDashboard = document.getElementById('userDashboard');
        if (userDashboard) {
            userDashboard.classList.remove('hidden');
            userDashboard.scrollIntoView({ behavior: 'smooth' });
        }
    }

    loadUserDashboard() {
        if (!this.api.currentUser) return;

        // Load user orders
        const orders = this.api.getUserOrders(this.api.currentUser.id);
        const ordersContainer = document.getElementById('userOrders');
        
        if (ordersContainer) {
            if (orders.length === 0) {
                ordersContainer.innerHTML = '<p>No orders yet. Start shopping!</p>';
            } else {
                ordersContainer.innerHTML = orders.map(order => `
                    <div class="card" style="margin-bottom: 16px;">
                        <div class="card__body">
                            <h4>Order #${order.id}</h4>
                            <p>Date: ${new Date(order.createdAt).toLocaleDateString()}</p>
                            <p>Total: $${order.total.toFixed(2)}</p>
                            <p>Status: <span class="status status--${order.status === 'pending' ? 'warning' : 'success'}">${order.status}</span></p>
                        </div>
                    </div>
                `).join('');
            }
        }
    }

    switchDashboardTab(tabName) {
        // Update tab buttons
        document.querySelectorAll('.dashboard-tab').forEach(tab => {
            tab.classList.remove('active');
        });
        const activeTab = document.querySelector(`[data-tab="${tabName}"]`);
        if (activeTab) {
            activeTab.classList.add('active');
        }

        // Update tab panels
        document.querySelectorAll('.dashboard-panel').forEach(panel => {
            panel.classList.remove('active');
        });
        const activePanel = document.getElementById(`${tabName}Tab`);
        if (activePanel) {
            activePanel.classList.add('active');
        }
    }

    // Product Display Methods
    loadProducts(filters = {}) {
        console.log('Loading products with filters:', filters);
        const products = this.api.getProducts(filters);
        const productsGrid = document.getElementById('productsGrid');
        
        if (!productsGrid) return;

        if (products.length === 0) {
            productsGrid.innerHTML = '<p class="no-results" style="text-align: center; color: var(--color-text-secondary); grid-column: 1 / -1;">No products found matching your criteria.</p>';
            return;
        }

        productsGrid.innerHTML = products.map(product => `
            <div class="product-card" data-product-id="${product.id}">
                <div class="product-image">${product.image}</div>
                <div class="product-info">
                    <h3 class="product-name">${product.name}</h3>
                    <p class="product-artisan">by ${product.artisan}</p>
                    <div class="product-price">$${product.price}</div>
                    <div class="product-actions">
                        <button class="btn btn--primary btn--small add-to-cart-btn" data-product-id="${product.id}">
                            Add to Cart
                        </button>
                        <button class="btn btn--secondary btn--small view-product-btn" data-product-id="${product.id}">
                            View Details
                        </button>
                    </div>
                </div>
            </div>
        `).join('');

        // Bind product events
        this.bindProductEvents();
    }

    bindProductEvents() {
        // Add to cart buttons
        document.querySelectorAll('.add-to-cart-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const productId = parseInt(btn.dataset.productId);
                console.log('Add to cart clicked:', productId);
                this.addToCart(productId);
            });
        });

        // View product buttons
        document.querySelectorAll('.view-product-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const productId = parseInt(btn.dataset.productId);
                console.log('View product clicked:', productId);
                this.showProductModal(productId);
            });
        });

        // Product card clicks
        document.querySelectorAll('.product-card').forEach(card => {
            card.addEventListener('click', () => {
                const productId = parseInt(card.dataset.productId);
                console.log('Product card clicked:', productId);
                this.showProductModal(productId);
            });
        });
    }

    // Search and Filter Methods
    handleSearch(searchTerm) {
        this.currentFilters.search = searchTerm;
        console.log('Searching for:', searchTerm);
        this.loadProducts(this.currentFilters);
    }

    handleCategoryFilter(category) {
        this.currentFilters.category = category;
        console.log('Filtering by category:', category);
        this.loadProducts(this.currentFilters);
        
        // Update category filter UI
        const categoryFilter = document.getElementById('categoryFilter');
        if (categoryFilter) {
            categoryFilter.value = category;
        }
    }

    // Cart Methods
    addToCart(productId) {
        try {
            this.api.addToCart(productId);
            this.updateCartUI();
            const product = this.api.getProduct(productId);
            this.showNotification(`${product.name} added to cart!`, 'success');
        } catch (error) {
            console.error('Add to cart error:', error);
            this.showNotification(error.message, 'error');
        }
    }

    removeFromCart(productId) {
        this.api.removeFromCart(productId);
        this.updateCartUI();
        this.updateCartModal();
        this.showNotification('Item removed from cart', 'info');
    }

    clearCart() {
        this.api.clearCart();
        this.updateCartUI();
        this.updateCartModal();
        this.showNotification('Cart cleared', 'info');
    }

    updateCartUI() {
        const cartCount = document.querySelector('.cart-count');
        const cartItems = this.api.getCartItems();
        
        if (cartCount) {
            cartCount.textContent = cartItems.length;
        }
    }

    showCartModal() {
        console.log('Showing cart modal');
        this.updateCartModal();
        this.showModal('cartModal');
    }

    updateCartModal() {
        const cartItems = this.api.getCartItems();
        const cartItemsContainer = document.getElementById('cartItems');
        const cartTotal = document.getElementById('cartTotal');

        if (cartItemsContainer) {
            if (cartItems.length === 0) {
                cartItemsContainer.innerHTML = '<p style="text-align: center; color: var(--color-text-secondary); padding: 20px;">Your cart is empty</p>';
            } else {
                cartItemsContainer.innerHTML = cartItems.map(item => `
                    <div class="cart-item">
                        <div class="cart-item-image">${item.product.image}</div>
                        <div class="cart-item-info">
                            <div class="cart-item-name">${item.product.name}</div>
                            <div class="cart-item-price">$${item.product.price} × ${item.quantity}</div>
                        </div>
                        <button class="cart-item-remove" data-product-id="${item.productId}">Remove</button>
                    </div>
                `).join('');

                // Bind remove buttons
                document.querySelectorAll('.cart-item-remove').forEach(btn => {
                    btn.addEventListener('click', (e) => {
                        e.preventDefault();
                        const productId = parseInt(btn.dataset.productId);
                        this.removeFromCart(productId);
                    });
                });
            }
        }

        if (cartTotal) {
            cartTotal.textContent = this.api.getCartTotal().toFixed(2);
        }
    }

    async handleCheckout() {
        if (!this.api.currentUser) {
            this.hideModal('cartModal');
            this.showSignInModal();
            this.showNotification('Please sign in to checkout', 'info');
            return;
        }

        try {
            const order = await this.api.createOrder({
                shippingAddress: 'Default Address',
                paymentMethod: 'Credit Card'
            });
            
            this.hideModal('cartModal');
            this.updateCartUI();
            this.showNotification(`Order #${order.id} placed successfully!`, 'success');
            this.loadUserDashboard();
        } catch (error) {
            console.error('Checkout error:', error);
            this.showNotification(error.message, 'error');
        }
    }

    // Product Modal
    showProductModal(productId) {
        const product = this.api.getProduct(productId);
        if (!product) return;

        console.log('Showing product modal for:', product.name);

        const modalTitle = document.getElementById('productModalTitle');
        const modalContent = document.getElementById('productModalContent');

        if (modalTitle) {
            modalTitle.textContent = product.name;
        }

        if (modalContent) {
            modalContent.innerHTML = `
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 24px; align-items: start;">
                    <div style="text-align: center;">
                        <div style="font-size: 8rem; margin-bottom: 16px;">${product.image}</div>
                        <div style="font-size: 14px; color: var(--color-text-secondary);">
                            ⭐ ${product.rating} • ${product.location}
                        </div>
                    </div>
                    <div>
                        <h3 style="margin-bottom: 8px;">${product.name}</h3>
                        <p style="color: var(--color-text-secondary); margin-bottom: 16px;">by ${product.artisan}</p>
                        <div style="font-size: 24px; font-weight: bold; color: var(--color-primary); margin-bottom: 16px;">
                            $${product.price}
                        </div>
                        <p style="margin-bottom: 24px; line-height: 1.6;">${product.description}</p>
                        <button class="btn btn--primary btn--full-width" onclick="window.craftMitraUI.addToCart(${product.id}); window.craftMitraUI.hideModal('productModal');">
                            Add to Cart
                        </button>
                    </div>
                </div>
            `;
        }

        this.showModal('productModal');
    }

    // Modal Management
    showModal(modalId) {
        console.log('Showing modal:', modalId);
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.classList.remove('hidden');
            document.body.style.overflow = 'hidden';
        }
    }

    hideModal(modalId) {
        console.log('Hiding modal:', modalId);
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.classList.add('hidden');
            document.body.style.overflow = '';
        }
    }

    hideAllModals() {
        document.querySelectorAll('.modal').forEach(modal => {
            modal.classList.add('hidden');
        });
        document.body.style.overflow = '';
    }

    showSignInModal() {
        console.log('Showing sign in modal');
        this.showModal('signInModal');
    }

    // Utility Methods
    scrollToMarketplace() {
        const marketplace = document.getElementById('marketplace');
        if (marketplace) {
            marketplace.scrollIntoView({ behavior: 'smooth' });
        }
    }

    handleStartSelling() {
        if (this.api.currentUser) {
            this.showUserDashboard();
            this.switchDashboardTab('artisan');
        } else {
            this.showSignInModal();
            this.showNotification('Please sign in to start selling', 'info');
        }
    }

    showNotification(message, type = 'info') {
        console.log('Showing notification:', message, type);
        
        // Remove existing notifications
        document.querySelectorAll('.notification').forEach(n => n.remove());

        const notification = document.createElement('div');
        notification.className = `notification notification--${type}`;
        notification.innerHTML = `
            <div class="notification-content">
                <span class="notification-message">${message}</span>
                <button class="notification-close">&times;</button>
            </div>
        `;

        // Style the notification
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            z-index: 3000;
            background: var(--color-surface);
            color: var(--color-text);
            border-radius: var(--radius-base);
            box-shadow: var(--shadow-lg);
            border: 1px solid var(--color-border);
            max-width: 400px;
            transform: translateX(100%);
            transition: transform 0.3s ease;
        `;

        const content = notification.querySelector('.notification-content');
        content.style.cssText = `
            display: flex;
            align-items: center;
            justify-content: space-between;
            padding: 16px;
            gap: 12px;
        `;

        const closeBtn = notification.querySelector('.notification-close');
        closeBtn.style.cssText = `
            background: none;
            border: none;
            color: var(--color-text-secondary);
            font-size: 18px;
            cursor: pointer;
            padding: 0;
            line-height: 1;
        `;

        // Type-specific styling
        if (type === 'success') {
            notification.style.borderLeftColor = 'var(--color-success)';
            notification.style.borderLeftWidth = '4px';
        } else if (type === 'error') {
            notification.style.borderLeftColor = 'var(--color-error)';
            notification.style.borderLeftWidth = '4px';
        } else if (type === 'info') {
            notification.style.borderLeftColor = 'var(--color-primary)';
            notification.style.borderLeftWidth = '4px';
        }

        document.body.appendChild(notification);

        // Animate in
        setTimeout(() => {
            notification.style.transform = 'translateX(0)';
        }, 100);

        // Close button event
        closeBtn.addEventListener('click', () => {
            notification.style.transform = 'translateX(100%)';
            setTimeout(() => notification.remove(), 300);
        });

        // Auto remove
        setTimeout(() => {
            if (notification.parentElement) {
                notification.style.transform = 'translateX(100%)';
                setTimeout(() => notification.remove(), 300);
            }
        }, 5000);
    }

    initializeAnimations() {
        // Fade in elements on scroll
        const observerOptions = {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
        };

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.style.opacity = '1';
                    entry.target.style.transform = 'translateY(0)';
                }
            });
        }, observerOptions);

        // Observe cards and sections
        document.querySelectorAll('.product-card, .category-card, .feature-card').forEach(el => {
            el.style.opacity = '0';
            el.style.transform = 'translateY(20px)';
            el.style.transition = 'all 0.6s ease';
            observer.observe(el);
        });

        // Header scroll effect
        let lastScrollTop = 0;
        const header = document.querySelector('.header');
        
        window.addEventListener('scroll', () => {
            const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
            
            if (scrollTop > lastScrollTop && scrollTop > 100) {
                header.style.transform = 'translateY(-100%)';
            } else {
                header.style.transform = 'translateY(0)';
            }
            
            lastScrollTop = scrollTop <= 0 ? 0 : scrollTop;
        }, { passive: true });
    }
}

// Initialize Application
let craftMitraAPI, craftMitraUI;

document.addEventListener('DOMContentLoaded', function() {
    console.log('DOM Content Loaded - Initializing Craft Mitra...');
    
    // Initialize API and UI
    craftMitraAPI = new CraftMitraAPI();
    craftMitraUI = new CraftMitraUI(craftMitraAPI);

    // Global access for button clicks
    window.craftMitraUI = craftMitraUI;
    window.craftMitraAPI = craftMitraAPI;

    // Create some demo users for testing
    try {
        craftMitraAPI.registerUser({
            email: 'demo@craftmitra.com',
            password: 'demo123',
            name: 'Demo User'
        });
        console.log('Demo user created successfully');
    } catch (error) {
        console.log('Demo user already exists');
    }

    // Show welcome message
    setTimeout(() => {
        craftMitraUI.showNotification('Welcome to Craft Mitra! 🎨✨', 'success');
    }, 1000);

    console.log('🎨 Craft Mitra Marketplace loaded successfully!');
    console.log('👤 Demo login: demo@craftmitra.com / demo123');
});