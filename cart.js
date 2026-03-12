/* ============================================
   PowerFit Gym Center - cart.js
   Cart management: add, remove, update qty,
   subtotal, tax, checkout product dropdown,
   all state persisted in localStorage
   ============================================ */

const CART_KEY = 'pf_cart';
const TAX_RATE = 0.18; /* 18% GST */

/* ---- Get / Set Cart ---- */
function getCart()       { return JSON.parse(localStorage.getItem(CART_KEY) || '[]'); }
function saveCart(cart)  { localStorage.setItem(CART_KEY, JSON.stringify(cart)); updateCartBadge(); }

/* ---- Add Item ---- */
function addToCartById(id, qty = 1) {
  const product = (window.PRODUCTS || []).find(p => p.id === id);
  if (!product) return;
  const cart = getCart();
  const existing = cart.find(i => i.id === id);
  if (existing) existing.qty += qty;
  else cart.push({ id: product.id, name: product.name, price: product.price, image: product.image, qty, category: product.category });
  saveCart(cart);
  showToast(`${product.name} added to cart!`, 'cart');
}

/* ---- Remove Item ---- */
function removeFromCart(id) {
  const cart = getCart().filter(i => i.id !== id);
  saveCart(cart);
  renderCartPage();
  showToast('Item removed from cart.', 'info');
}

/* ---- Update Quantity ---- */
function updateQty(id, delta) {
  const cart = getCart();
  const item  = cart.find(i => i.id === id);
  if (!item) return;
  item.qty = Math.max(1, item.qty + delta);
  saveCart(cart);
  renderCartPage();
}

/* ---- Calculations ---- */
function getSubtotal(cart) { return cart.reduce((sum, i) => sum + i.price * i.qty, 0); }
function getTax(subtotal)  { return parseFloat((subtotal * TAX_RATE).toFixed(2)); }
function getTotal(cart)    { const sub = getSubtotal(cart); return sub + getTax(sub); }

