// ===================================
// TASK MANAGER JAVASCRIPT (script.js)
// ===================================

// =========================
// DOM ELEMENTS
// =========================
const overlay = document.querySelector(".overlay");
const addBtn = document.querySelector(".btn-add");
const closeBtn = document.querySelector(".fa-xmark");
const todoList = document.getElementById("todoList");
const form = document.querySelector("form");
const btnSave = document.querySelector(".btn-save");

// Form input elements
const titleInput = document.getElementById("title");
const descriptionInput = document.getElementById("description");
const dueDateInput = document.getElementById("dueDate");
const prioritySelect = document.getElementById("priority");

const searchBar = document.getElementById("searchBar");
const priorityFilter = document.getElementById("priorityFilter");

// Variable to hold the reference to the todo element being edited
let taskToEdit = null;

// Array to store task objects for Local Storage
let tasks = [];

// =========================
// LOCAL STORAGE FUNCTIONS
// =========================

/**
 * Loads tasks from Local Storage and initializes the tasks array.
 */
function loadTasks() {
  const savedTasks = localStorage.getItem('tasks');
  if (savedTasks) {
    tasks = JSON.parse(savedTasks);
    renderTasks(); // Render loaded tasks to the DOM
  }
}

/**
 * Saves the current tasks array to Local Storage.
 */
function saveTasks() {
  localStorage.setItem('tasks', JSON.stringify(tasks));
}

// =========================
// RENDER FUNCTIONS
// =========================

/**
 * Generates the CSS class based on priority string.
 */
function getPriorityClass(priority) {
  return priority === "high"
    ? "priority-high"
    : priority === "medium"
      ? "priority-medium"
      : "priority-low";
}

/**
 * Creates the HTML string for a single task object.
 */
function createTaskHTML(task, index) {
  const priorityClass = getPriorityClass(task.priority);

  return `
        <div class="todo" data-priority="${task.priority}" data-index="${index}">
            <div class="todo-content">
                <input type="checkbox" ${task.completed ? 'checked' : ''} />
                <div>
                    <h2>${task.title}</h2>
                    <p>${task.description}</p>
                    <div class="date-priority-container">
                        <span class="${priorityClass}">
                            ${task.priority.charAt(0).toUpperCase() + task.priority.slice(1)} Priority
                        </span>
                        <span>Due: ${task.dueDate}</span>
                    </div>
                </div>
            </div>

            <div class="icon-container">
                <i class="fa-solid fa-pen"></i>
                <i class="fa-solid fa-trash"></i>
            </div>
        </div>
    `;
}

/**
 * Renders all tasks from the 'tasks' array to the DOM.
 */
function renderTasks() {
  todoList.innerHTML = ''; // Clear existing tasks

  tasks.forEach((task, index) => {
    const todoHTML = createTaskHTML(task, index);
    todoList.insertAdjacentHTML("beforeend", todoHTML);
  });

  attachTodoListeners(); // Attach listeners after rendering
  applyFilters(); // Apply filters to the newly rendered list
}

// =========================
// EVENT LISTENERS (UI Interactions)
// =========================

// Open form for adding a new task
addBtn.addEventListener("click", () => {
  taskToEdit = null;
  form.reset();
  btnSave.textContent = "Add Task";
  document.querySelector("form h2").textContent = "Add New Task";
  overlay.classList.add("active");
});

// Close form
closeBtn.addEventListener("click", () => {
  overlay.classList.remove("active");
});

// Form submission handler
form.addEventListener("submit", formSubmitHandler);

// Search and Filter handlers
searchBar.addEventListener("input", applyFilters);
priorityFilter.addEventListener("change", applyFilters);

// Load tasks on initial page load
document.addEventListener("DOMContentLoaded", loadTasks);


// =========================
// CORE LOGIC FUNCTIONS
// =========================

/**
 * Handles form submission for both adding a new task and editing an existing one.
 */
function formSubmitHandler(event) {
  event.preventDefault();

  const title = titleInput.value.trim();
  const description = descriptionInput.value.trim();
  const dueDate = dueDateInput.value;
  const priority = prioritySelect.value;

  if (!title || !description || !dueDate) return;

  const newTaskData = {
    title,
    description,
    dueDate,
    priority,
    completed: false // New tasks start as incomplete
  };

  if (taskToEdit !== null) {
    // --- EDIT MODE ---
    const index = taskToEdit; // taskToEdit now holds the index of the task in the array

    // Preserve original completion status
    newTaskData.completed = tasks[index].completed;

    tasks[index] = newTaskData;
    taskToEdit = null; // Clear the edit state
  } else {
    // --- ADD MODE ---
    tasks.push(newTaskData);
  }

  // Common cleanup steps
  saveTasks();
  renderTasks();
  overlay.classList.remove("active");
  event.target.reset();
}

/**
 * Attaches event listeners for edit, delete, and checkbox change actions
 * to all tasks in the list.
 */
function attachTodoListeners() {
  // We target the parent todo list and use event delegation for better performance
  todoList.removeEventListener('click', handleTodoClick);
  todoList.addEventListener('click', handleTodoClick);

  // Checkbox listener uses delegation as well
  todoList.removeEventListener('change', handleTodoChange);
  todoList.addEventListener('change', handleTodoChange);
}

/**
 * Handles click events within the todo list (for edit/delete icons).
 */
function handleTodoClick(event) {
  const todoElement = event.target.closest(".todo");
  if (!todoElement) return;

  const index = parseInt(todoElement.getAttribute('data-index'));

  if (event.target.classList.contains('fa-pen')) {
    handleEditClick(index);
  } else if (event.target.classList.contains('fa-trash')) {
    handleDeleteClick(index);
  }
}

/**
 * Handles change events within the todo list (for checkboxes).
 */
function handleTodoChange(event) {
  if (event.target.type === 'checkbox') {
    const todoElement = event.target.closest(".todo");
    const index = parseInt(todoElement.getAttribute('data-index'));

    tasks[index].completed = event.target.checked;
    saveTasks();
  }
}


/**
 * Opens the form and populates it with data from the task being edited.
 */
function handleEditClick(index) {
  const task = tasks[index];
  taskToEdit = index; // Store the array index being edited

  // Fill inputs
  titleInput.value = task.title;
  descriptionInput.value = task.description;
  dueDateInput.value = task.dueDate;
  prioritySelect.value = task.priority;

  // Update form context
  btnSave.textContent = "Save Changes";
  document.querySelector("form h2").textContent = "Edit Task";

  // Show the overlay
  overlay.classList.add("active");
}

/**
 * Handles the deletion of a task element.
 */
function handleDeleteClick(index) {
  if (confirm("Are you sure you want to delete this task?")) {
    tasks.splice(index, 1); // Remove 1 element at the given index
    saveTasks();
    renderTasks();
  }
}

/**
 * Filters the displayed tasks based on the search query and priority selection.
 */
function applyFilters() {
  const searchText = searchBar.value.toLowerCase();
  const filterPriority = priorityFilter.value;

  const todos = document.querySelectorAll(".todo");

  todos.forEach(todo => {
    const title = todo.querySelector("h2").innerText.toLowerCase();
    const desc = todo.querySelector("p").innerText.toLowerCase();
    const todoPriority = todo.getAttribute("data-priority");

    const matchesSearch =
      title.includes(searchText) || desc.includes(searchText);

    const matchesPriority =
      filterPriority === "all" || todoPriority === filterPriority;

    todo.style.display = (matchesSearch && matchesPriority)
      ? "flex" // Show
      : "none"; // Hide
  });
}