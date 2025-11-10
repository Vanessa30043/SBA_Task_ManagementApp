// ----------------- DOM Selection (Lesson 3-4) -----------------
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

// ----------------- State variables -----------------
let tasks = []; // store tasks
let editingId = null; // track editing task

// ----------------- Helper functions -----------------
function formatDate(isoDate) {
  if (!isoDate) return '';
  const d = new Date(isoDate);
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${mm}/${dd}/${d.getFullYear()}`;
}

function isOverdue(isoDate) {
  if (!isoDate) return false;
  const today = new Date();
  today.setHours(0,0,0,0);
  const d = new Date(isoDate);
  return d < today;
}

function clearForm() {
  taskNameInput.value = '';
  categorySelect.selectedIndex = 0;
  deadlineInput.value = '';
  statusSelect.selectedIndex = 0;
  taskNameInput.focus();
}

// ----------------- Render tasks -----------------
function renderTasks() {
  tableBody.innerHTML = '';

  const visibleTasks = tasks.filter(task => {
    const catMatch = filterCategory.value === 'All' || task.category === filterCategory.value;
    const statMatch = filterStatus.value === 'All' || task.status === filterStatus.value;
    return catMatch && statMatch;
  });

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

    const tdName = document.createElement('td');
    tdName.textContent = task.title;
    tr.appendChild(tdName);

    const tdCategory = document.createElement('td');
    tdCategory.textContent = task.category;
    tr.appendChild(tdCategory);

    const tdDeadline = document.createElement('td');
    tdDeadline.textContent = formatDate(task.deadline);
    tr.appendChild(tdDeadline);

    const tdStatus = document.createElement('td');
    tdStatus.textContent = task.status;
    tr.appendChild(tdStatus);

    const tdActions = document.createElement('td');

    const editBtn = document.createElement('button');
    editBtn.className = 'action-btn';
    editBtn.textContent = 'Edit';
    editBtn.addEventListener('click', () => {
      editingId = task.id;
      taskNameInput.value = task.title;
      categorySelect.value = task.category;
      deadlineInput.value = task.deadline;
      statusSelect.value = task.status === 'Overdue' ? 'Not Started' : task.status;
      addTaskBtn.textContent = 'Save Changes';
      cancelEditBtn.classList.remove('hidden');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
    tdActions.appendChild(editBtn);

    const delBtn = document.createElement('button');
    delBtn.className = 'action-btn';
    delBtn.textContent = 'Delete';
    delBtn.addEventListener('click', () => {
      if (confirm('Delete this task?')) {
        tasks = tasks.filter(t => t.id !== task.id);
        renderTasks();
      }
    });
    tdActions.appendChild(delBtn);

    tr.appendChild(tdActions);
    tableBody.appendChild(tr);
  });
}

// ----------------- Add / Edit task -----------------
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

  if (isOverdue(deadline) && status !== 'Completed') status = 'Overdue';

  if (editingId) {
    const task = tasks.find(t => t.id === editingId);
    if (task) {
      task.title = title;
      task.category = category;
      task.deadline = deadline;
      task.status = status;
    }
    editingId = null;
    addTaskBtn.textContent = 'Add Task';
    cancelEditBtn.classList.add('hidden');
  } else {
    tasks.push({
      id: Date.now().toString(),
      title,
      category,
      deadline,
      status
    });
  }

  renderTasks();
  clearForm();
});

// ----------------- Cancel edit -----------------
cancelEditBtn.addEventListener('click', () => {
  editingId = null;
  addTaskBtn.textContent = 'Add Task';
  cancelEditBtn.classList.add('hidden');
  clearForm();
});

// ----------------- Filters -----------------
filterCategory.addEventListener('change', renderTasks);
filterStatus.addEventListener('change', renderTasks);
document.getElementById('clearFiltersBtn').addEventListener('click', () => {
  filterCategory.value = 'All';
  filterStatus.value = 'All';
  renderTasks();
});

// ----------------- Auto update overdue tasks every 60s -----------------
setInterval(() => {
  tasks.forEach(task => {
    if (task.status !== 'Completed' && isOverdue(task.deadline)) {
      task.status = 'Overdue';
    }
  });
  renderTasks();
}, 60000);

// ----------------- Initialize -----------------
renderTasks();
