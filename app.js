const products = [
  {
    id: "headphones",
    name: "Wireless Headphones",
    category: "Audio",
    image: "assets/products/headphones.png",
    rating: 4.8,
    reviews: 238,
    original: 89.99,
    final: 64.99,
    stores: [
      { name: "Walmart", price: 64.99, best: true },
      { name: "Best Buy", price: 84.99 },
      { name: "Amazon", price: 89.99 },
    ],
  },
  {
    id: "smartwatch",
    name: "Smartwatch Pro",
    category: "Wearable",
    image: "assets/products/smartwatch.png",
    rating: 4.7,
    reviews: 164,
    original: 149.99,
    final: 119.99,
    stores: [
      { name: "Amazon", price: 119.99, best: true },
      { name: "Target", price: 132.99 },
      { name: "Best Buy", price: 149.99 },
    ],
  },
  {
    id: "sneakers",
    name: "Street Runner Sneakers",
    category: "Footwear",
    image: "assets/products/sneakers.png",
    rating: 4.6,
    reviews: 91,
    original: 129.99,
    final: 96.99,
    stores: [
      { name: "Foot Locker", price: 96.99, best: true },
      { name: "Amazon", price: 112.99 },
      { name: "Nike", price: 129.99 },
    ],
  },
  {
    id: "warhammer40k",
    name: "Warhammer 40K Action Figure",
    category: "Collectibles",
    image: "assets/products/warhammer40k.png",
    rating: 4.9,
    reviews: 142,
    original: 79.99,
    final: 59.99,
    stores: [
      { name: "Amazon", price: 59.99, best: true },
      { name: "JOYTOY Official", price: 69.99 },
      { name: "eBay", price: 79.99 },
    ],
  },
  {
    id: "gundam",
    name: "Bandai Gundam Model Kit",
    category: "Collectibles",
    image: "assets/products/gundam.png",
    rating: 4.8,
    reviews: 187,
    original: 89.99,
    final: 69.99,
    stores: [
      { name: "Amazon", price: 69.99, best: true },
      { name: "HobbyLink Japan", price: 74.99 },
      { name: "Bandai Official", price: 89.99 },
    ],
  },
  {
    id: "camera",
    name: "Mirrorless Camera",
    category: "Electronics",
    image: "assets/products/camera.png",
    rating: 4.9,
    reviews: 72,
    original: 499.99,
    final: 429.99,
    stores: [
      { name: "Amazon", price: 429.99, best: true },
      { name: "Best Buy", price: 469.99 },
      { name: "B&H", price: 499.99 },
    ],
  },
  {
    id: "backpack",
    name: "Everyday Backpack",
    category: "Bags",
    image: "assets/products/backpack.png",
    rating: 4.5,
    reviews: 203,
    original: 69.99,
    final: 52.99,
    stores: [
      { name: "Target", price: 52.99, best: true },
      { name: "Amazon", price: 59.99 },
      { name: "Walmart", price: 69.99 },
    ],
  },
  {
    id: "phone",
    name: "Pocket Phone 5G",
    category: "Electronics",
    image: "assets/products/phone.png",
    rating: 4.8,
    reviews: 316,
    original: 899.99,
    final: 819.99,
    stores: [
      { name: "Amazon", price: 819.99, best: true },
      { name: "Best Buy", price: 859.99 },
      { name: "Verizon", price: 899.99 },
    ],
  },
];

const state = {
  category: "All",
  search: "",
  sort: "savings",
  watchlist: new Set(load("phinis-watchlist", [])),
  cart: new Map(Object.entries(load("phinis-cart", {}))),
  priceDrops: {},
};

const grid = document.querySelector("#productGrid");
const categoryChips = document.querySelector("#categoryChips");
const searchInput = document.querySelector("#searchInput");
const sortSelect = document.querySelector("#sortSelect");
const watchlistButton = document.querySelector("#watchlistButton");
const cartButton = document.querySelector("#cartButton");
const showWatchlist = document.querySelector("#showWatchlist");
const watchlistDrawer = document.querySelector("#watchlistDrawer");
const cartDrawer = document.querySelector("#cartDrawer");
const drawerOverlay = document.querySelector("#drawerOverlay");
const watchlistBody = document.querySelector("#watchlistBody");
const cartBody = document.querySelector("#cartBody");
const cartFooter = document.querySelector("#cartFooter");
const watchlistCount = document.querySelector("#watchlistCount");
const cartCount = document.querySelector("#cartCount");
const toast = document.querySelector("#toast");

function load(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}

