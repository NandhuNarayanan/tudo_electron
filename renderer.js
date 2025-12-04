const STORAGE_KEY = 'todo-studio-state-v1';

function loadState() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { todos: [], streak: 0, lastCompletedDate: null, theme: 'dark' };
    const parsed = JSON.parse(raw);
    return {
      todos: Array.isArray(parsed.todos) ? parsed.todos : [],
      streak: typeof parsed.streak === 'number' ? parsed.streak : 0,
      lastCompletedDate: parsed.lastCompletedDate || null,
      theme: parsed.theme === 'light' ? 'light' : 'dark',
    };
  } catch {
    return { todos: [], streak: 0, lastCompletedDate: null, theme: 'dark' };
  }
}

function saveState(state) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

function isSameDay(a, b) {
  return a && b && a.slice(0, 10) === b.slice(0, 10);
}

function isBeforeToday(dateStr) {
  if (!dateStr) return false;
  const today = todayISO();
  return dateStr.slice(0, 10) < today;
}

document.addEventListener('DOMContentLoaded', () => {
  const state = loadState();

  const els = {
    themeToggle: document.getElementById('themeToggle'),
    themeLabel: document.querySelector('.theme-toggle-label'),
    newTaskForm: document.getElementById('newTaskForm'),
    newTaskTitle: document.getElementById('newTaskTitle'),
    newTaskPriority: document.getElementById('newTaskPriority'),
    newTaskDue: document.getElementById('newTaskDue'),
    todoList: document.getElementById('todoList'),
    emptyState: document.getElementById('emptyState'),
    filterGroup: document.getElementById('filterGroup'),
    searchInput: document.getElementById('searchInput'),
    clearCompleted: document.getElementById('clearCompleted'),
    resetAll: document.getElementById('resetAll'),
    summaryActiveCount: document.getElementById('summaryActiveCount'),
    summaryCompletion: document.getElementById('summaryCompletion'),
    progressFill: document.getElementById('progressFill'),
    statToday: document.getElementById('statToday'),
    statOverdue: document.getElementById('statOverdue'),
    statHigh: document.getElementById('statHigh'),
    statCompleted: document.getElementById('statCompleted'),
    statStreak: document.getElementById('statStreak'),
  };

  let todos = state.todos;
  let currentFilter = 'all';
  let searchQuery = '';
  let streak = state.streak || 0;
  let lastCompletedDate = state.lastCompletedDate;
  let theme = state.theme || 'dark';

  function applyTheme() {
    if (theme === 'light') {
      document.body.classList.add('theme-light');
      els.themeLabel.textContent = 'Light';
    } else {
      document.body.classList.remove('theme-light');
      els.themeLabel.textContent = 'Dark';
    }
  }

  function persist() {
    saveState({ todos, streak, lastCompletedDate, theme });
  }

  function nextId() {
    return (
      Date.now().toString(36) +
      '-' +
      Math.random().toString(36).slice(2, 8)
    );
  }

  function addTodo(title, priority, dueDate) {
    todos.unshift({
      id: nextId(),
      title: title.trim(),
      notes: '',
      priority,
      dueDate: dueDate || null,
      completed: false,
      createdAt: new Date().toISOString(),
      completedAt: null,
    });
    persist();
    render();
  }

  function toggleTodo(id) {
    const t = todos.find((x) => x.id === id);
    if (!t) return;
    t.completed = !t.completed;
    t.completedAt = t.completed ? new Date().toISOString() : null;

    if (t.completed) {
      const today = todayISO();
      if (!lastCompletedDate) {
        streak = 1;
        lastCompletedDate = today;
      } else if (isSameDay(lastCompletedDate, today)) {
        // same day, streak unchanged
      } else {
        const prev = new Date(lastCompletedDate);
        const diffDays = Math.round(
          (new Date(today) - prev) / (1000 * 60 * 60 * 24),
        );
        if (diffDays === 1) {
          streak += 1;
        } else if (diffDays > 1) {
          streak = 1;
        }
        lastCompletedDate = today;
      }
    }

    persist();
    render();
  }

  function editTodoTitle(id, newTitle) {
    const t = todos.find((x) => x.id === id);
    if (!t) return;
    t.title = newTitle.trim();
    persist();
    render();
  }

  function deleteTodo(id) {
    todos = todos.filter((x) => x.id !== id);
    persist();
    render();
  }

  function clearCompleted() {
    todos = todos.filter((x) => !x.completed);
    persist();
    render();
  }

  function resetWorkspace() {
    todos = [];
    streak = 0;
    lastCompletedDate = null;
    persist();
    render();
  }

  function applyFilterAndSearch(list) {
    let out = list;
    if (currentFilter === 'active') {
      out = out.filter((t) => !t.completed);
    } else if (currentFilter === 'completed') {
      out = out.filter((t) => t.completed);
    } else if (currentFilter === 'today') {
      const today = todayISO();
      out = out.filter((t) => t.dueDate && isSameDay(t.dueDate, today));
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      out = out.filter(
        (t) =>
          t.title.toLowerCase().includes(q) ||
          (t.notes && t.notes.toLowerCase().includes(q)),
      );
    }
    return out;
  }

  function renderStats() {
    const total = todos.length;
    const completed = todos.filter((t) => t.completed).length;
    const active = total - completed;
    const today = todayISO();
    const todayCount = todos.filter(
      (t) => t.dueDate && isSameDay(t.dueDate, today),
    ).length;
    const overdueCount = todos.filter(
      (t) => !t.completed && isBeforeToday(t.dueDate),
    ).length;
    const highCount = todos.filter(
      (t) => !t.completed && t.priority === 'high',
    ).length;

    const completion = total === 0 ? 0 : Math.round((completed / total) * 100);

    els.summaryActiveCount.textContent = active;
    els.summaryCompletion.textContent = `${completion}%`;
    els.progressFill.style.transform = `scaleX(${completion / 100})`;
    els.statToday.textContent = todayCount;
    els.statOverdue.textContent = overdueCount;
    els.statHigh.textContent = highCount;
    els.statCompleted.textContent = completed;
    els.statStreak.textContent = streak;
  }

  function renderTodos() {
    const rendered = applyFilterAndSearch(todos);
    els.todoList.innerHTML = '';

    if (rendered.length === 0) {
      els.emptyState.style.display = 'block';
      return;
    }
    els.emptyState.style.display = 'none';

    const today = todayISO();

    for (const t of rendered) {
      const li = document.createElement('li');
      li.className = 'todo-item';
      if (t.completed) li.classList.add('completed');
      li.dataset.id = t.id;

      const main = document.createElement('div');
      main.className = 'todo-main';
      const cb = document.createElement('button');
      cb.type = 'button';
      cb.className = 'checkbox';
      cb.innerHTML = '<span class="checkbox-inner"></span>';
      cb.addEventListener('click', () => toggleTodo(t.id));

      const text = document.createElement('div');
      text.className = 'todo-text';
      const title = document.createElement('div');
      title.className = 'todo-title';
      title.textContent = t.title;

      title.addEventListener('click', () => {
        const newText = window.prompt('Update task title', t.title);
        if (newText && newText.trim()) {
          editTodoTitle(t.id, newText);
        }
      });

      const meta = document.createElement('div');
      meta.className = 'todo-meta';

      const created = new Date(t.createdAt);
      const createdBadge = document.createElement('span');
      createdBadge.className = 'badge-pill';
      createdBadge.textContent = created.toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      });
      meta.appendChild(createdBadge);

      if (t.priority) {
        const p = document.createElement('span');
        p.className = `badge-pill ${t.priority}`;
        p.textContent =
          t.priority === 'high'
            ? 'High'
            : t.priority === 'medium'
            ? 'Medium'
            : 'Low';
        meta.appendChild(p);
      }

      if (t.dueDate) {
        const due = document.createElement('span');
        due.className = 'badge-pill';
        let label = '';
        if (isSameDay(t.dueDate, today)) {
          due.classList.add('today');
          label = 'Today';
        } else if (isBeforeToday(t.dueDate)) {
          due.classList.add('overdue');
          label = 'Overdue';
        } else {
          label = new Date(t.dueDate).toLocaleDateString();
        }
        due.textContent = label;
        meta.appendChild(due);
      }

      text.appendChild(title);
      text.appendChild(meta);

      main.appendChild(cb);
      main.appendChild(text);

      const spacer = document.createElement('div');

      const actions = document.createElement('div');
      actions.className = 'todo-actions';
      const editBtn = document.createElement('button');
      editBtn.type = 'button';
      editBtn.className = 'icon-btn';
      editBtn.title = 'Rename';
      editBtn.textContent = '✎';
      editBtn.addEventListener('click', () => {
        const newText = window.prompt('Update task title', t.title);
        if (newText && newText.trim()) {
          editTodoTitle(t.id, newText);
        }
      });

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'icon-btn delete';
      delBtn.title = 'Delete';
      delBtn.textContent = '⋯';
      delBtn.addEventListener('click', () => {
        if (window.confirm('Delete this task?')) {
          deleteTodo(t.id);
        }
      });

      actions.appendChild(editBtn);
      actions.appendChild(delBtn);

      li.appendChild(main);
      li.appendChild(spacer);
      li.appendChild(actions);

      els.todoList.appendChild(li);
    }
  }

  function render() {
    renderTodos();
    renderStats();
  }

  els.newTaskForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const title = els.newTaskTitle.value.trim();
    if (!title) return;
    const priority = els.newTaskPriority.value || 'medium';
    const due = els.newTaskDue.value || null;
    addTodo(title, priority, due);
    els.newTaskTitle.value = '';
  });

  els.filterGroup.addEventListener('click', (e) => {
    const btn = e.target.closest('.chip');
    if (!btn) return;
    currentFilter = btn.dataset.filter || 'all';
    for (const child of els.filterGroup.querySelectorAll('.chip')) {
      child.classList.toggle('active', child === btn);
    }
    render();
  });

  els.searchInput.addEventListener('input', (e) => {
    searchQuery = e.target.value || '';
    render();
  });

  els.clearCompleted.addEventListener('click', () => {
    if (!todos.some((t) => t.completed)) return;
    if (window.confirm('Clear all completed tasks?')) {
      clearCompleted();
    }
  });

  els.resetAll.addEventListener('click', () => {
    if (
      window.confirm(
        'Reset workspace? This will remove all tasks and stats.',
      )
    ) {
      resetWorkspace();
    }
  });

  els.themeToggle.addEventListener('click', () => {
    theme = theme === 'dark' ? 'light' : 'dark';
    applyTheme();
    persist();
  });

  window.addEventListener('keydown', (e) => {
    const meta = e.metaKey || e.ctrlKey;
    if (meta && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      els.searchInput.focus();
      els.searchInput.select();
    }
    if (meta && e.key.toLowerCase() === 'n') {
      e.preventDefault();
      els.newTaskTitle.focus();
      els.newTaskTitle.select();
    }
  });

  applyTheme();
  render();
});

