// Artisan Coffee Hub - Modern Coffee Shop JavaScript

document.addEventListener('DOMContentLoaded', function() {
    // ===== 1. Preloader =====
    setTimeout(() => {
        document.querySelector('.preloader').classList.add('fade-out');
        setTimeout(() => {
            document.querySelector('.preloader').style.display = 'none';
        }, 500);
    }, 1500);

    // ===== 2. Shopping Cart System =====
    class ShoppingCart {
        constructor() {
            this.cart = JSON.parse(localStorage.getItem('artisanCart')) || [];
            this.init();
        }

        init() {
            this.updateCartCount();
            this.renderCart();
            this.setupEventListeners();
        }

        setupEventListeners() {
            // Add to cart buttons
            document.querySelectorAll('.btn-add').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    const item = e.target.closest('.btn-add');
                    const name = item.getAttribute('data-item');
                    const price = parseFloat(item.getAttribute('data-price'));
                    this.addItem(name, price);
                    this.showNotification('Item added to cart!', 'success');
                });
            });

            // Cart toggle buttons
            document.getElementById('desktopCartBtn')?.addEventListener('click', (e) => {
                e.preventDefault();
                this.toggleCart();
            });

            document.getElementById('mobileCartBtn')?.addEventListener('click', (e) => {
                e.preventDefault();
                this.toggleCart();
            });

            document.getElementById('closeCart')?.addEventListener('click', () => {
                this.toggleCart();
            });

            document.getElementById('cartOverlay')?.addEventListener('click', () => {
                this.toggleCart();
            });

            // Clear cart button
            document.getElementById('clearCartBtn')?.addEventListener('click', () => {
                if (this.cart.length > 0) {
                    if (confirm('Clear all items from cart?')) {
                        this.clearCart();
                    }
                }
            });

            // Checkout button
            document.getElementById('checkoutBtn')?.addEventListener('click', () => {
                if (this.cart.length === 0) {
                    this.showNotification('Your cart is empty!', 'warning');
                    return;
                }
                this.processCheckout();
            });
        }

        addItem(name, price) {
            const existingItem = this.cart.find(item => item.name === name);
            
            if (existingItem) {
                existingItem.quantity++;
            } else {
                this.cart.push({
                    name,
                    price,
                    quantity: 1,
                    id: Date.now() + Math.random().toString(36).substr(2, 9)
                });
            }

            this.saveCart();
            this.updateCartCount();
            this.renderCart();
            
            // Update cart UI if open
            if (document.querySelector('.cart-sidebar').classList.contains('active')) {
                this.renderCart();
            }
        }

        removeItem(itemId) {
            this.cart = this.cart.filter(item => item.id !== itemId);
            this.saveCart();
            this.updateCartCount();
            this.renderCart();
            this.showNotification('Item removed from cart', 'info');
        }

        updateQuantity(itemId, change) {
            const item = this.cart.find(item => item.id === itemId);
            if (item) {
                item.quantity += change;
                if (item.quantity <= 0) {
                    this.removeItem(itemId);
                    return;
                }
                this.saveCart();
                this.updateCartCount();
                this.renderCart();
            }
        }

        clearCart() {
            this.cart = [];
            this.saveCart();
            this.updateCartCount();
            this.renderCart();
            this.showNotification('Cart cleared successfully', 'info');
        }

        saveCart() {
            localStorage.setItem('artisanCart', JSON.stringify(this.cart));
        }

        updateCartCount() {
            const totalItems = this.cart.reduce((sum, item) => sum + item.quantity, 0);
            document.querySelectorAll('.cart-badge').forEach(badge => {
                badge.textContent = totalItems;
                badge.style.display = totalItems > 0 ? 'flex' : 'none';
            });
        }

        renderCart() {
            const cartItems = document.getElementById('cartItems');
            const cartTotal = document.getElementById('cartTotal');

            if (this.cart.length === 0) {
                cartItems.innerHTML = `
                    <div class="text-center py-5">
                        <i class="fas fa-shopping-bag fa-3x mb-3 text-muted"></i>
                        <p class="text-muted">Your cart is empty</p>
                    </div>
                `;
                cartTotal.textContent = '$0.00';
                return;
            }

            let html = '';
            let total = 0;

            this.cart.forEach(item => {
                const itemTotal = item.price * item.quantity;
                total += itemTotal;

                html += `
                    <div class="cart-item mb-3">
                        <div class="d-flex justify-content-between align-items-start">
                            <div>
                                <h6 class="mb-1">${item.name}</h6>
                                <p class="mb-0 text-muted">$${item.price.toFixed(2)} each</p>
                            </div>
                            <button class="btn btn-sm btn-link text-danger p-0" 
                                    onclick="shoppingCart.removeItem('${item.id}')">
                                <i class="fas fa-times"></i>
                            </button>
                        </div>
                        <div class="d-flex justify-content-between align-items-center mt-2">
                            <div class="quantity-controls">
                                <button class="btn btn-sm btn-outline-light" 
                                        onclick="shoppingCart.updateQuantity('${item.id}', -1)">
                                    <i class="fas fa-minus"></i>
                                </button>
                                <span class="mx-3">${item.quantity}</span>
                                <button class="btn btn-sm btn-outline-light"
                                        onclick="shoppingCart.updateQuantity('${item.id}', 1)">
                                    <i class="fas fa-plus"></i>
                                </button>
                            </div>
                            <span class="fw-bold">$${itemTotal.toFixed(2)}</span>
                        </div>
                    </div>
                `;
            });

            cartItems.innerHTML = html;
            cartTotal.textContent = `$${total.toFixed(2)}`;
        }

        toggleCart() {
            const cartSidebar = document.querySelector('.cart-sidebar');
            const cartOverlay = document.getElementById('cartOverlay');
            
            cartSidebar.classList.toggle('active');
            cartOverlay.classList.toggle('active');
            
            if (cartSidebar.classList.contains('active')) {
                this.renderCart();
            }
        }

        processCheckout() {
            // In a real application, this would redirect to a checkout page
            this.showNotification('Proceeding to checkout...', 'success');
            console.log('Checkout items:', this.cart);
            
            // For demo purposes, simulate checkout
            setTimeout(() => {
                this.clearCart();
                this.toggleCart();
                this.showNotification('Order placed successfully!', 'success');
            }, 2000);
        }

        showNotification(message, type = 'success') {
            const container = document.querySelector('.toast-container');
            const toast = document.createElement('div');
            
            const icons = {
                success: 'check-circle',
                error: 'exclamation-circle',
                warning: 'exclamation-triangle',
                info: 'info-circle'
            };
            
            const colors = {
                success: '#4CAF50',
                error: '#F44336',
                warning: '#FF9800',
                info: '#2196F3'
            };
            
            toast.className = 'toast';
            toast.innerHTML = `
                <div class="toast-body d-flex align-items-center">
                    <i class="fas fa-${icons[type]} me-3" style="color: ${colors[type]}"></i>
                    <span>${message}</span>
                </div>
            `;
            
            container.appendChild(toast);
            
            // Remove after 3 seconds
            setTimeout(() => {
                toast.style.opacity = '0';
                toast.style.transform = 'translateX(100%)';
                setTimeout(() => toast.remove(), 300);
            }, 3000);
        }
    }

    // Initialize shopping cart
    const shoppingCart = new ShoppingCart();
    window.shoppingCart = shoppingCart; // Make available globally

    // ===== 3. Menu Filtering =====
    const menuFilter = document.querySelector('.menu-filter');
    const menuItems = document.querySelectorAll('.menu-item');
    
    if (menuFilter) {
        menuFilter.addEventListener('click', (e) => {
            if (!e.target.classList.contains('filter-btn')) return;
            
            // Update active button
            document.querySelectorAll('.filter-btn').forEach(btn => {
                btn.classList.remove('active');
            });
            e.target.classList.add('active');
            
            // Filter items
            const filter = e.target.getAttribute('data-filter');
            
            menuItems.forEach(item => {
                const category = item.getAttribute('data-category');
                
                if (filter === 'all' || category === filter) {
                    item.style.display = 'block';
                    setTimeout(() => {
                        item.style.opacity = '1';
                        item.style.transform = 'scale(1)';
                    }, 100);
                } else {
                    item.style.opacity = '0';
                    item.style.transform = 'scale(0.8)';
                    setTimeout(() => {
                        item.style.display = 'none';
                    }, 300);
                }
            });
        });
    }

    // ===== 4. Smooth Scrolling =====
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const href = this.getAttribute('href');
            
            if (href === '#' || href === '#!') return;
            
            e.preventDefault();
            const targetElement = document.querySelector(href);
            
            if (targetElement) {
                const offsetTop = targetElement.offsetTop - 80;
                
                window.scrollTo({
                    top: offsetTop,
                    behavior: 'smooth'
                });
                
                // Update active nav link
                if (href !== '#home') {
                    document.querySelectorAll('.nav-link').forEach(link => {
                        link.classList.remove('active');
                    });
                    this.classList.add('active');
                }
            }
        });
    });

    // ===== 5. Navbar Scroll Effect =====
    window.addEventListener('scroll', () => {
        const navbar = document.querySelector('.navbar');
        const backToTop = document.getElementById('backToTop');
        
        if (window.scrollY > 100) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
        
        // Back to top button
        if (window.scrollY > 500) {
            backToTop.classList.add('visible');
        } else {
            backToTop.classList.remove('visible');
        }
    });

    // ===== 6. Back to Top Button =====
    document.getElementById('backToTop').addEventListener('click', () => {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    });

    // ===== 7. Form Submissions =====
    const forms = document.querySelectorAll('form');
    
    forms.forEach(form => {
        form.addEventListener('submit', function(e) {
            e.preventDefault();
            
            // Basic validation
            let isValid = true;
            const requiredFields = this.querySelectorAll('[required]');
            
            requiredFields.forEach(field => {
                if (!field.value.trim()) {
                    isValid = false;
                    field.classList.add('is-invalid');
                } else {
                    field.classList.remove('is-invalid');
                }
            });
            
            if (isValid) {
                const submitBtn = this.querySelector('button[type="submit"]');
                const originalText = submitBtn.innerHTML;
                
                // Show loading state
                submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin me-2"></i>Processing...';
                submitBtn.disabled = true;
                
                // Simulate API call
                setTimeout(() => {
                    submitBtn.innerHTML = originalText;
                    submitBtn.disabled = false;
                    
                    // Show success message
                    let message = 'Form submitted successfully!';
                    
                    if (this.classList.contains('reservation-form')) {
                        message = 'Reservation confirmed! We\'ll send you a confirmation email.';
                    } else if (this.classList.contains('newsletter-form')) {
                        message = 'Thank you for subscribing to our newsletter!';
                        this.reset();
                    }
                    
                    shoppingCart.showNotification(message, 'success');
                }, 1500);
            }
        });
    });

    // ===== 8. Workshop Booking =====
    // Booking handlers consolidated below (enhanced) to match markup.

    // ===== 9. Roasting Steps Interaction =====
    const roastingSteps = document.querySelectorAll('.step');
    
    roastingSteps.forEach(step => {
        step.addEventListener('click', function() {
            // Remove active class from all steps
            roastingSteps.forEach(s => s.classList.remove('active'));
            
            // Add active class to clicked step
            this.classList.add('active');
            
            // In a real application, you would update content based on the step
            const stepNumber = this.getAttribute('data-step');
            console.log(`Showing step ${stepNumber} details`);
        });
    });

    // ===== 10. Lazy Loading Images =====
    if ('IntersectionObserver' in window) {
        const imageObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const img = entry.target;
                    if (img.dataset.src) {
                        img.src = img.dataset.src;
                        img.classList.add('loaded');
                    }
                    observer.unobserve(img);
                }
            });
        });
        
        document.querySelectorAll('img[loading="lazy"]').forEach(img => {
            imageObserver.observe(img);
        });
    }

    // ===== 11. Animate Elements on Scroll =====
    const animateOnScroll = () => {
        const elements = document.querySelectorAll('.animate-text');
        
        elements.forEach(element => {
            const elementTop = element.getBoundingClientRect().top;
            const elementVisible = 150;
            
            if (elementTop < window.innerHeight - elementVisible) {
                element.style.opacity = "1";
                element.style.transform = "translateY(0)";
            }
        });
    };

    // ===== 12. Workshop Stats Counter Animation =====
