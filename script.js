// ----------------- Declarations: get elements from the page -----------------
const taskNameInput = document.getElementById('taskName');
const categorySelect = document.getElementById('taskCategory');
const deadlineInput = document.getElementById('taskDeadline');
const statusSelect = document.getElementById('taskStatus');
const addTaskBtn = document.getElementById('addTaskBtn');
const cancelEditBtn = document.getElementById('cancelEditBtn');

const tableBody = document.getElementById('tableBody');
const filterCategory = document.getElementById('filterCategory');
const filterStatus = document.getElementById('filterStatus');
const clearFiltersBtn = document.getElementById('clearFiltersBtn');

// ----------------- Tasks array (in-memory) and edit tracker -----------------
let tasks = []; // array that stores task objects
let editingId = null; // when editing, holds the id of the task being edited

// ----------------- localStorage key -----------------
const STORAGE_KEY = 'taskApp_tasks_v1';

// ----------------- Helpers -----------------
function formatDate(isoDate) {
  if (!isoDate) return '';
  const d = new Date(isoDate + 'T00:00:00');
  if (isNaN(d)) return isoDate;
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${mm}/${dd}/${d.getFullYear()}`;
}

function isOverdue(isoDate) {
  if (!isoDate) return false;
  const today = new Date();
  today.setHours(0,0,0,0);
  const d = new Date(isoDate + 'T00:00:00');
  return d < today;
}

function saveTasksToStorage() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch (e) {
    console.error('Could not save tasks', e);
  }
}

function loadTasksFromStorage() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return;
  try {
    tasks = JSON.parse(raw) || [];
  } catch (e) {
    console.error('Could not parse tasks from storage', e);
    tasks = [];
  }
}

// ----------------- Filter function using Array.filter -----------------
function applyFilters(list) {
  const cat = filterCategory.value;
  const stat = filterStatus.value;

  // Array.filter: we return only items that match both filters
  return list.filter(task => {
    const matchCategory = (cat === 'All') || (task.category === cat);
    const matchStatus = (stat === 'All') || (task.status === stat);
    return matchCategory && matchStatus;
  });
}

// ----------------- Update overdue statuses -----------------
function updateOverdueStatuses() {
  tasks.forEach(task => {
    if (task.status !== 'Completed' && isOverdue(task.deadline)) {
      task.status = 'Overdue';
    }
  });
}

// ----------------- Add or Save Edit handler -----------------
addTaskBtn.addEventListener('click', () => {
  const title = taskNameInput.value.trim();
  const category = categorySelect.value;
  const deadline = deadlineInput.value;
  let status = statusSelect.value;

  if (!title) {
    alert('Please enter a task name.');
    taskNameInput.focus();
    return;
  }

  if (isOverdue(deadline) && status !== 'Completed') {
    status = 'Overdue';
  }

  if (editingId) {
    // Save edits to existing task
    const t = tasks.find(x => x.id === editingId);
    if (t) {
      t.title = title;
      t.category = category;
      t.deadline = deadline;
      t.status = status;
      t.updatedAt = new Date().toISOString();
    }
    editingId = null;
    addTaskBtn.textContent = 'Add Task';
    cancelEditBtn.classList.add('hidden');
  } else {
    // Create new task
    const task = {
      id: Date.now().toString(),
      title,
      category,
      deadline,
      status,
      createdAt: new Date().toISOString()
    };
    tasks.push(task);
  }

  saveTasksToStorage();
  renderTasks();
  clearForm();
});

// ----------------- Cancel Edit -----------------
cancelEditBtn.addEventListener('click', () => {
  editingId = null;
  addTaskBtn.textContent = 'Add Task';
  cancelEditBtn.classList.add('hidden');
  clearForm();
});

// ----------------- Render tasks (build table rows) -----------------
function renderTasks() {
  updateOverdueStatuses();
  saveTasksToStorage();

  // clear table
  tableBody.innerHTML = '';

  // get filtered list using Array.filter
  const visibleTasks = applyFilters(tasks);

  if (visibleTasks.length === 0) {
    const tr = document.createElement('tr');
    const td = document.createElement('td');
    td.colSpan = 5;
    td.style.textAlign = 'center';
    td.textContent = 'No tasks to show.';
    tr.appendChild(td);
    tableBody.appendChild(tr);
    return;
  }

  visibleTasks.forEach(task => {
    const tr = document.createElement('tr');

    // Task name
    const tdName = document.createElement('td');
    tdName.textContent = task.title;
    tr.appendChild(tdName);

    // Category
    const tdCategory = document.createElement('td');
    tdCategory.textContent = task.category;
    tr.appendChild(tdCategory);

    // Deadline
    const tdDeadline = document.createElement('td');
    tdDeadline.textContent = formatDate(task.deadline);
    tr.appendChild(tdDeadline);

    // Status (dropdown inline)
    const tdStatus = document.createElement('td');
    const statusEl = document.createElement('select');
    ['Not Started', 'In Progress', 'Completed', 'Overdue'].forEach(opt => {
      const o = document.createElement('option');
      o.value = opt; o.textContent = opt;
      if (task.status === opt) o.selected = true;
      statusEl.appendChild(o);
    });
    statusEl.addEventListener('change', () => {
      let newStatus = statusEl.value;
      if (isOverdue(task.deadline) && newStatus !== 'Completed') {
        newStatus = 'Overdue';
        statusEl.value = 'Overdue';
      }
      task.status = newStatus;
      saveTasksToStorage();
      renderTasks();
    });
    tdStatus.appendChild(statusEl);
    tr.appendChild(tdStatus);

    // Actions: Edit + Delete
    const tdActions = document.createElement('td');

    // Edit button
    const editBtn = document.createElement('button');
    editBtn.className = 'action-btn';
    editBtn.textContent = 'Edit';
    editBtn.addEventListener('click', () => {
      // populate form with task values for editing
      editingId = task.id;
      taskNameInput.value = task.title;
      categorySelect.value = task.category;
      deadlineInput.value = task.deadline;
      statusSelect.value = task.status === 'Overdue' ? 'Not Started' : task.status;
      addTaskBtn.textContent = 'Save Changes';
      cancelEditBtn.classList.remove('hidden');
      // scroll to top of form so user sees it (helpful on small screens)
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
    tdActions.appendChild(editBtn);

    // Delete button
    const delBtn = document.createElement('button');
    delBtn.className = 'action-btn';
    delBtn.textContent = 'Delete';
    delBtn.addEventListener('click', () => {
      if (confirm('Delete this task?')) {
        tasks = tasks.filter(t => t.id !== task.id);
        saveTasksToStorage();
        renderTasks();
      }
    });
    tdActions.appendChild(delBtn);

    tr.appendChild(tdActions);
    tableBody.appendChild(tr);
  });
}

// ----------------- Clear the form inputs -----------------
function clearForm() {
  taskNameInput.value = '';
  categorySelect.selectedIndex = 0;
  deadlineInput.value = '';
  statusSelect.selectedIndex = 0;
  taskNameInput.focus();
}

// ----------------- Filter events: re-render when user changes filters -----------------
filterCategory.addEventListener('change', renderTasks);
filterStatus.addEventListener('change', renderTasks);
clearFiltersBtn.addEventListener('click', () => {
  filterCategory.value = 'All';
  filterStatus.value = 'All';
  renderTasks();
});

// ----------------- Periodic overdue check -----------------
setInterval(() => {
  updateOverdueStatuses();
  saveTasksToStorage();
  renderTasks();
}, 60_000);

// ----------------- Init -----------------
loadTasksFromStorage();
renderTasks();
