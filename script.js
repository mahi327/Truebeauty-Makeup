// State management
let cart = JSON.parse(localStorage.getItem('tb_cart')) || [];
let wishlist = JSON.parse(localStorage.getItem('tb_wishlist')) || [];

// DOM Elements
document.addEventListener('DOMContentLoaded', () => {
    updateBadges();
    setupMobileMenu();
    setupSearch();
    
    // Check if we are on the shop page
    if (document.getElementById('product-grid')) {
        renderProducts(products);
        setupFilters();
    }
    
    setupChatbot();
});

// Update Cart and Wishlist Badges
function updateBadges() {
    const cartCount = document.querySelector('.cart-count');
    const wishlistCount = document.querySelector('.wishlist-count');
    
    if (cartCount) {
        cartCount.textContent = cart.reduce((total, item) => total + item.quantity, 0);
    }
    if (wishlistCount) {
        wishlistCount.textContent = wishlist.length;
    }
}

// Add to Cart
function addToCart(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;
    
    const existingItem = cart.find(item => item.id === productId);
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({ ...product, quantity: 1 });
    }
    
    localStorage.setItem('tb_cart', JSON.stringify(cart));
    updateBadges();
    
    // Optional: Show a toast notification
    alert(`${product.name} added to cart!`);
}

// Add to Wishlist
function toggleWishlist(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;
    
    const index = wishlist.findIndex(item => item.id === productId);
    if (index > -1) {
        wishlist.splice(index, 1);
        alert(`${product.name} removed from wishlist!`);
    } else {
        wishlist.push(product);
        alert(`${product.name} added to wishlist!`);
    }
    
    localStorage.setItem('tb_wishlist', JSON.stringify(wishlist));
    updateBadges();
}

// Render Products (for Shop/Home)
function renderProducts(productsToRender) {
    const grid = document.getElementById('product-grid');
    if (!grid) return;
    
    grid.innerHTML = '';
    
    productsToRender.forEach(product => {
        const isWishlisted = wishlist.some(item => item.id === product.id);
        const card = document.createElement('div');
        card.className = 'product-card';
        card.innerHTML = `
            <div class="product-img-wrapper">
                <img src="${product.image}" alt="${product.name}">
                <div class="product-actions">
                    <button class="action-btn ${isWishlisted ? 'active' : ''}" onclick="toggleWishlist(${product.id})" title="Wishlist">
                        <i class="${isWishlisted ? 'fas' : 'far'} fa-heart"></i>
                    </button>
                    <button class="action-btn" onclick="addToCart(${product.id})" title="Add to Cart">
                        <i class="fas fa-shopping-bag"></i>
                    </button>
                    <a href="product.html?id=${product.id}" class="action-btn" title="View Details">
                        <i class="fas fa-eye"></i>
                    </a>
                </div>
            </div>
            <div class="product-info">
                <div class="product-category">${product.category}</div>
                <h3 class="product-name">${product.name}</h3>
                <div class="product-price">$${product.price.toFixed(2)}</div>
            </div>
        `;
        grid.appendChild(card);
    });
}

// Shop Filters and Sorting
function setupFilters() {
    const filterBtns = document.querySelectorAll('.filter-btn');
    const sortSelect = document.getElementById('sort-select');
    
    filterBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            // Remove active class from all
            filterBtns.forEach(b => b.classList.remove('active'));
            // Add active to clicked
            e.target.classList.add('active');
            
            const category = e.target.dataset.filter;
            filterAndSortProducts(category, sortSelect.value);
        });
    });
    
    if (sortSelect) {
        sortSelect.addEventListener('change', (e) => {
            const activeCategory = document.querySelector('.filter-btn.active').dataset.filter;
            filterAndSortProducts(activeCategory, e.target.value);
        });
    }
}

