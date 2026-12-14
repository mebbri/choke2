/* Choke Burger & Coffee — Supabase-authenticated staff portals */
const SUPABASE_URL = "https://zecsskeneceksvkxtsxt.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJhbGciOiJIUzI1NiIsInJlZiI6InplY3Nza2VuZWNla3N2a3h0c3h0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTcxOTQxODUsImV4cCI6MjExMjc3MDE4NX0.1BhhzotnfwH_B_MwWPHFIJTB3HO0W0aUc0q8IxRvmWM";
const db = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

function playAlertChime() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator(), gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(660, ctx.currentTime);
    osc.frequency.setValueAtTime(880, ctx.currentTime + 0.14);
    gain.gain.setValueAtTime(0.18, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.45);
    osc.connect(gain); gain.connect(ctx.destination); osc.start(); osc.stop(ctx.currentTime + 0.45);
  } catch (_) {}
}

async function initPortal({ role, filterOrders, renderTicket, updateStats }) {
  const gate = document.getElementById("staffLoginGate");
  const loginForm = document.getElementById("staffLoginForm");
  const emailInput = document.getElementById("staffEmail");
  const passwordInput = document.getElementById("staffPassword");
  const errorEl = document.getElementById("staffLoginError");
  const signOutBtn = document.getElementById("staffSignOut");
  const portal = document.getElementById("staffPortal");
  const gridEl = document.getElementById("ordersGrid");
  let allOrders = [];
  let liveChannel = null;

  function showError(message) { if (errorEl) errorEl.textContent = message; }

  async function checkRole() {
    const { data: sessionResult, error: sessionError } = await db.auth.getSession();
    if (sessionError || !sessionResult.session) return false;
    const user = sessionResult.session.user;
    const { data: profile, error } = await db.from("staff_profiles")
      .select("full_name, role, branch").eq("user_id", user.id).maybeSingle();
    if (error || !profile || profile.role !== role) {
      showError("This account is not assigned to this staff portal.");
      await db.auth.signOut();
      return false;
    }
    const nameEl = document.getElementById("staffUserName");
    if (nameEl) nameEl.textContent = profile.full_name;
    if (gate) gate.hidden = true;
    if (portal) portal.hidden = false;
    return true;
  }

  const branchFilter = document.getElementById("branchFilter");
  const statusFilter = document.getElementById("statusFilter");

  function render() {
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
    const { data, error } = await db.from("orders_and_reservations")
      .select("*").order("created_at", { ascending: false }).limit(100);
    if (error) {
      gridEl.innerHTML = '<div class="stat" style="grid-column:1/-1;color:#fca5a5">Unable to load orders. Check the staff database policies in Supabase.</div>';
      console.error("Staff order query:", error);
      return;
    }
    allOrders = data || [];
    render();
  }

  if (loginForm) loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    showError("");
    const submit = loginForm.querySelector('button[type="submit"]');
    submit.disabled = true; submit.textContent = "Signing in...";
    const { error } = await db.auth.signInWithPassword({
      email: emailInput.value.trim(), password: passwordInput.value
    });
    if (error) showError(error.message);
    else if (await checkRole()) {
      await loadOrders();
      if (liveChannel) db.removeChannel(liveChannel);
      liveChannel = db.channel("choke-" + role + "-live")
        .on("postgres_changes", { event: "*", schema: "public", table: "orders_and_reservations" }, (payload) => {
          if (payload.eventType === "INSERT") playAlertChime();
          loadOrders();
        }).subscribe();
    }
    submit.disabled = false; submit.textContent = "Sign in";
  });

  const authorized = await checkRole();
  if (!authorized && gate) gate.hidden = false;
  if (authorized) await loadOrders();

  if (signOutBtn) signOutBtn.addEventListener("click", async () => {
    if (liveChannel) await db.removeChannel(liveChannel);
    await db.auth.signOut();
    window.location.reload();
  });

  gridEl.addEventListener("click", async (e) => {
    const btn = e.target.closest("[data-set-status]");
    if (!btn) return;
    const id = btn.dataset.id, nextStatus = btn.dataset.setStatus;
    const driverInput = document.getElementById("driver-" + id);
    const payload = { status: nextStatus };
    if (driverInput && driverInput.value.trim()) payload.assigned_driver = driverInput.value.trim();
    btn.disabled = true;
    const { error } = await db.from("orders_and_reservations").update(payload).eq("id", id);
    if (error) { alert("Update failed: " + error.message); btn.disabled = false; }
    else await loadOrders();
  });
  if (branchFilter) branchFilter.addEventListener("change", render);
  if (statusFilter) statusFilter.addEventListener("change", render);
  const refreshBtn = document.getElementById("refreshBtn");
  if (refreshBtn) refreshBtn.addEventListener("click", loadOrders);
}