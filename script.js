/* ═══════════════════════════════════════════════════════
   VOYARA — Travel Budget & Trip Planner
   script.js — All application logic
   ═══════════════════════════════════════════════════════ */

/* ── State ─────────────────────────────────────────── */
let expenses   = [];
let notes      = [];
let tripInfo   = { name: '', budget: 0, dates: '' };
let chartInstance = null;

/* ── Currency Rates (USD base) ─────────────────────── */
const RATES = {
  USD: 1,
  EUR: 0.92,
  GBP: 0.79,
  JPY: 149.50,
  AUD: 1.53,
  CAD: 1.36,
  CHF: 0.89,
  MXN: 17.15
};

const CURRENCY_SYMBOLS = {
  USD: '$', EUR: '€', GBP: '£', JPY: '¥',
  AUD: 'A$', CAD: 'C$', CHF: 'Fr', MXN: 'M$'
};

const CATEGORY_ICONS = {
  hotel: '🏨', food: '🍽', transport: '🚌',
  shopping: '🛍', misc: '✦'
};

const CATEGORY_COLORS = {
  hotel:    '#3B82F6',
  food:     '#10B981',
  transport:'#F59E0B',
  shopping: '#8B5CF6',
  misc:     '#EF4444'
};

/* ═══════════════════════════════════════════════════════
   INIT
═══════════════════════════════════════════════════════ */
document.addEventListener('DOMContentLoaded', () => {
  loadFromStorage();
  renderAll();
  initScrollReveal();
  initNavbar();
  initChart();
});

/* ═══════════════════════════════════════════════════════
   LOCAL STORAGE
═══════════════════════════════════════════════════════ */

/** Save all state to localStorage */
function saveToStorage() {
  localStorage.setItem('voyara_expenses', JSON.stringify(expenses));
  localStorage.setItem('voyara_notes',    JSON.stringify(notes));
  localStorage.setItem('voyara_trip',     JSON.stringify(tripInfo));
}

/** Load all state from localStorage */
function loadFromStorage() {
  try {
    const storedExpenses = localStorage.getItem('voyara_expenses');
    const storedNotes    = localStorage.getItem('voyara_notes');
    const storedTrip     = localStorage.getItem('voyara_trip');

    if (storedExpenses) expenses = JSON.parse(storedExpenses);
    if (storedNotes)    notes    = JSON.parse(storedNotes);
    if (storedTrip)     tripInfo = JSON.parse(storedTrip);
  } catch (e) {
    console.warn('Voyara: Could not load saved data.', e);
  }
}

/* ═══════════════════════════════════════════════════════
   TRIP INFO
═══════════════════════════════════════════════════════ */

/** Save trip destination, budget, and dates */
function saveTripInfo() {
  const name   = document.getElementById('tripName').value.trim();
  const budget = parseFloat(document.getElementById('tripBudget').value) || 0;
  const dates  = document.getElementById('tripDates').value.trim();

  if (!name && !budget) {
    showToast('Please enter a destination or budget.', 'error');
    return;
  }

  tripInfo = { name, budget, dates };
  saveToStorage();
  renderBudgetOverview();
  showToast(`✈ Trip to ${name || 'destination'} saved!`, 'success');
}

/* ═══════════════════════════════════════════════════════
   EXPENSES
═══════════════════════════════════════════════════════ */

/** Add a new expense entry */
function addExpense() {
  const category = document.getElementById('expCategory').value;
  const desc     = document.getElementById('expDesc').value.trim();
  const amount   = parseFloat(document.getElementById('expAmount').value);

  if (!amount || amount <= 0) {
    showToast('Please enter a valid amount.', 'error');
    return;
  }

  const expense = {
    id:       Date.now(),
    category,
    desc:     desc || capitalize(category),
    amount,
    date:     new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  };

  expenses.push(expense);
  saveToStorage();
  renderAll();

  // Clear inputs
  document.getElementById('expDesc').value   = '';
  document.getElementById('expAmount').value = '';

  showToast(`${CATEGORY_ICONS[category]} $${fmt(amount)} added!`, 'success');
}