function filterAndSortProducts(category, sortType) {
    let filtered = products;
    
    if (category !== 'all') {
        filtered = products.filter(p => p.category === category);
    }
    
    if (sortType === 'price-low') {
        filtered.sort((a, b) => a.price - b.price);
    } else if (sortType === 'price-high') {
        filtered.sort((a, b) => b.price - a.price);
    } else if (sortType === 'popularity') {
        filtered.sort((a, b) => b.popularity - a.popularity);
    }
    
    renderProducts(filtered);
}

// Mobile Menu
function setupMobileMenu() {
    const menuBtn = document.querySelector('.mobile-menu-btn');
    const navLinks = document.querySelector('.nav-links');
    
    if (menuBtn && navLinks) {
        menuBtn.addEventListener('click', () => {
            navLinks.classList.toggle('active');
            const icon = menuBtn.querySelector('i');
            if (navLinks.classList.contains('active')) {
                icon.classList.remove('fa-bars');
                icon.classList.add('fa-times');
            } else {
                icon.classList.remove('fa-times');
                icon.classList.add('fa-bars');
            }
        });
    }
}

// Search Overlay
function setupSearch() {
    const searchIcon = document.querySelector('.fa-search').parentElement;
    const searchOverlay = document.querySelector('.search-overlay');
    const searchClose = document.querySelector('.search-close');
    const searchInput = document.getElementById('search-input');
    
    if (searchIcon && searchOverlay && searchClose) {
        searchIcon.addEventListener('click', (e) => {
            e.preventDefault();
            searchOverlay.classList.add('active');
            setTimeout(() => searchInput.focus(), 100);
        });
        
        searchClose.addEventListener('click', () => {
            searchOverlay.classList.remove('active');
        });
        
        // Search functionality
        if (searchInput) {
            searchInput.addEventListener('keyup', (e) => {
                if (e.key === 'Enter') {
                    // Redirect to shop with search query
                    window.location.href = `shop.html?search=${encodeURIComponent(searchInput.value)}`;
                }
            });
        }
    }
}

// Chatbot Integration
function setupChatbot() {
    const chatbotHTML = `
        <div id="chatbot-container" style="position: fixed; bottom: 90px; right: 20px; z-index: 9999; width: 350px; height: 500px; border-radius: 15px; overflow: hidden; box-shadow: 0 10px 30px rgba(0,0,0,0.2); display: none; transition: all 0.3s ease; transform: translateY(20px); opacity: 0;">
            <iframe
                src="https://www.chatbase.co/chatbot-iframe/Vtg4BJi3gHO_seS2xmq8P"
                width="100%"
                style="height: 100%; border: none;"
                frameborder="0"
                allow="microphone"
            ></iframe>
        </div>
        <button id="chatbot-toggle" style="position: fixed; bottom: 20px; right: 20px; z-index: 10000; background: var(--accent-pink, #f3a6b1); color: white; border: none; border-radius: 50%; width: 60px; height: 60px; font-size: 28px; cursor: pointer; box-shadow: 0 4px 10px rgba(0,0,0,0.2); display: flex; justify-content: center; align-items: center; transition: all 0.3s ease;">
            <i class="fas fa-comment-dots"></i>
        </button>
    `;
    
    document.body.insertAdjacentHTML('beforeend', chatbotHTML);
    
    const toggleBtn = document.getElementById('chatbot-toggle');
    const container = document.getElementById('chatbot-container');
    const icon = toggleBtn.querySelector('i');
    
    let isOpen = false;
    
    toggleBtn.addEventListener('click', () => {
        isOpen = !isOpen;
        if (isOpen) {
            container.style.display = 'block';
            setTimeout(() => {
                container.style.transform = 'translateY(0)';
                container.style.opacity = '1';
            }, 10);
            icon.classList.remove('fa-comment-dots');
            icon.classList.add('fa-times');
            toggleBtn.style.transform = 'rotate(90deg)';
        } else {
            container.style.transform = 'translateY(20px)';
            container.style.opacity = '0';
            setTimeout(() => {
                container.style.display = 'none';
            }, 300);
            icon.classList.remove('fa-times');
            icon.classList.add('fa-comment-dots');
            toggleBtn.style.transform = 'rotate(0)';
        }
    });
}

