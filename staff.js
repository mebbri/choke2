/* Choke Burger & Coffee staff portal — authenticated Supabase access */
const SUPABASE_URL = "https://zecsskeneceksvkxtsxt.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InplY3Nza2VuZWNla3N2a3h0c3h0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTcxOTQxODUsImV4cCI6MjExMjc3MDE4NX0.1BhhzotnfwH_B_MwWPHFIJTB3HO0W0aUc0q8IxRvmWM";
const db = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

function playAlertChime() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(660, ctx.currentTime);
    osc.frequency.setValueAtTime(880, ctx.currentTime + 0.14);
    gain.gain.setValueAtTime(0.18, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.45);
    osc.connect(gain); gain.connect(ctx.destination);
    osc.start(); osc.stop(ctx.currentTime + 0.45);
  } catch (_) {}
}

async function initPortal({ role, filterOrders, renderTicket, updateStats }) {
  const gate = document.getElementById("pinGate");
  const loginForm = document.getElementById("staffLoginForm");
  const emailInput = document.getElementById("staffEmail");
  const passwordInput = document.getElementById("staffPassword");
  const loginErr = document.getElementById("staffLoginError");
  const loginButton = document.getElementById("staffLoginButton");
  const gridEl = document.getElementById("ordersGrid");
  let allOrders = [];
  let realtimeChannel = null;
  let authenticated = false;

  const showError = (message) => { if (loginErr) loginErr.textContent = message; };

  async function verifyStaff() {
    const { data: { user }, error: userError } = await db.auth.getUser();
    if (userError || !user) return false;
    const { data: profile, error } = await db.from("staff_profiles")
      .select("full_name, role").eq("user_id", user.id).maybeSingle();
    if (error || !profile || profile.role !== role) {
      await db.auth.signOut();
      showError("This account is not authorized for the " + role + " portal.");
      return false;
    }
    gate.hidden = true;
    const brand = document.querySelector(".topbar .brand");
    if (brand && !document.getElementById("staffSignedInAs")) {
      const label = document.createElement("span");
      label.id = "staffSignedInAs"; label.className = "ticket-sub";
      label.textContent = profile.full_name || user.email; brand.appendChild(label);
    }
    if (!document.getElementById("staffLogoutButton")) {
      const logout = document.createElement("button");
      logout.id = "staffLogoutButton"; logout.type = "button";
      logout.className = "btn btn-ghost"; logout.textContent = "Log out";
      logout.addEventListener("click", async () => { await db.auth.signOut(); window.location.reload(); });
      document.querySelector(".topbar")?.appendChild(logout);
    }
    return true;
  }

  function render() {
    const branchFilter = document.getElementById("branchFilter");
    const statusFilter = document.getElementById("statusFilter");
    const branchVal = branchFilter ? branchFilter.value : "all";
    const statusVal = statusFilter ? statusFilter.value : "active";
    const roleVisible = filterOrders(allOrders);
    if (updateStats) updateStats(roleVisible);
    const filtered = roleVisible.filter((o) => {
      if (branchVal !== "all" && o.branch !== branchVal) return false;
      if (statusFilter) {
        if (statusVal === "active" && ["delivered", "completed", "cancelled"].includes(o.status)) return false;
        if (statusVal !== "all" && statusVal !== "active" && o.status !== statusVal) return false;
      }
      return true;
    });
    gridEl.innerHTML = filtered.length
      ? filtered.map((o) => renderTicket(o, esc)).join("")
      : '<div class="stat" style="grid-column:1/-1;text-align:center;padding:2.5rem">No orders matching this filter right now.</div>';
  }

  async function loadOrders() {
    if (!authenticated) return;
    const { data, error } = await db.from("orders_and_reservations")
      .select("*").order("created_at", { ascending: false }).limit(100);
    if (error) {
      gridEl.innerHTML = '<div class="stat" style="grid-column:1/-1;color:#fca5a5">Unable to load orders: ' + esc(error.message) + '</div>';
      return;
    }
    allOrders = data || []; render();
  }

  async function startLiveUpdates() {
    if (realtimeChannel) return;
    realtimeChannel = db.channel("choke-" + role + "-live")
      .on("postgres_changes", { event: "*", schema: "public", table: "orders_and_reservations" }, (payload) => {
        if (payload.eventType === "INSERT") playAlertChime();
        loadOrders();
      }).subscribe();
    await loadOrders();
  }

  loginForm.addEventListener("submit", async (event) => {
    event.preventDefault(); showError("");
    loginButton.disabled = true; loginButton.textContent = "Signing in...";
    const { error } = await db.auth.signInWithPassword({
      email: emailInput.value.trim(), password: passwordInput.value
    });
    if (error) showError(error.message);
    else {
      authenticated = await verifyStaff();
      if (authenticated) { playAlertChime(); await startLiveUpdates(); }
    }
    loginButton.disabled = false; loginButton.textContent = "Sign in";
  });

  authenticated = await verifyStaff();
  if (authenticated) await startLiveUpdates();
  else gate.hidden = false;

  const branchFilter = document.getElementById("branchFilter");
  const statusFilter = document.getElementById("statusFilter");
  if (branchFilter) branchFilter.addEventListener("change", render);
  if (statusFilter) statusFilter.addEventListener("change", render);
  const refreshBtn = document.getElementById("refreshBtn");
  if (refreshBtn) refreshBtn.addEventListener("click", loadOrders);

  gridEl.addEventListener("click", async (event) => {
    const button = event.target.closest("[data-set-status]");
    if (!button) return;
    const id = button.dataset.id;
    const payload = { status: button.dataset.setStatus };
    const driverInput = document.getElementById("driver-" + id);
    if (driverInput && driverInput.value.trim()) payload.assigned_driver = driverInput.value.trim();
    button.disabled = true;
    const { error } = await db.from("orders_and_reservations").update(payload).eq("id", id);
    if (error) { alert("Update failed: " + error.message); button.disabled = false; }
    else await loadOrders();
  });
}