/** Delete a single expense by ID */
function deleteExpense(id) {
  expenses = expenses.filter(e => e.id !== id);
  saveToStorage();
  renderAll();
  showToast('Expense removed.', 'success');
}

/** Clear all expenses (with confirm) */
function clearAllExpenses() {
  if (expenses.length === 0) return;
  if (!confirm('Clear all expenses? This cannot be undone.')) return;
  expenses = [];
  saveToStorage();
  renderAll();
  showToast('All expenses cleared.', 'success');
}

/* ═══════════════════════════════════════════════════════
   RENDER ALL
═══════════════════════════════════════════════════════ */

/** Re-render everything that depends on state */
function renderAll() {
  renderBudgetOverview();
  renderExpenseLog();
  renderCategoryTotals();
  updateChart();
  populateTripFields();
}

/** Populate trip input fields from saved state */
function populateTripFields() {
  if (tripInfo.name)   document.getElementById('tripName').value   = tripInfo.name;
  if (tripInfo.budget) document.getElementById('tripBudget').value = tripInfo.budget;
  if (tripInfo.dates)  document.getElementById('tripDates').value  = tripInfo.dates;
}

/** Render budget overview cards and progress bar */
function renderBudgetOverview() {
  const total  = expenses.reduce((sum, e) => sum + e.amount, 0);
  const budget = tripInfo.budget;
  const remain = budget - total;
  const pct    = budget > 0 ? Math.min((total / budget) * 100, 100) : 0;

  document.getElementById('totalSpent').textContent     = `$${fmt(total)}`;
  document.getElementById('totalRemaining').textContent = `$${fmt(Math.max(remain, 0))}`;
  document.getElementById('totalBudget').textContent    = `$${fmt(budget)}`;
  document.getElementById('progressPercent').textContent = `${pct.toFixed(1)}%`;
  document.getElementById('tripNameDisplay').textContent = tripInfo.name || 'No trip set';

  document.getElementById('spentPercent').textContent =
    budget > 0 ? `${pct.toFixed(1)}% of budget` : 'No budget set';
  document.getElementById('remainPercent').textContent =
    budget > 0 ? (remain < 0 ? `$${fmt(Math.abs(remain))} over budget!` : 'Still within budget') : 'Set a budget above';

  // Progress bar
  const bar = document.getElementById('progressBar');
  bar.style.width = `${pct}%`;
  bar.classList.toggle('over-budget', budget > 0 && total > budget);

  // Color remaining if over budget
  const remainEl = document.getElementById('totalRemaining');
  if (budget > 0 && total > budget) {
    remainEl.style.color = 'var(--red)';
    remainEl.textContent = `-$${fmt(Math.abs(remain))}`;
  } else {
    remainEl.style.color = '';
  }
}

/** Render the expense log list */
function renderExpenseLog() {
  const list = document.getElementById('expenseList');

  if (expenses.length === 0) {
    list.innerHTML = '<div class="log-empty">No expenses added yet. Start by adding one above.</div>';
    return;
  }

  // Newest first
  const sorted = [...expenses].reverse();
  list.innerHTML = sorted.map(e => `
    <div class="log-item">
      <span class="log-cat-icon">${CATEGORY_ICONS[e.category]}</span>
      <div class="log-info">
        <div class="log-desc">${escapeHtml(e.desc)}</div>
        <div class="log-category">${e.category} · ${e.date}</div>
      </div>
      <span class="log-amount">$${fmt(e.amount)}</span>
      <button class="log-delete" onclick="deleteExpense(${e.id})" title="Delete">✕</button>
    </div>
  `).join('');
}

