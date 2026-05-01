// Navbar scroll effect
window.addEventListener('scroll', () => {
    const header = document.getElementById('navbar');
    if (window.scrollY > 50) {
        header.classList.add('scrolled');
    } else {
        header.classList.remove('scrolled');
    }
});

// Basic Modal Logic
function openModal(modalId) {
    const modal = document.getElementById(modalId);
    if(modal) {
        modal.classList.add('active');
        document.body.style.overflow = 'hidden'; // Prevent scrolling
    }
}

function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if(modal) {
        modal.classList.remove('active');
        document.body.style.overflow = 'auto'; // Re-enable scrolling
    }
}

function switchModal(closeId, openId) {
    closeModal(closeId);
    setTimeout(() => {
        openModal(openId);
    }, 300); // Wait for transition
}

// Close modals when clicking outside
window.onclick = function(event) {
    if (event.target.classList.contains('modal-overlay')) {
        event.target.classList.remove('active');
        document.body.style.overflow = 'auto';
    }
}

// Color Swatch Logic (Card level)
document.querySelectorAll('.swatch').forEach(swatch => {
    swatch.addEventListener('click', (e) => {
        e.stopPropagation(); // Prevent opening PDP
        const card = e.target.closest('.product-card');
        
        card.querySelectorAll('.swatch').forEach(s => s.classList.remove('active'));
        e.target.classList.add('active');
        
        const newImgSrc = e.target.getAttribute('data-img');
        const mainImg = card.querySelector('.main-img');
        
        mainImg.style.opacity = '0';
        setTimeout(() => {
            mainImg.src = newImgSrc;
            mainImg.style.opacity = '1';
        }, 150);
    });
});

// PDP Logic
let currentProduct = null;

document.querySelectorAll('.product-image-container, .product-name').forEach(el => {
    el.addEventListener('click', (e) => {
        if(e.target.classList.contains('add-to-cart-btn') || e.target.classList.contains('swatch')) return;
        
        const card = e.target.closest('.product-card');
        const title = card.querySelector('.product-name').innerText;
        const price = card.querySelector('.product-price').innerText;
        
        // Find active swatch for the image and color
        const activeSwatch = card.querySelector('.swatch.active');
        const imgSrc = activeSwatch ? activeSwatch.getAttribute('data-img') : card.querySelector('.main-img').src;
        const color = activeSwatch ? activeSwatch.getAttribute('data-color') : 'black';
        
        // Store current product data
        currentProduct = {
            title: title,
            price: price,
            baseImg: imgSrc.replace('_white', '_black').replace('_black', ''), // store base name logic if needed, but let's just pass data
            color: color,
            priceNum: parseInt(price.replace(/[^0-9]/g, ''))
        };
        
        // Populate PDP
        document.getElementById('pdp-title').innerText = title;
        document.getElementById('pdp-price').innerText = price;
        document.getElementById('pdp-img').src = imgSrc;
        
        // Clone swatches from card to PDP
        const pdpSwatches = document.getElementById('pdp-color-swatches');
        pdpSwatches.innerHTML = card.querySelector('.color-swatches').innerHTML;
        
        // Add listeners to PDP swatches
        pdpSwatches.querySelectorAll('.swatch').forEach(s => {
            s.addEventListener('click', (event) => {
                pdpSwatches.querySelectorAll('.swatch').forEach(sw => sw.classList.remove('active'));
                event.target.classList.add('active');
                
                const newSrc = event.target.getAttribute('data-img');
                const pdpImg = document.getElementById('pdp-img');
                pdpImg.style.opacity = '0';
                setTimeout(() => {
                    pdpImg.src = newSrc;
                    pdpImg.style.opacity = '1';
                }, 150);
                
                currentProduct.color = event.target.getAttribute('data-color');
            });
        });
        
        // Reset size selection
        document.querySelectorAll('.size-btn').forEach(btn => btn.classList.remove('active'));
        document.querySelectorAll('.size-btn')[1].classList.add('active'); // Default M
        
        openModal('pdp-modal');
    });
});

function selectSize(element) {
    document.querySelectorAll('.size-btn').forEach(btn => btn.classList.remove('active'));
    element.classList.add('active');
}

// Add original card add-to-cart btn functionality (Quick Add)
document.querySelectorAll('.add-to-cart-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const card = e.target.closest('.product-card');
        const title = card.querySelector('.product-name').innerText;
        const priceStr = card.querySelector('.product-price').innerText;
        const activeSwatch = card.querySelector('.swatch.active');
        const color = activeSwatch ? activeSwatch.getAttribute('data-color') : 'black';
        const imgSrc = activeSwatch ? activeSwatch.getAttribute('data-img') : card.querySelector('.main-img').src;
        
        addItemToCart({
            title: title,
            price: parseInt(priceStr.replace(/[^0-9]/g, '')),
            color: color,
            size: 'M', // default size for quick add
            img: imgSrc,
            qty: 1
        });
        
        const originalText = e.target.innerText;
        e.target.innerText = 'ADDED!';
        e.target.style.backgroundColor = '#4CAF50';
        e.target.style.color = '#fff';
        
        setTimeout(() => {
            e.target.innerText = originalText;
            e.target.style.backgroundColor = '';
            e.target.style.color = '';
            openCart();
        }, 1000);
    });
});


// Cart Logic
let cart = [];

