/* ===== Choke Burger & Coffee: Full Customer Script ===== */

const SUPABASE_URL = "https://zecsskeneceksvkxtsxt.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InplY3Nza2VuZWNla3N2a3h0c3h0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTcxOTQxODUsImV4cCI6MjExMjc3MDE4NX0.1BhhzotnfwH_B_MwWPHFIJTB3HO0W0aUc0q8IxRvmWM";

const db = window.supabase ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY) : null;

// MENU DATA (prices in ETB)
const U = (id) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=600&q=75`;
const MENU = [
  { id: "beef-special", name: "Beef Choke Special", cat: "burgers", price: 450, badge: "House Special", img: U("photo-1568901346375-23c9450c58cd"), desc: "Double beef patty, cheese, caramelized onion and our Choke sauce." },
  { id: "single-special", name: "Single Beef Choke Special", cat: "burgers", price: 320, badge: "24/7 Favorite", img: U("photo-1550547660-d9450f859349"), desc: "The Choke Special in a single-patty size." },
  { id: "classic-burger", name: "Classic Burger", cat: "burgers", price: 250, img: U("photo-1571091718767-18b5b1457add"), desc: "Beef patty, lettuce, tomato, pickles and house sauce." },
  { id: "cheese-burger", name: "Cheese Burger", cat: "burgers", price: 290, img: U("photo-1561758033-d89a9ad46330"), desc: "Classic burger topped with melted cheddar." },
  { id: "double-cheese", name: "Double Cheese Burger", cat: "burgers", price: 400, badge: "24/7 Favorite", img: U("photo-1553979459-d2229ba7433b"), desc: "Two patties, two slices of cheese, for big appetites." },
  { id: "swiss-burger", name: "Swiss Style Burger", cat: "burgers", price: 380, img: U("photo-1586190848861-99aa4a171e90"), desc: "Beef patty with Swiss-style cheese and sautéed mushrooms." },
  { id: "crispy-chicken", name: "Crispy Chicken Burger", cat: "chicken", price: 320, badge: "Crowd Pleaser", img: U("photo-1606755962773-d324e0a13086"), desc: "Golden fried chicken fillet, slaw and spicy mayo." },
  { id: "signature-wraps", name: "Signature Wraps", cat: "chicken", price: 280, img: U("photo-1626700051175-6818013e1d4f"), desc: "Warm tortilla with crispy chicken or beef, fresh veg and sauce." },
  { id: "chicken-nuggets", name: "Chicken Nuggets", cat: "chicken", price: 220, img: U("photo-1562967914-608f82629710"), desc: "Crunchy bites with your choice of dipping sauce." },
  { id: "golden-fries", name: "Golden Fries with Dipping Sauces", cat: "chicken", price: 150, img: U("photo-1573080496219-bb080dd4f877"), desc: "Hot, salted fries with ketchup, garlic and spicy sauces." },
  { id: "ethiopian-coffee", name: "Freshly Brewed Ethiopian Coffee", cat: "coffee", price: 60, badge: "Coffee Hour", img: U("photo-1514432324607-a09d9b4aefdd"), desc: "Fresh-brewed Ethiopian coffee: macchiato, americano or buna." },
  { id: "specialty-drinks", name: "Specialty Drinks & Refreshments", cat: "coffee", price: 90, img: U("photo-1544145945-f90425340c7e"), desc: "Iced coffee, fresh juices and soft drinks to go with your meal." },
];

// DYNAMIC CART STATE
const cart = new Map();
let activeCategory = "all";
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

function changeQty(id, delta) {
  const next = (cart.get(id) || 0) + delta;
  if (next <= 0) cart.delete(id);
  else cart.set(id, next);
  renderMenu(activeCategory);
  renderCart();
}

function renderCart() {
  const listEl = document.getElementById("cartList");
  const totalEl = document.getElementById("cartTotal");
  const clearBtn = document.getElementById("clearCartBtn");
  const navCount = document.getElementById("navCartCount");
  const floatCart = document.getElementById("floatingCart");
  const floatCount = document.getElementById("floatCount");
  const floatTotal = document.getElementById("floatTotal");

  let totalQty = 0, totalEtb = 0;
  const rows = [];
  cart.forEach((qty, id) => {
    const item = MENU.find((m) => m.id === id);
    if (!item) return;
    const sub = item.price * qty;
    totalQty += qty; totalEtb += sub;
    rows.push(`
      <li class="cart-item">
        <span><strong>${qty}×</strong> ${esc(item.name)} <small>(${sub} ETB)</small></span>
        <span class="cart-item-actions">
          <button type="button" class="qty-btn" data-cart-dec="${item.id}" aria-label="Remove one ${esc(item.name)}">−</button>
          <span class="qty-num">${qty}</span>
          <button type="button" class="qty-btn" data-cart-inc="${item.id}" aria-label="Add one ${esc(item.name)}">+</button>
        </span>
      </li>`);
  });

  navCount.textContent = totalQty;
  floatCount.textContent = totalQty;
  floatTotal.textContent = `${totalEtb} ETB`;
  totalEl.textContent = `${totalEtb} ETB`;
  floatCart.hidden = totalQty === 0;
  clearBtn.hidden = totalQty === 0;
  listEl.innerHTML = rows.length ? rows.join("") : `<li class="cart-empty">No items added yet — tap <strong>+ Add</strong> on the menu above, or write a custom request below.</li>`;
}

document.getElementById("cartList").addEventListener("click", (e) => {
  const inc = e.target.closest("[data-cart-inc]");
  const dec = e.target.closest("[data-cart-dec]");
  if (inc) changeQty(inc.dataset.cartInc, 1);
  if (dec) changeQty(dec.dataset.cartDec, -1);
});

document.getElementById("clearCartBtn").addEventListener("click", () => {
  cart.clear(); renderMenu(activeCategory); renderCart();
});

// 3D TILT EFFECT
const canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
function attachTilt(el, maxDeg = 8) {
  if (!canHover) return;
  el.addEventListener("mousemove", (e) => {
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
    el.style.setProperty("--mx", `${(px * 100).toFixed(1)}%`);
    el.style.setProperty("--my", `${(py * 100).toFixed(1)}%`);
    el.style.transform = `rotateX(${((0.5 - py) * maxDeg * 2).toFixed(2)}deg) rotateY(${((px - 0.5) * maxDeg * 2).toFixed(2)}deg) translateY(-3px)`;
  });
  el.addEventListener("mouseleave", () => { el.style.transform = ""; });
}
document.querySelectorAll(".tilt-card").forEach((el) => attachTilt(el, Number(el.dataset.tiltMax) || 10));

// MENU RENDER + CATEGORY FILTER
const grid = document.getElementById("menuGrid");
function renderMenu(cat = "all") {
  activeCategory = cat;
  const items = MENU.filter((m) => cat === "all" || m.cat === cat);
  grid.innerHTML = items.map((m) => {
    const qty = cart.get(m.id) || 0;
    const controls = qty === 0
      ? `<button type="button" class="add-btn" data-add="${m.id}">+ Add</button>`
      : `<div class="qty-box"><button type="button" class="qty-btn" data-dec="${m.id}">−</button><span class="qty-num">${qty}</span><button type="button" class="qty-btn" data-inc="${m.id}">+</button></div>`;
    return `<article class="card"><img src="${m.img}" alt="${esc(m.name)}" loading="lazy"><div class="card-body">${m.badge ? `<span class="tag">${esc(m.badge)}</span>` : ""}<h3>${esc(m.name)}</h3><p>${esc(m.desc)}</p><div class="card-footer"><span class="price">${m.price} ETB</span>${controls}</div></div></article>`;
  }).join("");
  grid.querySelectorAll(".card").forEach((card) => attachTilt(card, 7));
}

grid.addEventListener("click", (e) => {
  const add = e.target.closest("[data-add]");
  const inc = e.target.closest("[data-inc]");
  const dec = e.target.closest("[data-dec]");
  if (add) changeQty(add.dataset.add, 1);
  if (inc) changeQty(inc.dataset.inc, 1);
  if (dec) changeQty(dec.dataset.dec, -1);
});

document.querySelectorAll(".tab").forEach((tab) =>
  tab.addEventListener("click", () => {
    document.querySelectorAll(".tab").forEach((t) => { t.classList.remove("active"); t.setAttribute("aria-selected", "false"); });
    tab.classList.add("active"); tab.setAttribute("aria-selected", "true");
    renderMenu(tab.dataset.cat);
  })
);
renderMenu(); renderCart();

// LIVE ADDIS ABABA (EAT) CLOCK & BRANCH STATUS
function updateAddisStatus() {
  const nowUtc = Date.now() + new Date().getTimezoneOffset() * 60000;
  const eatDate = new Date(nowUtc + 3 * 3600000);
  const hour = eatDate.getHours();
  const clockEl = document.getElementById("addisClock");
  if (clockEl) clockEl.textContent = `Addis Ababa Time: ${String(hour).padStart(2, "0")}:${String(eatDate.getMinutes()).padStart(2, "0")} EAT`;
  document.querySelectorAll(".branch").forEach((branchEl) => {
    const pill = branchEl.querySelector("[data-branch-status]");
    if (!pill) return;
    if (branchEl.dataset.hours === "24") { pill.textContent = "Open Now · 24/7"; pill.classList.remove("closed"); }
    else { const isOpen = hour >= 7 && hour < 22; pill.textContent = isOpen ? "Open Now" : "Opens 7:00 AM"; pill.classList.toggle("closed", !isOpen); }
  });
}
updateAddisStatus(); setInterval(updateAddisStatus, 60000);

// SCROLL REVEAL & MOBILE MENU
const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => { if (entry.isIntersecting) { entry.target.classList.add("in"); observer.unobserve(entry.target); } });
}, { threshold: 0.12 });
document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));

const burger = document.getElementById("burger"), links = document.getElementById("links");
burger.addEventListener("click", () => { const open = links.classList.toggle("open"); burger.setAttribute("aria-expanded", open); });
links.querySelectorAll("a, button").forEach((el) => el.addEventListener("click", () => { links.classList.remove("open"); burger.setAttribute("aria-expanded", "false"); }));
document.getElementById("year").textContent = new Date().getFullYear();

// BRANCH QUICK-SELECT BUTTONS
document.querySelectorAll(".branch").forEach((card) => {
  const name = card.querySelector("h3").textContent;
  const b = document.createElement("a");
  b.href = "#order"; b.className = "btn btn-sm"; b.style.marginTop = ".9rem";
  b.textContent = `Order / Reserve at ${name}`;
  b.addEventListener("click", () => { document.getElementById("branch").value = name; });
  card.appendChild(b);
});

// SHOW / HIDE DELIVERY ADDRESS FIELD
const serviceSelect = document.getElementById("service");
const addressField = document.getElementById("addressField");
const addressInput = document.getElementById("deliveryAddress");
if (serviceSelect && addressField) {
  serviceSelect.addEventListener("change", () => {
    const isDelivery = serviceSelect.value === "Delivery";
    addressField.hidden = !isDelivery;
    if (!isDelivery && addressInput) addressInput.value = "";
  });
}

// ORDER / RESERVATION FORM + SUPABASE INSERT
const form = document.getElementById("orderForm");
const statusEl = document.getElementById("formStatus");
const submitBtn = document.getElementById("submitBtn");
const when = document.getElementById("when");

function setDefaultDateTime() {
  const pad = (n) => String(n).padStart(2, "0");
  const d = new Date(Date.now() + 60 * 60000);
  when.min = `${new Date().getFullYear()}-${pad(new Date().getMonth() + 1)}-${pad(new Date().getDate())}T00:00`;
  if (!when.value) when.value = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
setDefaultDateTime();

function showStatus(msg, type) { statusEl.textContent = msg; statusEl.className = `status full show ${type}`; }

function validate(f) {
  const errors = {};
  if (f.name.value.trim().length < 2) errors.name = "Enter your name (at least 2 characters).";
  const digits = f.phone.value.replace(/[\s\-()]/g, "");
  if (!/^(\+251|0)?[79]\d{8}$/.test(digits)) errors.phone = "Enter a valid Ethiopian mobile number, like 0912345678.";
  if (!f.branch.value) errors.branch = "Choose a branch.";
  if (!f.service.value) errors.service = "Choose a service type.";
  if (f.service.value === "Delivery" && addressInput && addressInput.value.trim().length < 5) {
    errors.address = "Enter your delivery address or landmark.";
  }
  if (!f.when.value) errors.when = "Choose a date and time.";
  else if (new Date(f.when.value) < new Date(Date.now() - 5 * 60000)) errors.when = "Choose a time in the future.";
  if (!f.payment.value) errors.payment = "Choose a payment method.";
  return errors;
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  statusEl.className = "status full";
  const errors = validate(form);
  ["name", "phone", "branch", "service", "when", "payment"].forEach((k) => {
    document.getElementById(`err-${k}`).textContent = errors[k] || "";
    document.getElementById(k).classList.toggle("invalid", !!errors[k]);
  });
  if (document.getElementById("err-address")) {
    document.getElementById("err-address").textContent = errors.address || "";
    if (addressInput) addressInput.classList.toggle("invalid", !!errors.address);
  }
  if (Object.keys(errors).length) { showStatus("Please fix the highlighted fields.", "bad"); return; }

  let cartTotal = 0;
  const cartLines = [];
  cart.forEach((qty, id) => {
    const item = MENU.find((m) => m.id === id);
    if (item) { const sub = item.price * qty; cartTotal += sub; cartLines.push(`${qty}x ${item.name} (${sub} ETB)`); }
  });
  const extraNotes = form.notes.value.trim();
  const combinedNotes = [
    cartLines.length ? `Items: ${cartLines.join(", ")} | Total: ${cartTotal} ETB` : "",
    extraNotes ? `Notes: ${extraNotes}` : ""
  ].filter(Boolean).join(" — ") || null;

  const record = {
    customer_name: form.name.value.trim(),
    phone: form.phone.value.trim(),
    branch: form.branch.value,
    service_type: form.service.value,
    preferred_datetime: new Date(form.when.value).toISOString(),
    items_notes: combinedNotes,
    payment_method: form.payment.value,
    delivery_address: form.service.value === "Delivery" && addressInput ? addressInput.value.trim() : null
  };

  submitBtn.disabled = true; submitBtn.textContent = "Sending...";
  showStatus("Sending your request...", "warn");
  try {
    const { error } = await db.from("orders_and_reservations").insert([record]);
    if (error) throw error;
    showStatus(`Thank you, ${record.customer_name}! Your ${record.service_type.toLowerCase()} for ${record.branch} was received.`, "ok");
    form.reset();
    if (addressField) addressField.hidden = true;
    setDefaultDateTime();
    cart.clear(); renderMenu(activeCategory); renderCart();
  } catch (err) {
    console.error("Supabase insert error:", err);
    showStatus(`Could not save request (${err.message || "network error"}).`, "bad");
  } finally {
    submitBtn.disabled = false; submitBtn.textContent = "Send request";
  }
});

// GATEWAY: CUSTOMER REGISTER/LOGIN, STAFF LOGIN & INTERACTIVE CONTROLS
(function initGateway() {
  const modal = document.getElementById("authModal");
  const openBtn = document.getElementById("openAuthBtn");
  const closeBtn = document.getElementById("closeAuthBtn");
  const tabs = document.querySelectorAll(".auth-tab");
  const titleEl = document.getElementById("authTitle");
  const subEl = document.getElementById("authSub");

  const regForm = document.getElementById("customerRegisterForm");
  const loginForm = document.getElementById("customerLoginForm");
  const staffForm = document.getElementById("staffLoginForm");

  const metaByMode = {
    "customer-register": {
      title: "Customer Register",
      sub: "Save your details once so ordering & table reservations auto-fill.",
      form: regForm
    },
    "customer-login": {
      title: "Customer Login",
      sub: "Sign in with your phone number to load your saved profile.",
      form: loginForm
    },
    "staff-login": {
      title: "Staff Portal Login",
      sub: "Sign in with your individual staff email and password.",
      form: staffForm
    }
  };

  function setAuthMode(mode) {
    const info = metaByMode[mode] || metaByMode["customer-register"];
    tabs.forEach((t) => t.classList.toggle("active", t.dataset.authMode === mode));
    titleEl.textContent = info.title;
    subEl.textContent = info.sub;
    [regForm, loginForm, staffForm].forEach((f) => { f.hidden = f !== info.form; });
  }

  function openModal(mode = "customer-register") {
    setAuthMode(mode);
    modal.hidden = false;
  }

  function closeModal() {
    modal.hidden = true;
  }

  if (openBtn) openBtn.addEventListener("click", () => openModal("customer-register"));
  if (closeBtn) closeBtn.addEventListener("click", closeModal);
  if (modal) modal.addEventListener("click", (e) => { if (e.target === modal) closeModal(); });
  document.querySelectorAll("[data-open-modal]").forEach((btn) => {
    btn.addEventListener("click", () => openModal(btn.dataset.openModal));
  });
  tabs.forEach((tab) => tab.addEventListener("click", () => setAuthMode(tab.dataset.authMode)));

  function applyCustomerSession(customer) {
    if (!customer) return;
    localStorage.setItem("choke_customer", JSON.stringify(customer));
    const navLabel = document.getElementById("authNavLabel");
    const guestText = document.getElementById("guestStatusText");
    if (navLabel) navLabel.textContent = `Hi, ${customer.full_name.split(" ")[0]}`;
    if (guestText) guestText.textContent = `Signed in: ${customer.full_name} (${customer.favorite_branch || "Kazanchis"})`;
    const nameInput = document.getElementById("name");
    const phoneInput = document.getElementById("phone");
    const branchSelect = document.getElementById("branch");
    if (nameInput && !nameInput.value) nameInput.value = customer.full_name;
    if (phoneInput && !phoneInput.value) phoneInput.value = customer.phone;
    if (branchSelect && customer.favorite_branch) branchSelect.value = customer.favorite_branch;
  }

  const savedCustomer = localStorage.getItem("choke_customer");
  if (savedCustomer) {
    try { applyCustomerSession(JSON.parse(savedCustomer)); } catch (_) {}
  }

  regForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const msgEl = document.getElementById("regMsg");
    const full_name = document.getElementById("regName").value.trim();
    const phone = document.getElementById("regPhone").value.trim();
    const favorite_branch = document.getElementById("regBranch").value;
    if (full_name.length < 2) { msgEl.textContent = "Please enter your full name."; msgEl.className = "modal-msg bad"; return; }

    const profile = { full_name, phone, favorite_branch };
    if (db) {
      await db.from("customer_profiles").upsert([profile], { onConflict: "phone" }).catch(() => {});
    }
    applyCustomerSession(profile);
    msgEl.textContent = `Welcome, ${full_name}! Your details are saved for quick checkout.`;
    msgEl.className = "modal-msg ok";
    setTimeout(closeModal, 900);
  });

  loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const msgEl = document.getElementById("loginMsg");
    const phone = document.getElementById("loginPhone").value.trim();

    if (db) {
      const { data } = await db.from("customer_profiles").select("*").eq("phone", phone).maybeSingle();
      if (data) {
        applyCustomerSession(data);
        msgEl.textContent = `Welcome back, ${data.full_name}!`;
        msgEl.className = "modal-msg ok";
        setTimeout(closeModal, 800);
        return;
      }
    }

    const local = JSON.parse(localStorage.getItem("choke_customer") || "null");
    if (local && local.phone === phone) {
      applyCustomerSession(local);
      msgEl.textContent = `Welcome back, ${local.full_name}!`;
      msgEl.className = "modal-msg ok";
      setTimeout(closeModal, 800);
    } else {
      msgEl.textContent = "No account found with that phone number. Try Register first!";
      msgEl.className = "modal-msg bad";
    }
  });

  staffForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const msgEl = document.getElementById("staffMsg");
    const role = document.getElementById("staffRole").value;
    const email = document.getElementById("staffEmailHome").value.trim();
    const password = document.getElementById("staffPasswordHome").value;
    if (!db) {
      msgEl.textContent = "Authentication service is unavailable.";
      msgEl.className = "modal-msg bad";
      return;
    }
    const { data, error } = await db.auth.signInWithPassword({ email, password });
    if (error) {
      msgEl.textContent = error.message;
      msgEl.className = "modal-msg bad";
      return;
    }
    const { data: profile, error: profileError } = await db.from("staff_profiles")
      .select("role").eq("user_id", data.user.id).maybeSingle();
    if (profileError || !profile || profile.role !== role) {
      await db.auth.signOut();
      msgEl.textContent = "This account is not assigned to the selected staff role.";
      msgEl.className = "modal-msg bad";
      return;
    }
    msgEl.textContent = "Signed in. Opening your dashboard...";
    msgEl.className = "modal-msg ok";
    window.location.href = role + ".html";
  });

  // 3D Spotlight Switcher
  const spotlights = {
    burger: {
      img: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=1200&q=80",
      alt: "A stacked beef burger with melted cheese",
      top: "🔥 Beef Choke Special · 450 ETB",
      bottom: "☕ Fresh Buna & Macchiato"
    },
    chicken: {
      img: "https://images.unsplash.com/photo-1606755962773-d324e0a13086?auto=format&fit=crop&w=1200&q=80",
      alt: "Crispy chicken burger with golden crunch",
      top: "🍗 Crispy Chicken Burger · 320 ETB",
      bottom: "🍟 Pair with Golden Fries · 150 ETB"
    },
    coffee: {
      img: "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=1200&q=80",
      alt: "Freshly brewed Ethiopian coffee",
      top: "☕ Ethiopian Coffee & Buna · 60 ETB",
      bottom: "⏰ Open All Day & 24/7 at Kazanchis"
    }
  };

  document.querySelectorAll(".spot-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".spot-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      const item = spotlights[btn.dataset.spot];
      if (!item) return;
      const img = document.getElementById("spotlightImg");
      const top = document.getElementById("spotlightTop");
      const bottom = document.getElementById("spotlightBottom");
      if (img) { img.src = item.img; img.alt = item.alt; }
      if (top) top.textContent = item.top;
      if (bottom) bottom.textContent = item.bottom;
    });
  });

  // Vibe Quick Chips
  document.querySelectorAll(".vibe-chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      document.querySelectorAll(".vibe-chip").forEach((c) => c.classList.remove("active"));
      chip.classList.add("active");
      const vibe = chip.dataset.vibe;
      if (vibe === "24h") {
        const branchEl = document.getElementById("branch");
        if (branchEl) branchEl.value = "Kazanchis";
        document.getElementById("branches")?.scrollIntoView({ behavior: "smooth" });
        return;
      }
      const cat = vibe === "burgers" ? "burgers" : vibe === "coffee" ? "coffee" : "all";
      const tab = document.querySelector(`.tab[data-cat="${cat}"]`);
      if (tab) tab.click();
      document.getElementById("menu")?.scrollIntoView({ behavior: "smooth" });
    });
  });
})();