function save(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function icon(name) {
  const paths = {
    compare: '<circle cx="12" cy="12" r="9"/><path d="m6 8 3 3 3-3M6 16l3-3 3 3"/>',
    watch: '<path d="M6 8 8 3h8l2 5"/><path d="M4 7h16v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1Z"/><path d="M9 11h6"/>',
    cart: '<path d="M3 4h2l2 11h11l2-8H6"/><circle cx="9" cy="20" r="1"/><circle cx="17" cy="20" r="1"/>',
  };
  return `<svg aria-hidden="true" viewBox="0 0 24 24">${paths[name] || ""}</svg>`;
}

function currentPrice(product) {
  return Number(state.priceDrops[product.id] || product.final);
}

function savings(product) {
  return product.original - currentPrice(product);
}

function productCard(product) {
  const final = currentPrice(product);
  const saved = savings(product);
  const percent = Math.round((saved / product.original) * 100);
  const watched = state.watchlist.has(product.id);
  const compareRows = product.stores
    .map(
      (store) => `
        <div class="compare-row ${store.best ? "best" : ""}">
          <span>${store.name}${store.best ? " · Lowest" : ""}</span>
          <strong>$${store.price.toFixed(2)}</strong>
        </div>
      `,
    )
    .join("");

  return `
    <article class="product-card" data-id="${product.id}">
      <div class="product-image-wrap">
        <img src="${product.image}" alt="${product.name}" loading="lazy" />
        <span class="savings-badge">Save ${percent}%</span>
      </div>
      <div class="product-body">
        <p class="product-category">${product.category}</p>
        <h3 class="product-name">${product.name}</h3>
        <p class="product-rating">${product.rating} ★ · ${product.reviews} reviews</p>
        <div class="price-row">
          <span class="final-price">$${final.toFixed(2)}</span>
          <span class="original-price">$${product.original.toFixed(2)}</span>
        </div>
        <button class="compare-toggle" data-action="compare">
          ${icon("compare")} Compare prices
        </button>
        <div class="compare-panel">${compareRows}</div>
        <div class="card-actions">
          <button class="card-button secondary ${watched ? "active" : ""}" data-action="watch">
            ${icon("watch")} ${watched ? "Watching" : "Watch"}
          </button>
          <button class="card-button primary" data-action="cart">
            ${icon("cart")} Add to cart
          </button>
        </div>
      </div>
    </article>
  `;
}

function renderCategories() {
  const categories = ["All", ...new Set(products.map((product) => product.category))];
  categoryChips.innerHTML = categories
    .map(
      (category) => `
        <button class="chip ${state.category === category ? "active" : ""}" data-category="${category}">
          ${category}
        </button>
      `,
    )
    .join("");
}

function filteredProducts() {
  const query = state.search.trim().toLowerCase();
  const list = products.filter((product) => {
    const matchesCategory = state.category === "All" || product.category === state.category;
    const matchesSearch =
      !query ||
      product.name.toLowerCase().includes(query) ||
      product.category.toLowerCase().includes(query);
    return matchesCategory && matchesSearch;
  });

  return list.sort((a, b) => {
    if (state.sort === "low") return currentPrice(a) - currentPrice(b);
    if (state.sort === "high") return currentPrice(b) - currentPrice(a);
    if (state.sort === "name") return a.name.localeCompare(b.name);
    return savings(b) - savings(a);
  });
}

function renderProducts() {
  const list = filteredProducts();
  grid.innerHTML = list.map(productCard).join("");
  if (!list.length) {
    grid.innerHTML = `
      <div class="drawer-empty" style="grid-column:1/-1">
        No products found.
      </div>
    `;
  }
}

function renderWatchlist() {
  const items = products.filter((product) => state.watchlist.has(product.id));
  watchlistBody.innerHTML = items.length
    ? items
        .map(
          (product) => `
            <div class="drawer-item">
              <img src="${product.image}" alt="${product.name}" />
              <div>
                <h3>${product.name}</h3>
                <p>Watching for a lower price</p>
              </div>
              <strong>$${currentPrice(product).toFixed(2)}</strong>
              <button class="item-remove" data-remove-watch="${product.id}" aria-label="Remove ${product.name}">×</button>
            </div>
          `,
        )
        .join("")
    : `<div class="drawer-empty">Your watchlist is empty.</div>`;
}

function renderCart() {
  const entries = [...state.cart.entries()]
    .map(([id, quantity]) => {
      const product = products.find((item) => item.id === id);
      return product ? { product, quantity: Number(quantity) || 1 } : null;
    })
    .filter(Boolean);

  cartBody.innerHTML = entries.length
    ? entries
        .map(
          ({ product, quantity }) => `
            <div class="drawer-item">
              <img src="${product.image}" alt="${product.name}" />
              <div>
                <h3>${product.name}</h3>
                <p>Qty ${quantity} · $${currentPrice(product).toFixed(2)} each</p>
              </div>
              <strong>$${(currentPrice(product) * quantity).toFixed(2)}</strong>
              <button class="item-remove" data-remove-cart="${product.id}" aria-label="Remove ${product.name}">×</button>
            </div>
          `,
        )
        .join("")
    : `<div class="drawer-empty">Your cart is empty.</div>`;

  const original = entries.reduce((sum, { product, quantity }) => sum + product.original * quantity, 0);
  const final = entries.reduce((sum, { product, quantity }) => sum + currentPrice(product) * quantity, 0);
  cartFooter.innerHTML = entries.length
    ? `
      <div class="summary-row"><span>Original total</span><span>$${original.toFixed(2)}</span></div>
      <div class="summary-row"><span>Phinis savings</span><span>$${(original - final).toFixed(2)}</span></div>
      <div class="summary-row total"><span>Final total</span><span>$${final.toFixed(2)}</span></div>
      <button class="checkout-button" id="checkoutButton">Checkout</button>
    `
    : "";
}

function updateCounts() {
  watchlistCount.textContent = state.watchlist.size;
  cartCount.textContent = state.cart.size;
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => toast.classList.remove("show"), 2200);
}