function animateWorkshopStats() {
    const counters = document.querySelectorAll('.stat-number');
    
    counters.forEach(counter => {
        const target = parseInt(counter.getAttribute('data-count'));
        const increment = target / 100;
        let current = 0;
        
        const updateCounter = () => {
            if (current < target) {
                current += increment;
                counter.textContent = Math.ceil(current);
                setTimeout(updateCounter, 20);
            } else {
                counter.textContent = target;
            }
        };
        
        updateCounter();
    });
}

// Trigger when workshops section is in view
const workshopObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            animateWorkshopStats();
            workshopObserver.unobserve(entry.target);
        }
    });
}, { threshold: 0.3 });

const workshopsSection = document.querySelector('.workshops-section');
if (workshopsSection) {
    workshopObserver.observe(workshopsSection);
}

// ===== 13. Workshop Image Gallery Interaction =====
document.querySelectorAll('.thumbnail-images').forEach(gallery => {
    const images = gallery.querySelectorAll('img');

    images.forEach((image) => {
        image.addEventListener('click', function() {
            const mainImage = this.closest('.workshop-images')?.querySelector('.main-image img');
            if (!mainImage) return;

            // Swap images
            const tempSrc = mainImage.src;
            mainImage.src = this.src;
            this.src = tempSrc;

            // Add animation effect
            mainImage.style.transform = 'scale(1.05)';
            setTimeout(() => {
                mainImage.style.transform = 'scale(1)';
            }, 300);
        });
    });
});

