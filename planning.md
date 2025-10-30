NOTES
The tasks will be an array of objects

javascript

//object below//

task =
{name: value,
date: value,
status: value,
category: value}

//array of objects//

taskList= [
    {}, 
    {}, 
    {}
]

```

On my HTML:
1. input fields: task name, category, deadline, status
2. Categories could be a dropdown menu (select element): Fun, Family, Work, Admin
3. Add an "Add Task" button


JAVASCRIPT 

document.querySelector()
document.createElement()
element.addEventListener("<type event", () => {});

const name;
let num;

function () {};

const arr = [];
function () {};

const arr = [];


-----------///Notes///---------------

Block declarations

What: These lines find elements on the page by their id and store a reference in a variable.

Why: We need to read what the user typed (task name, category, date, status) and attach behavior to the Add button. Storing them in variables makes it easy to use them later.

Analogy: Think of each const as grabbing a tool in your workbench so you can use it when needed.

Matches: This setup is required to implement adding tasks and manipulating the DOM (make page interactive).


EXAMPLE:

const taskNameInput = document.getElementById('taskName');
const categorySelect = document.getElementById('taskCategory');
const deadlineInput = document.getElementById('taskDeadline');
const statusSelect = document.getElementById('taskStatus');
const addTaskBtn = document.getElementById('addTaskBtn');

const tableBody = document.getElementById('tableBody');











