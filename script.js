/*


    - Lesson 1: JS basics (variables, strings, conditionals)
      https://ps-lms.vercel.app/curriculum/se/411/lesson-1
    - Lesson 3: DOM & Events (getElementById, addEventListener, createElement)
      https://ps-lms.vercel.app/curriculum/se/411/lesson-3
 
*/

// --- 1. Select elements from the page (DOM) ---
// Using getElementById from Lesson 3 to grab inputs, table body, and buttons
let taskForm = document.getElementById('taskForm');        // whole form
let taskNameInput = document.getElementById('taskName');   // input for task name
let categorySelect = document.getElementById('taskCategory'); // dropdown for category
let deadlineInput = document.getElementById('taskDeadline'); // input for deadline
let statusSelect = document.getElementById('taskStatus');     // dropdown for status
let tableBody = document.getElementById('tableBody');     // table body to display tasks
let filterCategory = document.getElementById('filterCategory'); // filter dropdown
let filterStatus = document.getElementById('filterStatus');     // filter dropdown
let clearFiltersBtn = document.getElementById('clearFiltersBtn'); // reset filters
let taskNameError = document.getElementById('taskNameError');    // display validation message

// --- 2. In-memory storage for tasks ---
// Using a simple array of objects to hold all tasks
let tasks = [];

// --- 3. Render tasks in the table ---
// This function builds table rows from the tasks array
function renderTasks() {
  tableBody.innerHTML = ''; // clear the table first

  // Apply filters: check if each task matches the selected category and status

  // ===  -> Strict equality: checks value AND type
  //  ||   -> Logical OR: true if either side is true 
  // &&   -> Logical AND: true only if both sides are true//

  let visibleTasks = tasks.filter(function(task) {
    let categoryMatch = filterCategory.value === 'All' || task.category === filterCategory.value;
    let statusMatch = filterStatus.value === 'All' || task.status === filterStatus.value;
    return categoryMatch && statusMatch;
  });

  // If no tasks match filters, show a message
  if (visibleTasks.length === 0) {
    let tr = document.createElement('tr'); // create a table row
    let td = document.createElement('td'); // create one cell
    td.colSpan = 5; // make it span all columns
    td.textContent = 'No tasks to show.'; // display message
    tr.appendChild(td); // put cell in row
    tableBody.appendChild(tr); // add row to table
    return; // exit function
  }

  // Loop through each visible task and create table rows ="tr"
  visibleTasks.forEach(function(task) {
    let tr = document.createElement('tr');

    //  Task Name column
    let tdName = document.createElement('td');
    tdName.textContent = task.title; // show task title
    tr.appendChild(tdName);

    //  Category column
    let tdCategory = document.createElement('td');
    tdCategory.textContent = task.category;
    tr.appendChild(tdCategory);

    // Deadline column
    let tdDeadline = document.createElement('td');
    tdDeadline.textContent = task.deadline || ''; // show date or empty if none
    tr.appendChild(tdDeadline);

    // Status column
    let tdStatus = document.createElement('td');
    tdStatus.textContent = task.status;
    tr.appendChild(tdStatus);

    // Actions column (Delete button)
    let tdActions = document.createElement('td');
    let delBtn = document.createElement('button');
    delBtn.textContent = 'Delete';
    delBtn.className = 'action-btn';
    
    // Add click event to delete the task
    delBtn.addEventListener('click', function() {
      // Filter out the task we want to delete (Lesson 4 array method)
      tasks = tasks.filter(function(t) {
        return t.id !== task.id; // keep all except the one clicked
      });
      renderTasks(); // re-render table after deletion
    });

    tdActions.appendChild(delBtn); // add delete button to actions column
    tr.appendChild(tdActions); // add actions column to row

    tableBody.appendChild(tr); // add row to table body
  });
}

// --- Add new task from form submission ---
// using form submit event + preventDefault
taskForm.addEventListener('submit', function(e) {
  e.preventDefault(); // stop page reload

  // Get input values (Lesson 3: .value)
  let title = taskNameInput.value.trim(); // remove extra spaces
  let category = categorySelect.value;
  let deadline = deadlineInput.value;
  let status = statusSelect.value;

  // Validation: Task name cannot be empty (Lesson 1: conditionals)
  if (!title) {
    taskNameError.textContent = 'Task name is required.'; // show error message
    taskNameInput.focus(); // put cursor in input
    return; // stop further execution
  } else {
    taskNameError.textContent = ''; // clear error if input is ok
  }

  // 4b. Add task object to array (Lesson 1 & 3)
  tasks.push({
    id: String(Date.now()), // id using timestamp
    title: title,
    category: category,
    deadline: deadline,
    status: status
  });

  // 4c. Clear form fields (Lesson 3)
  taskNameInput.value = '';// taskNameInput.value = ''-> empties the task name input
  categorySelect.selectedIndex = 0; //- categorySelect.selectedIndex = 0 -> resets category dropdown to first option
  deadlineInput.value = ''; // - deadlineInput.value = '' -> clears the deadline input
  statusSelect.selectedIndex = 0; // - statusSelect.selectedIndex = 0  -> resets status dropdown to first option

  renderTasks(); // update table
});

// --- 5. Filters ---
// When filter dropdowns change, re-render tasks
filterCategory.addEventListener('change', renderTasks);
filterStatus.addEventListener('change', renderTasks);

// --- 6. Clear filters button ---
clearFiltersBtn.addEventListener('click', function() {
  filterCategory.value = 'All';
  filterStatus.value = 'All';
  renderTasks();
});

// --- 7. Initial render ---
// Display table even if empty when page loads
renderTasks();
