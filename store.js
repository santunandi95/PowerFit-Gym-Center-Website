/* ============================================
   PowerFit Gym Center - store.js
   Product catalog, card rendering, filtering
   ============================================ */

/* ---- Product Data ---- */
const PRODUCTS = [
  {
    id: 1,
    name: 'Gold Whey Protein',
    category: 'Protein',
    price: 2499,
    originalPrice: 3299,
    rating: 4.8,
    reviews: 342,
    badge: 'hot',
    badgeLabel: '🔥 Best Seller',
    image: '../images/whey_protein.png',
    description: 'Premium 100% whey protein isolate with 25g protein per serving. Supports muscle recovery and growth.',
    flavors: ['Chocolate', 'Vanilla', 'Strawberry'],
    weight: '1kg',
  },
  {
    id: 2,
    name: 'Creatine Monohydrate',
    category: 'Performance',
    price: 999,
    originalPrice: 1499,
    rating: 4.9,
    reviews: 218,
    badge: 'new',
    badgeLabel: '✨ New',
    image: '../images/creatine.png',
    description: 'Micronized creatine monohydrate for maximum absorption. Increases strength and power output.',
    flavors: ['Unflavored'],
    weight: '500g',
  },
  {
    id: 3,
    name: 'Extreme Mass Gainer',
    category: 'Mass Gainer',
    price: 1899,
    originalPrice: 2499,
    rating: 4.6,
    reviews: 156,
    badge: 'sale',
    badgeLabel: '🏷️ Sale',
    image: '../images/mass_gainer.png',
    description: 'High-calorie weight gainer with 50g protein and 250g carbs per serving. Ideal for hard gainers.',
    flavors: ['Chocolate', 'Vanilla', 'Cookies & Cream'],
    weight: '3kg',
  },
  {
    id: 4,
    name: 'BCAA 2:1:1 Ratio',
    category: 'Recovery',
    price: 1299,
    originalPrice: 1799,
    rating: 4.7,
    reviews: 187,
    badge: 'hot',
    badgeLabel: '⚡ Popular',
    image: '../images/bcaa.png',
    description: 'Optimal 2:1:1 BCAA ratio to reduce muscle soreness, prevent catabolism & improve endurance.',
    flavors: ['Watermelon', 'Blue Raspberry', 'Mango'],
    weight: '400g',
  },
  {
    id: 5,
    name: 'Pre Workout Ignite',
    category: 'Pre Workout',
    price: 1599,
    originalPrice: 2199,
    rating: 4.5,
    reviews: 274,
    badge: 'hot',
    badgeLabel: '💥 Top Rated',
    image: '../images/preworkout.png',
    description: 'Explosive energy formula with beta-alanine, caffeine and L-citrulline for maximum performance.',
    flavors: ['Fruit Punch', 'Green Apple', 'Grape'],
    weight: '300g',
  },
];

/* ---- Store Page Init ---- */
document.addEventListener('DOMContentLoaded', () => {
  const grid = document.getElementById('productsGrid');
  if (!grid) return;

  renderProducts(PRODUCTS);
  initFilters();
  initSkeletonRemoval();
});

/* ---- Render Products ---- */
function renderProducts(products) {
  const grid = document.getElementById('productsGrid');
  if (!grid) return;

  if (products.length === 0) {
    grid.innerHTML = `<div style="grid-column:1/-1; text-align:center; padding:60px; color:var(--text-secondary)">
      <div style="font-size:48px;margin-bottom:12px">🔍</div>
      <p>No products match your filter. Try another category.</p>
    </div>`;
    return;
  }

  grid.innerHTML = products.map(p => `
    <div class="product-card reveal stagger-${(p.id % 5) + 1}" data-category="${p.category}" data-id="${p.id}">
      ${p.badge ? `<div class="product-badge badge-${p.badge}">${p.badgeLabel}</div>` : ''}
      <div class="product-img-wrap">
        <img src="${p.image}" alt="${p.name}" loading="lazy" onerror="this.src='../images/whey_protein.png'">
        <div class="product-quick-add">
          <button class="btn btn-primary btn-sm w-100" onclick="addToCart(${p.id})">🛒 Add to Cart</button>
        </div>
      </div>
      <div class="product-info">
        <div class="product-category">${p.category}</div>
        <div class="product-name">${p.name}</div>
        <div class="product-desc">${p.description}</div>
        <div class="product-rating">
          <span class="stars">${renderStars(p.rating)}</span>
          <span class="rating-count">${p.rating} (${p.reviews})</span>
        </div>
        <div class="product-footer">
          <div class="product-price">
            <span class="price-current">₹${p.price.toLocaleString()}</span>
            <span class="price-original">₹${p.originalPrice.toLocaleString()}</span>
          </div>
          <button class="btn-add-cart" onclick="addToCart(${p.id})">
            <span>+</span> Cart
          </button>
        </div>
      </div>
    </div>
  `).join('');

  /* Re-trigger reveal observer for new elements */
  document.querySelectorAll('.reveal').forEach(el => {
    el.classList.remove('visible');
  });
  setTimeout(() => {
    if (typeof initRevealOnScroll === 'function') initRevealOnScroll();
  }, 50);
}

/* ---- Star Rating HTML ---- */
function renderStars(rating) {
  const full  = Math.floor(rating);
  const half  = rating % 1 >= 0.5;
  const empty = 5 - full - (half ? 1 : 0);
  return '★'.repeat(full) + (half ? '½' : '') + '☆'.repeat(empty);
}

/* ---- Filter Tabs ---- */
function initFilters() {
  const tabs = document.querySelectorAll('.filter-tab');
  if (!tabs.length) return;

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      const cat = tab.dataset.filter;
      const filtered = cat === 'all' ? PRODUCTS : PRODUCTS.filter(p => p.category === cat);
      renderProducts(filtered);
    });
  });
}

/* ---- Remove Skeletons ---- */
function initSkeletonRemoval() {
  const skeletons = document.querySelectorAll('.product-skeleton');
  setTimeout(() => skeletons.forEach(s => s.remove()), 600);
}

/* ============================================
   ADD TO CART (global, used on home + store)
   ============================================ */
function addToCart(productId) {
  const product = PRODUCTS.find(p => p.id === productId);
  if (!product) return;

  let cart = JSON.parse(localStorage.getItem('pf_cart') || '[]');
  const existing = cart.find(item => item.id === productId);

  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ id: product.id, name: product.name, price: product.price, image: product.image, qty: 1, category: product.category });
  }

  localStorage.setItem('pf_cart', JSON.stringify(cart));
  updateCartBadge();
  showToast(`${product.name} added to cart!`, 'cart');
}

/* Expose globally */
window.addToCart    = addToCart;
window.PRODUCTS     = PRODUCTS;
window.renderStars  = renderStars;
