// The Forge — habit tracker, adapted to run on localStorage for a hosted static site.
(function () {
  const HABITS_KEY = 'kindling:habits';
  let habits = []; // [{id, name, streak, lastDone}]

  function todayStr() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }
  function daysBetween(a, b) {
    return Math.round((new Date(b + 'T00:00:00') - new Date(a + 'T00:00:00')) / 86400000);
  }
  function daysAgoFrom(dateStr, n) {
    const d = new Date(dateStr + 'T00:00:00');
    d.setDate(d.getDate() - n);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function load() {
    try {
      const raw = localStorage.getItem(HABITS_KEY);
      habits = raw ? JSON.parse(raw) : [];
    } catch (e) {
      habits = [];
      console.error('Could not read habits from localStorage:', e);
    }
    render();
  }
  function save() {
    try { localStorage.setItem(HABITS_KEY, JSON.stringify(habits)); }
    catch (e) { console.error('Could not save habits to localStorage:', e); }
  }

  function bump(id, numEl) {
    const habit = habits.find(h => h.id === id);
    if (!habit) return;
    const t = todayStr();

    if (habit.lastDone === t) {
      habit.streak = Math.max(0, habit.streak - 1);
      habit.lastDone = habit.streak === 0 ? null : daysAgoFrom(t, 1);
      save(); render();
      return;
    }
    if (habit.lastDone) {
      habit.streak = daysBetween(habit.lastDone, t) > 1 ? 1 : habit.streak + 1;
    } else {
      habit.streak = 1;
    }
    habit.lastDone = t;
    save();
    if (numEl) { numEl.classList.add('bump'); setTimeout(() => numEl.classList.remove('bump'), 180); }
    render();
  }

  function removeHabit(id) {
    habits = habits.filter(h => h.id !== id);
    save(); render();
  }

  function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  function render() {
    const list = document.getElementById('habitsList');
    if (!list) return;
    list.innerHTML = '';

    if (habits.length === 0) {
      list.innerHTML = `
        <div class="empty">
          <div class="anvil">The anvil is empty</div>
          <p>Add your first habit above and forge today's streak.</p>
        </div>`;
      return;
    }

    const t = todayStr();
    habits.forEach(habit => {
      const doneToday = habit.lastDone === t;
      const streak = habit.streak || 0;

      const card = document.createElement('div');
      card.className = 'habit';
      card.innerHTML = `
        <div class="habit-info">
          <div class="habit-name">${escapeHtml(habit.name)}</div>
          <div class="streak-row ${streak === 0 ? 'zero' : ''}">
            <span class="streak-num">${streak}</span>
            <span class="streak-label">day streak</span>
          </div>
        </div>
        <div class="habit-actions">
          <button class="bump-btn ${doneToday ? 'done' : ''}" aria-label="${doneToday ? 'Undo today' : 'Mark today done'}"></button>
          <span class="bump-hint">${doneToday ? 'done' : 'today'}</span>
        </div>
        <button class="del-btn" title="Remove habit" aria-label="Remove habit">✕</button>
      `;
      const bumpBtn = card.querySelector('.bump-btn');
      const numEl = card.querySelector('.streak-num');
      bumpBtn.addEventListener('click', () => bump(habit.id, numEl));
      card.querySelector('.del-btn').addEventListener('click', () => removeHabit(habit.id));
      list.appendChild(card);
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('addForm');
    form?.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = document.getElementById('habitInput');
      const name = input.value.trim();
      if (!name) return;
      habits.push({ id: 'h_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7), name, streak: 0, lastDone: null });
      input.value = '';
      save(); render();
    });
    load();
  });
})();
