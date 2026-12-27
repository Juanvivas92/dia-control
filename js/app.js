let state = loadData();
let deferredPrompt;

// Fecha de hoy
document.getElementById('today-date').textContent = new Date().toLocaleDateString('es-ES', {
  weekday: 'long', day: 'numeric', month: 'long'
});

// Registro de Service Worker (PWA)
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js');
}

// Botón "Instalar App" cuando el navegador lo permite
const installBtn = document.getElementById('install-btn');
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredPrompt = e;
  installBtn.classList.remove('hidden');
});

installBtn.addEventListener('click', async () => {
  if (!deferredPrompt) return;
  deferredPrompt.prompt();
  await deferredPrompt.userChoice;
  deferredPrompt = null;
  installBtn.classList.add('hidden');
});

// Navegación por pestañas
const navBtns = document.querySelectorAll('.nav-btn');
const tabs = {
  tasks: document.getElementById('tab-tasks'),
  habits: document.getElementById('tab-habits'),
  expenses: document.getElementById('tab-expenses')
};

navBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    const target = btn.dataset.tab;
    Object.values(tabs).forEach((el) => el.classList.add('hidden'));
    tabs[target].classList.remove('hidden');
    navBtns.forEach((b) => b.classList.replace('text-emerald-400', 'text-slate-400'));
    btn.classList.replace('text-slate-400', 'text-emerald-400');
  });
});

// Render general
function render() {
  saveData(state);

  // Tareas
  const tasksList = document.getElementById('tasks-list');
  tasksList.innerHTML = state.tasks.length === 0
    ? '<p class="text-xs text-slate-500 text-center py-4">Agrega tus 3 metas clave para hoy.</p>'
    : state.tasks.map((t) => `
      <div class="flex items-center justify-between bg-slate-900 border border-slate-800 rounded-xl p-3">
        <button onclick="toggleTask(${t.id})" class="flex items-center gap-3 text-left flex-1">
          <span class="w-5 h-5 rounded-full border flex items-center justify-center text-xs ${t.done ? 'bg-emerald-500 border-emerald-500 text-slate-950 font-bold' : 'border-slate-600'}">
            ${t.done ? '✓' : ''}
          </span>
          <span class="text-sm ${t.done ? 'done-text' : ''}">${t.text}</span>
        </button>
        <button onclick="deleteTask(${t.id})" class="text-slate-500 hover:text-red-400 text-xs px-2">✕</button>
      </div>
    `).join('');

  // Hábitos
  const habitsList = document.getElementById('habits-list');
  habitsList.innerHTML = state.habits.map((h) => `
    <div class="flex items-center justify-between bg-slate-900 border border-slate-800 rounded-xl p-3">
      <button onclick="toggleHabit(${h.id})" class="flex items-center gap-3 text-left flex-1">
        <span class="w-6 h-6 rounded-lg border flex items-center justify-center text-xs ${h.doneToday ? 'bg-emerald-500 border-emerald-500 text-slate-950 font-bold' : 'border-slate-600'}">
          ${h.doneToday ? '✓' : ''}
        </span>
        <span class="text-sm ${h.doneToday ? 'text-emerald-300' : ''}">${h.name}</span>
      </button>
      <span class="text-xs bg-slate-800 text-amber-400 px-2 py-1 rounded-full">🔥 ${h.streak}</span>
    </div>
  `).join('');

  // Gastos
  const expensesList = document.getElementById('expenses-list');
  expensesList.innerHTML = state.expenses.slice().reverse().map((e) => `
    <div class="flex items-center justify-between bg-slate-900 border border-slate-800 rounded-xl p-3">
      <div>
        <p class="text-sm font-medium">${e.category} ${e.note ? `<span class="text-slate-400 text-xs">· ${e.note}</span>` : ''}</p>
        <p class="text-[11px] text-slate-500">${e.time}</p>
      </div>
      <div class="flex items-center gap-2">
        <span class="text-sm font-bold text-amber-400">$${Number(e.amount).toFixed(2)}</span>
        <button onclick="deleteExpense(${e.id})" class="text-slate-500 hover:text-red-400 text-xs">✕</button>
      </div>
    </div>
  `).join('');

  // Resumen superior
  const doneTasks = state.tasks.filter((t) => t.done).length;
  const doneHabits = state.habits.filter((h) => h.doneToday).length;
  const totalSpent = state.expenses.reduce((sum, e) => sum + Number(e.amount), 0);

  document.getElementById('stat-tasks').textContent = `${doneTasks}/3`;
  document.getElementById('stat-habits').textContent = `${doneHabits}/${state.habits.length}`;
  document.getElementById('stat-spent').textContent = `$${totalSpent.toFixed(0)}`;
}

// Eventos de formularios
document.getElementById('task-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const input = document.getElementById('task-input');
  if (!input.value.trim()) return;
  if (state.tasks.length >= 3) {
    alert('Solo 3 prioridades por día para mantener el enfoque.');
    return;
  }
  state.tasks.push({ id: Date.now(), text: input.value.trim(), done: false });
  input.value = '';
  render();
});

document.getElementById('habit-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const input = document.getElementById('habit-input');
  if (!input.value.trim()) return;
  state.habits.push({ id: Date.now(), name: input.value.trim(), streak: 0, doneToday: false });
  input.value = '';
  render();
});

document.getElementById('expense-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const amount = document.getElementById('expense-amount').value;
  const category = document.getElementById('expense-category').value;
  const note = document.getElementById('expense-note').value.trim();
  if (!amount || Number(amount) <= 0) return;

  state.expenses.push({
    id: Date.now(),
    amount: parseFloat(amount),
    category,
    note,
    time: new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })
  });
  e.target.reset();
  render();
});

// Acciones
window.toggleTask = (id) => {
  const t = state.tasks.find((x) => x.id === id);
  if (t) t.done = !t.done;
  render();
};
window.deleteTask = (id) => {
  state.tasks = state.tasks.filter((x) => x.id !== id);
  render();
};
window.toggleHabit = (id) => {
  const h = state.habits.find((x) => x.id === id);
  if (h) {
    h.doneToday = !h.doneToday;
    h.streak = h.doneToday ? h.streak + 1 : Math.max(0, h.streak - 1);
  }
  render();
};
window.deleteExpense = (id) => {
  state.expenses = state.expenses.filter((x) => x.id !== id);
  render();
};

render();