function openDrawer(drawer) {
  document.querySelectorAll(".drawer").forEach((item) => item.classList.remove("open"));
  drawer.classList.add("open");
  drawerOverlay.classList.add("open");
}

function closeDrawer() {
  document.querySelectorAll(".drawer").forEach((item) => item.classList.remove("open"));
  drawerOverlay.classList.remove("open");
}

function toggleWatchlist(id) {
  const product = products.find((item) => item.id === id);
  if (state.watchlist.has(id)) {
    state.watchlist.delete(id);
    showToast(`${product.name} removed from watchlist`);
  } else {
    state.watchlist.add(id);
    showToast(`${product.name} added to watchlist`);
  }
  save("phinis-watchlist", [...state.watchlist]);
  renderProducts();
  renderWatchlist();
  updateCounts();
}

function addToCart(id) {
  const product = products.find((item) => item.id === id);
  state.cart.set(id, (state.cart.get(id) || 0) + 1);
  save("phinis-cart", Object.fromEntries(state.cart));
  showToast(`${product.name} added to cart`);
  renderCart();
  updateCounts();
}

function simulatePriceDrops() {
  const watched = products.filter((product) => state.watchlist.has(product.id));
  if (!watched.length) {
    showToast("Add products to your watchlist first");
    return;
  }
  const dropped = [];
  watched.forEach((product) => {
    const base = Number(state.priceDrops[product.id] || product.final);
    const next = Math.max(product.final * 0.72, base * (0.88 + Math.random() * 0.05));
    state.priceDrops[product.id] = next;
    dropped.push(`${product.name}: $${next.toFixed(2)}`);
  });
  showToast(`Price drops found · ${dropped.join(" · ")}`);
  renderProducts();
  renderWatchlist();
  renderCart();
}

grid.addEventListener("click", (event) => {
  const card = event.target.closest(".product-card");
  if (!card) return;
  const id = card.dataset.id;
  const action = event.target.closest("[data-action]")?.dataset.action;

  if (action === "compare") {
    card.querySelector(".compare-panel").classList.toggle("open");
    return;
  }
  if (action === "watch") toggleWatchlist(id);
  if (action === "cart") addToCart(id);
});

categoryChips.addEventListener("click", (event) => {
  const chip = event.target.closest("[data-category]");
  if (!chip) return;
  state.category = chip.dataset.category;
  renderCategories();
  renderProducts();
});

searchInput.addEventListener("input", (event) => {
  state.search = event.target.value;
  renderProducts();
});

sortSelect.addEventListener("change", (event) => {
  state.sort = event.target.value;
  renderProducts();
});

watchlistButton.addEventListener("click", () => openDrawer(watchlistDrawer));
cartButton.addEventListener("click", () => openDrawer(cartDrawer));
showWatchlist.addEventListener("click", () => openDrawer(watchlistDrawer));

document.querySelectorAll("[data-close]").forEach((button) => {
  button.addEventListener("click", closeDrawer);
});

drawerOverlay.addEventListener("click", closeDrawer);

watchlistBody.addEventListener("click", (event) => {
  const button = event.target.closest("[data-remove-watch]");
  if (button) toggleWatchlist(button.dataset.removeWatch);
});

cartBody.addEventListener("click", (event) => {
  const removeButton = event.target.closest("[data-remove-cart]");
  if (removeButton) {
    state.cart.delete(removeButton.dataset.removeCart);
    save("phinis-cart", Object.fromEntries(state.cart));
    renderCart();
    updateCounts();
  }
});

cartFooter.addEventListener("click", (event) => {
  if (event.target.closest("#checkoutButton")) {
    state.cart.clear();
    save("phinis-cart", {});
    renderCart();
    updateCounts();
    showToast("Checkout completed");
  }
});

document.querySelector("#simulateDrop").addEventListener("click", simulatePriceDrops);

renderCategories();
renderProducts();
renderWatchlist();
renderCart();
updateCounts();