// ===== 14. Workshop Booking Enhancement =====
document.querySelectorAll('.btn-book-workshop').forEach(btn => {
    btn.addEventListener('click', function() {
        const workshopCard = this.closest('.workshop-card');
        const titleEl = workshopCard?.querySelector('.workshop-content h4, .workshop-content h5, h4, h5');
        const workshopTitle = titleEl ? titleEl.textContent.trim() : 'Workshop';

        // Try to read price from the details; fallback to 0
        let workshopPrice = 0;
        const priceEl = workshopCard?.querySelector('.workshop-details .text-center:last-child div') || workshopCard?.querySelector('.workshop-details .text-center:last-child span');
        if (priceEl) {
            workshopPrice = parseFloat(priceEl.textContent.replace(/[^0-9.]/g, '')) || 0;
        }

        shoppingCart.showNotification(`Booking "${workshopTitle}" workshop for $${workshopPrice.toFixed(2)}`, 'success');
        shoppingCart.addItem(`${workshopTitle} Workshop`, workshopPrice);

        // Animation effect
        if (workshopCard) {
            workshopCard.style.transform = 'scale(0.98)';
            setTimeout(() => {
                workshopCard.style.transform = 'translateY(-10px)';
            }, 300);
        }
    });
});

    // Run on scroll and initially
    window.addEventListener('scroll', animateOnScroll);
    animateOnScroll();

    console.log('Artisan Coffee Hub initialized successfully!');
});