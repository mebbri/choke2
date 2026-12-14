/* ===== Choke Burger & Coffee: Shared Real-Time Staff Portal Engine ===== */

const SUPABASE_URL = "https://zecsskeneceksvkxtsxt.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InplY3Nza2VuZWNla3N2a3h0c3h0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTcxOTQxODUsImV4cCI6MjExMjc3MDE4NX0.1BhhzotnfwH_B_MwWPHFIJTB3HO0W0aUc0q8IxRvmWM";
const db = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

const ROLE_PINS = {
  admin: "1111",
  chef: "2222",
  delivery: "3333"
};

const esc = (s) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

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
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.45);
  } catch (_) {}
}

function initPortal({ role, filterOrders, renderTicket, updateStats }) {
  const gate = document.getElementById("pinGate");
  const pinForm = document.getElementById("pinForm");
  const pinInput = document.getElementById("pinInput");
  const pinErr = document.getElementById("pinErr");
  const storageKey = `choke_auth_${role}`;

  if (sessionStorage.getItem(storageKey) === "ok") {
    gate.hidden = true;
  }

  pinForm.addEventListener("submit", (e) => {
    e.preventDefault();
    if (pinInput.value.trim() === ROLE_PINS[role]) {
      sessionStorage.setItem(storageKey, "ok");
      gate.hidden = true;
      playAlertChime();
    } else {
      pinErr.textContent = "Wrong PIN. Try again.";
      pinInput.value = "";
    }
  });

  let allOrders = [];
  const gridEl = document.getElementById("ordersGrid");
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
      : `<div class="stat" style="grid-column:1/-1;text-align:center;padding:2.5rem">No orders matching this filter right now.</div>`;
  }

  async function loadOrders() {
    const { data, error } = await db
      .from("orders_and_reservations")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(100);

    if (error) {
      gridEl.innerHTML = `<div class="stat" style="grid-column:1/-1;color:#fca5a5">Error loading orders: ${esc(error.message)}. Make sure you ran the SQL policy update!</div>`;
      return;
    }
    allOrders = data || [];
    render();
  }

  gridEl.addEventListener("click", async (e) => {
    const btn = e.target.closest("[data-set-status]");
    if (!btn) return;
    const id = btn.dataset.id;
    const nextStatus = btn.dataset.setStatus;
    const driverInput = document.getElementById(`driver-${id}`);
    const payload = { status: nextStatus };
    if (driverInput && driverInput.value.trim()) {
      payload.assigned_driver = driverInput.value.trim();
    }

    btn.disabled = true;
    const { error } = await db.from("orders_and_reservations").update(payload).eq("id", id);
    if (error) {
      alert("Update failed: " + error.message);
      btn.disabled = false;
    } else {
      await loadOrders();
    }
  });

  if (branchFilter) branchFilter.addEventListener("change", render);
  if (statusFilter) statusFilter.addEventListener("change", render);
  const refreshBtn = document.getElementById("refreshBtn");
  if (refreshBtn) refreshBtn.addEventListener("click", loadOrders);

  db.channel(`choke-${role}-live`)
    .on("postgres_changes", { event: "*", schema: "public", table: "orders_and_reservations" }, (payload) => {
      if (payload.eventType === "INSERT") playAlertChime();
      loadOrders();
    })
    .subscribe();

  loadOrders();
}