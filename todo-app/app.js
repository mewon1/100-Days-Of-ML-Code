(() => {
  const STORAGE_KEY = 'todo-app-tasks';

  // --- State ---
  let tasks = loadTasks();
  let currentFilter = 'all';

  // --- DOM refs ---
  const taskInput = document.getElementById('task-input');
  const prioritySelect = document.getElementById('priority-select');
  const addBtn = document.getElementById('add-btn');
  const taskList = document.getElementById('task-list');
  const filterBtns = document.querySelectorAll('.filter-btn');
  const taskCount = document.getElementById('task-count');
  const clearCompletedBtn = document.getElementById('clear-completed-btn');
  const dateDisplay = document.getElementById('date-display');

  // --- Init ---
  dateDisplay.textContent = new Date().toLocaleDateString('en-US', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
  });

  render();

  // --- Event listeners ---
  addBtn.addEventListener('click', addTask);

  taskInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') addTask();
  });

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      currentFilter = btn.dataset.filter;
      filterBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      render();
    });
  });

  clearCompletedBtn.addEventListener('click', () => {
    tasks = tasks.filter((t) => !t.completed);
    saveTasks();
    render();
  });

  // --- Core functions ---
  function addTask() {
    const text = taskInput.value.trim();
    if (!text) {
      taskInput.focus();
      return;
    }

    tasks.unshift({
      id: Date.now(),
      text,
      priority: prioritySelect.value,
      completed: false,
      createdAt: new Date().toISOString(),
    });

    taskInput.value = '';
    prioritySelect.value = 'normal';
    saveTasks();
    render();
    taskInput.focus();
  }

  function toggleTask(id) {
    const task = tasks.find((t) => t.id === id);
    if (task) {
      task.completed = !task.completed;
      saveTasks();
      render();
    }
  }

  function deleteTask(id) {
    tasks = tasks.filter((t) => t.id !== id);
    saveTasks();
    render();
  }

  function getFilteredTasks() {
    switch (currentFilter) {
      case 'active':    return tasks.filter((t) => !t.completed);
      case 'completed': return tasks.filter((t) => t.completed);
      default:          return tasks;
    }
  }

  function render() {
    const filtered = getFilteredTasks();

    taskList.innerHTML = '';

    filtered.forEach((task) => {
      const li = document.createElement('li');
      li.className = 'task-item' + (task.completed ? ' completed' : '');
      li.dataset.id = task.id;

      const checkbox = document.createElement('div');
      checkbox.className = 'task-checkbox';
      checkbox.title = task.completed ? 'Mark as active' : 'Mark as complete';
      checkbox.addEventListener('click', () => toggleTask(task.id));

      const textSpan = document.createElement('span');
      textSpan.className = 'task-text';
      textSpan.textContent = task.text;

      const badge = document.createElement('span');
      badge.className = `priority-badge ${task.priority}`;
      badge.textContent = task.priority;

      const deleteBtn = document.createElement('button');
      deleteBtn.className = 'delete-btn';
      deleteBtn.innerHTML = '&times;';
      deleteBtn.title = 'Delete task';
      deleteBtn.addEventListener('click', () => deleteTask(task.id));

      li.append(checkbox, textSpan, badge, deleteBtn);
      taskList.appendChild(li);
    });

    // Update footer count
    const activeCount = tasks.filter((t) => !t.completed).length;
    taskCount.textContent = `${activeCount} task${activeCount !== 1 ? 's' : ''} remaining`;
  }

  // --- Persistence ---
  function saveTasks() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  }

  function loadTasks() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
    } catch {
      return [];
    }
  }
})();