function openCart() {
    document.getElementById('cart-sidebar').classList.add('active');
    document.getElementById('cart-overlay').classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeCart() {
    document.getElementById('cart-sidebar').classList.remove('active');
    document.getElementById('cart-overlay').classList.remove('active');
    document.body.style.overflow = 'auto';
}

function addToCartFromPDP() {
    const size = document.querySelector('.size-btn.active').innerText;
    const pdpImg = document.getElementById('pdp-img').src;
    const color = document.querySelector('#pdp-color-swatches .swatch.active').getAttribute('data-color');
    
    addItemToCart({
        title: currentProduct.title,
        price: currentProduct.priceNum,
        color: color,
        size: size,
        img: pdpImg,
        qty: 1
    });
    
    closeModal('pdp-modal');
    openCart();
}

function addItemToCart(newItem) {
    // Check if item already exists with same size and color
    const existingIndex = cart.findIndex(item => item.title === newItem.title && item.size === newItem.size && item.color === newItem.color);
    
    if (existingIndex > -1) {
        cart[existingIndex].qty += 1;
    } else {
        cart.push(newItem);
    }
    
    renderCart();
}

function removeItem(index) {
    cart.splice(index, 1);
    renderCart();
}

function renderCart() {
    const container = document.getElementById('cart-items-container');
    const totalEl = document.getElementById('cart-total-price');
    const countEl = document.getElementById('cart-count');
    
    if (cart.length === 0) {
        container.innerHTML = '<div class="empty-cart-msg">Your cart is currently empty.</div>';
        totalEl.innerText = '₩ 0';
        countEl.innerText = '0';
        return;
    }
    
    let html = '';
    let total = 0;
    let totalCount = 0;
    
    cart.forEach((item, index) => {
        total += item.price * item.qty;
        totalCount += item.qty;
        
        html += `
        <div class="cart-item">
            <img src="${item.img}" alt="${item.title}" class="cart-item-img">
            <div class="cart-item-details">
                <h4 class="cart-item-title">${item.title}</h4>
                <div class="cart-item-price">₩ ${item.price.toLocaleString()}</div>
                <div class="cart-item-options">Color: ${item.color} | Size: ${item.size} | Qty: ${item.qty}</div>
                <button class="remove-item-btn" onclick="removeItem(${index})">Remove</button>
            </div>
        </div>
        `;
    });
    
    container.innerHTML = html;
    totalEl.innerText = `₩ ${total.toLocaleString()}`;
    countEl.innerText = totalCount;
}

// Auth and Local Storage Logic
function getSavedUsers() {
    return JSON.parse(localStorage.getItem('apex_users') || '[]');
}

function saveUsers(users) {
    localStorage.setItem('apex_users', JSON.stringify(users));
}

function getCurrentUser() {
    return JSON.parse(localStorage.getItem('apex_current_user'));
}

function setCurrentUser(user) {
    if (user) {
        localStorage.setItem('apex_current_user', JSON.stringify(user));
    } else {
        localStorage.removeItem('apex_current_user');
    }
    updateNavUI();
}

function updateNavUI() {
    const user = getCurrentUser();
    const authButtons = document.getElementById('auth-buttons');
    if(authButtons) {
        if(user) {
            authButtons.innerHTML = `
                <span style="font-weight:600; letter-spacing:1px; color:var(--text-muted);">반갑습니다, <span style="color:var(--text-main);">${user.name}</span>님</span>
                <a href="#" class="login-btn" onclick="logout()">LOGOUT</a>
            `;
        } else {
            authButtons.innerHTML = `
                <a href="#" class="login-btn" onclick="openModal('login-modal')">LOGIN</a>
                <a href="#" class="signup-btn" onclick="openModal('signup-modal')">SIGN UP</a>
            `;
        }
    }
}

function logout() {
    setCurrentUser(null);
}

// Initialize UI on load
updateNavUI();

// Auth Form Handling
function handleAuth(event, type) {
    event.preventDefault();
    const btn = event.target.querySelector('button[type="submit"]');
    const originalText = btn.innerText;
    
    // Clear errors
    const errorDiv = document.getElementById(type + '-error');
    errorDiv.innerText = '';
    
    const email = document.getElementById(type + '-email').value.trim();
    const password = document.getElementById(type + '-password').value;
    
    let users = getSavedUsers();
    
    if (type === 'signup') {
        const name = document.getElementById('signup-name').value.trim();
        if (users.find(u => u.email === email)) {
            errorDiv.innerText = '이미 가입된 이메일입니다.';
            return;
        }
        
        const newUser = { name, email, password };
        users.push(newUser);
        saveUsers(users);
        
        // Auto login
        setCurrentUser(newUser);
        
    } else if (type === 'login') {
        const user = users.find(u => u.email === email);
        if (!user || user.password !== password) {
            errorDiv.innerText = '이메일 또는 비밀번호가 일치하지 않습니다.';
            return;
        }
        setCurrentUser(user);
    }
    
    // Success animation
    btn.innerText = 'SUCCESS!';
    btn.style.backgroundColor = '#4CAF50';
    btn.style.color = '#fff';
    
    setTimeout(() => {
        closeModal(type + '-modal');
        
        setTimeout(() => {
            btn.innerText = originalText;
            btn.style.backgroundColor = '';
            btn.style.color = '';
            event.target.reset();
        }, 300);
        
    }, 1000);
}