/** Render category bar totals */
function renderCategoryTotals() {
  const categories = ['hotel', 'food', 'transport', 'shopping', 'misc'];
  const totals = {};

  categories.forEach(c => {
    totals[c] = expenses.filter(e => e.category === c).reduce((s, e) => s + e.amount, 0);
  });

  const maxVal = Math.max(...Object.values(totals), 1);

  categories.forEach(c => {
    const barEl = document.getElementById(`bar-${c}`);
    const valEl = document.getElementById(`val-${c}`);
    if (barEl) barEl.style.width = `${(totals[c] / maxVal) * 100}%`;
    if (valEl) valEl.textContent = `$${fmt(totals[c])}`;
  });
}

/* ═══════════════════════════════════════════════════════
   CHART
═══════════════════════════════════════════════════════ */

/** Initialize the donut chart */
function initChart() {
  const ctx = document.getElementById('expenseChart').getContext('2d');

  chartInstance = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: ['Hotel', 'Food', 'Transport', 'Shopping', 'Misc'],
      datasets: [{
        data: [0, 0, 0, 0, 0],
        backgroundColor: Object.values(CATEGORY_COLORS),
        borderWidth: 0,
        hoverOffset: 8
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: '68%',
      plugins: {
        legend: {
          display: true,
          position: 'bottom',
          labels: {
            color: 'rgba(255,255,255,0.6)',
            font: { family: 'DM Sans', size: 12 },
            padding: 16,
            boxWidth: 10,
            boxHeight: 10,
            usePointStyle: true
          }
        },
        tooltip: {
          callbacks: {
            label(ctx) {
              return ` $${fmt(ctx.parsed)} — ${ctx.label}`;
            }
          }
        }
      },
      animation: { animateRotate: true, duration: 800, easing: 'easeInOutQuart' }
    }
  });
}

/** Update chart data from expenses state */
function updateChart() {
  if (!chartInstance) return;

  const totals = {
    hotel: 0, food: 0, transport: 0, shopping: 0, misc: 0
  };

  expenses.forEach(e => { totals[e.category] = (totals[e.category] || 0) + e.amount; });

  const data = [totals.hotel, totals.food, totals.transport, totals.shopping, totals.misc];
  const hasData = data.some(v => v > 0);

  document.getElementById('chartEmpty').style.display = hasData ? 'none' : 'flex';
  document.getElementById('expenseChart').style.opacity = hasData ? '1' : '0';

  chartInstance.data.datasets[0].data = data;
  chartInstance.update();
}

/* ═══════════════════════════════════════════════════════
   CURRENCY CONVERTER
═══════════════════════════════════════════════════════ */

/** Perform currency conversion */
function convert() {
  const amount = parseFloat(document.getElementById('convAmount').value);
  const from   = document.getElementById('convFrom').value;
  const to     = document.getElementById('convTo').value;

  if (!amount || isNaN(amount)) {
    document.getElementById('convResult').textContent = '—';
    document.getElementById('convRate').textContent   = 'Enter an amount to convert';
    return;
  }

  // Convert via USD as base
  const inUSD    = amount / RATES[from];
  const result   = inUSD * RATES[to];
  const rate     = RATES[to] / RATES[from];

  document.getElementById('convResult').textContent =
    `${CURRENCY_SYMBOLS[to]}${fmt(result, 4)}`;
  document.getElementById('convRate').textContent =
    `1 ${from} = ${rate.toFixed(4)} ${to}`;
}

/** Swap from/to currency selects */
function swapCurrencies() {
  const fromEl = document.getElementById('convFrom');
  const toEl   = document.getElementById('convTo');
  const temp   = fromEl.value;
  fromEl.value = toEl.value;
  toEl.value   = temp;
  convert();
}

/* ═══════════════════════════════════════════════════════
   NOTES
═══════════════════════════════════════════════════════ */