/* ---- Render Cart Page ---- */
function renderCartPage() {
  const wrap = document.getElementById('cartContent');
  if (!wrap) return;

  const cart = getCart();

  if (cart.length === 0) {
    wrap.innerHTML = `
      <div class="cart-empty">
        <div class="cart-empty-icon">🛒</div>
        <div class="cart-empty-title">Your Cart is Empty</div>
        <p class="cart-empty-text">Looks like you haven't added anything yet.</p>
        <a href="store.html" class="btn btn-primary mt-3">Shop Now</a>
      </div>`;
    updateSummary(cart);
    return;
  }

  wrap.innerHTML = `
    <div class="cart-table-wrap">
      <table class="cart-table">
        <thead>
          <tr>
            <th>Product</th>
            <th>Price</th>
            <th>Quantity</th>
            <th>Total</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          ${cart.map(item => `
            <tr data-id="${item.id}">
              <td>
                <div class="cart-product">
                  <img class="cart-product-img" src="${item.image}" alt="${item.name}" onerror="this.src='../images/whey_protein.png'">
                  <div>
                    <div class="cart-product-name">${item.name}</div>
                    <div class="cart-product-sub">${item.category}</div>
                  </div>
                </div>
              </td>
              <td><span class="cart-item-price">₹${item.price.toLocaleString()}</span></td>
              <td>
                <div class="qty-control">
                  <button class="qty-btn" onclick="updateQty(${item.id}, -1)">−</button>
                  <span class="qty-value">${item.qty}</span>
                  <button class="qty-btn" onclick="updateQty(${item.id},  1)">+</button>
                </div>
              </td>
              <td><span class="cart-item-price">₹${(item.price * item.qty).toLocaleString()}</span></td>
              <td><button class="cart-remove" onclick="removeFromCart(${item.id})" title="Remove">🗑️</button></td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>
    <div style="margin-top:24px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:12px;">
      <a href="store.html" class="btn btn-outline btn-sm">← Continue Shopping</a>
      <button onclick="clearCart()" class="btn btn-outline btn-sm" style="color:var(--accent-red);border-color:var(--accent-red)">🗑️ Clear Cart</button>
    </div>
  `;

  updateSummary(cart);
  populateCheckoutDropdown(cart);
}

/* ---- Update Order Summary Panel ---- */
function updateSummary(cart) {
  const subtotal = getSubtotal(cart);
  const tax      = getTax(subtotal);
  const total    = subtotal + tax;

  const set = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
  set('summarySubtotal', `₹${subtotal.toLocaleString()}`);
  set('summaryTax',      `₹${tax.toLocaleString()}`);
  set('summaryTotal',    `₹${total.toLocaleString()}`);
  set('summaryItems',    `${cart.reduce((s, i) => s + i.qty, 0)} item(s)`);

  const checkoutBtn = document.getElementById('checkoutBtn');
  if (checkoutBtn) checkoutBtn.disabled = cart.length === 0;
}

/* ---- Clear Cart ---- */
function clearCart() {
  if (!confirm('Remove all items from cart?')) return;
  saveCart([]);
  renderCartPage();
  showToast('Cart cleared.', 'info');
}

/* ---- Coupon Code (demo) ---- */
function applyCoupon() {
  const input = document.getElementById('couponInput');
  if (!input) return;
  const code = input.value.trim().toUpperCase();
  const valid = { 'POWER10': 10, 'FIT20': 20, 'GYM15': 15 };
  if (valid[code]) {
    showToast(`Coupon applied! ${valid[code]}% off`, 'success');
  } else {
    showToast('Invalid coupon code.', 'error');
  }
}

/* ---- Populate Checkout Product Dropdown ---- */
function populateCheckoutDropdown(cart) {
  const sel = document.getElementById('checkoutProduct');
  if (!sel) return;
  sel.innerHTML = '<option value="">-- Select Product --</option>' +
    cart.map(i => `<option value="${i.id}">${i.name} (₹${i.price.toLocaleString()})</option>`).join('');
}

/* ---- Checkout Form Validation ---- */
function initCheckoutForm() {
  const form = document.getElementById('checkoutForm');
  if (!form) return;

  /* Populate cart dropdown */
  const cart = getCart();
  populateCheckoutDropdown(cart);

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    let valid = true;

    const required = ['fullName', 'email', 'phone', 'address', 'checkoutProduct', 'qty'];
    required.forEach(id => {
      const el  = document.getElementById(id);
      const err = document.getElementById(id + 'Error');
      if (!el) return;
      if (!el.value.trim()) {
        el.classList.add('error');
        if (err) { err.textContent = 'This field is required.'; err.classList.add('show'); }
        valid = false;
      } else {
        el.classList.remove('error');
        if (err) err.classList.remove('show');
      }
    });

    /* Email format */
    const emailEl  = document.getElementById('email');
    const emailErr = document.getElementById('emailError');
    if (emailEl?.value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailEl.value)) {
      emailEl.classList.add('error');
      if (emailErr) { emailErr.textContent = 'Enter a valid email address.'; emailErr.classList.add('show'); }
      valid = false;
    }

    /* Phone format */
    const phoneEl  = document.getElementById('phone');
    const phoneErr = document.getElementById('phoneError');
    if (phoneEl?.value && !/^\+?[\d\s\-]{10,}$/.test(phoneEl.value)) {
      phoneEl.classList.add('error');
      if (phoneErr) { phoneErr.textContent = 'Enter a valid phone number.'; phoneErr.classList.add('show'); }
      valid = false;
    }

    if (!valid) { showToast('Please fill all required fields correctly.', 'error'); return; }

    /* Success */
    const successPanel = document.getElementById('orderSuccess');
    if (successPanel) {
      form.style.display = 'none';
      successPanel.style.display = 'block';
      successPanel.scrollIntoView({ behavior: 'smooth' });
    }
    saveCart([]);        /* Clear cart on order */
    updateCartBadge();
    showToast('🎉 Order placed successfully!', 'success', 5000);
  });
}

/* ---- Auth Form (Login/Signup) ---- */
function initAuthForms() {
  /* Tab switching */
  document.querySelectorAll('.auth-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.auth-tab').forEach(t => t.classList.remove('active'));
      document.querySelectorAll('.auth-panel').forEach(p => p.classList.remove('active'));
      tab.classList.add('active');
      const target = document.getElementById(tab.dataset.target);
      if (target) target.classList.add('active');
    });
  });

  /* Login submit (demo) */
  const loginForm = document.getElementById('loginForm');
  if (loginForm) {
    loginForm.addEventListener('submit', (e) => {
      e.preventDefault();
      showToast('Logged in successfully! Welcome back 💪', 'success');
    });
  }

  /* Signup submit (demo) */
  const signupForm = document.getElementById('signupForm');
  if (signupForm) {
    signupForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const pass = document.getElementById('signupPass')?.value;
      const conf = document.getElementById('signupConfirm')?.value;
      if (pass !== conf) { showToast('Passwords do not match.', 'error'); return; }
      showToast('Account created! Welcome to PowerFit 🏋️', 'success');
    });
  }
}

/* ---- Contact Form ---- */
function initContactForm() {
  const form = document.getElementById('contactForm');
  if (!form) return;
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    showToast('✅ Message sent! We\'ll reply within 24 hours.', 'success');
    form.reset();
  });
}

/* ---- DOMContentLoaded ---- */
document.addEventListener('DOMContentLoaded', () => {
  renderCartPage();
  initCheckoutForm();
  initAuthForms();
  initContactForm();
});

/* ---- Expose globals ---- */
window.removeFromCart = removeFromCart;
window.updateQty      = updateQty;
window.clearCart      = clearCart;
window.applyCoupon    = applyCoupon;
window.getCart        = getCart;