/** Add a new trip note */
function addNote() {
  const title = document.getElementById('noteTitle').value.trim();
  const body  = document.getElementById('noteBody').value.trim();

  if (!body) {
    showToast('Please write something before saving.', 'error');
    return;
  }

  const note = {
    id:    Date.now(),
    title: title || 'Untitled Note',
    body,
    date:  new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
  };

  notes.unshift(note); // newest first
  saveToStorage();
  renderNotes();

  document.getElementById('noteTitle').value = '';
  document.getElementById('noteBody').value  = '';

  showToast('📝 Note saved!', 'success');
}

/** Delete a note by ID */
function deleteNote(id) {
  notes = notes.filter(n => n.id !== id);
  saveToStorage();
  renderNotes();
}

/** Render the notes list */
function renderNotes() {
  const list = document.getElementById('notesList');

  if (notes.length === 0) {
    list.innerHTML = '<div class="notes-empty">Your notes will appear here.</div>';
    return;
  }

  list.innerHTML = notes.map(n => `
    <div class="note-card">
      <div class="note-card-header">
        <div class="note-card-title">${escapeHtml(n.title)}</div>
        <div style="display:flex;align-items:center;gap:8px">
          <div class="note-card-date">${n.date}</div>
          <button class="note-card-delete" onclick="deleteNote(${n.id})" title="Delete">✕</button>
        </div>
      </div>
      <div class="note-card-body">${escapeHtml(n.body)}</div>
    </div>
  `).join('');
}

/* ═══════════════════════════════════════════════════════
   NAVBAR
═══════════════════════════════════════════════════════ */

/** Sticky navbar effect on scroll */
function initNavbar() {
  const navbar    = document.getElementById('navbar');
  const hamburger = document.getElementById('hamburger');
  const mobileNav = document.getElementById('mobileNav');

  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 30);
  }, { passive: true });

  hamburger.addEventListener('click', () => {
    const isOpen = hamburger.classList.toggle('open');
    mobileNav.classList.toggle('open', isOpen);
    document.body.style.overflow = isOpen ? 'hidden' : '';
  });
}

/** Close mobile nav */
function closeMobileNav() {
  document.getElementById('hamburger').classList.remove('open');
  document.getElementById('mobileNav').classList.remove('open');
  document.body.style.overflow = '';
}

/* ═══════════════════════════════════════════════════════
   SCROLL REVEAL
═══════════════════════════════════════════════════════ */

/** IntersectionObserver-based scroll-triggered animations */
function initScrollReveal() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        // Stagger siblings slightly for a cascade effect
        const siblings = [...entry.target.parentElement.querySelectorAll('.reveal')];
        const idx = siblings.indexOf(entry.target);
        const delay = idx * 60;
        setTimeout(() => {
          entry.target.classList.add('visible');
        }, delay);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
}

/* ═══════════════════════════════════════════════════════
   TOAST NOTIFICATIONS
═══════════════════════════════════════════════════════ */
let toastTimer;

/** Show a toast notification message */
function showToast(msg, type = '') {
  const toast = document.getElementById('toast');
  clearTimeout(toastTimer);
  toast.textContent = msg;
  toast.className   = `toast ${type} show`;
  toastTimer = setTimeout(() => { toast.className = 'toast'; }, 3000);
}

/* ═══════════════════════════════════════════════════════
   UTILITIES
═══════════════════════════════════════════════════════ */

/**
 * Format a number with commas and up to `decimals` decimal places.
 * @param {number} num
 * @param {number} [decimals=2]
 */
function fmt(num, decimals = 2) {
  if (!num || isNaN(num)) return '0.00';
  return num.toLocaleString('en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: decimals
  });
}

/**
 * Capitalize first letter of a string.
 * @param {string} s
 */
function capitalize(s) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

/**
 * Escape HTML special characters to prevent XSS.
 * @param {string} str
 */
function escapeHtml(str) {
  const div = document.createElement('div');
  div.appendChild(document.createTextNode(str));
  return div.innerHTML;
}
