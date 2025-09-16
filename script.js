// ===============================
// Elements
// ===============================
const taskInput = document.getElementById("task-input");
const addTaskBtn = document.getElementById("add-task");
const taskList = document.getElementById("task-list");
const filterBtns = document.querySelectorAll(".filters button");
const progressText = document.getElementById("progress");
const clearCompletedBtn = document.getElementById("clear-completed");
const themeToggle = document.getElementById("theme-toggle");

// Create delete all button dynamically
const deleteAllBtn = document.createElement("button");
deleteAllBtn.id = "delete-all";
deleteAllBtn.textContent = "Delete All";
document.querySelector("footer .actions")?.appendChild(deleteAllBtn);

// ===============================
// State
// ===============================
let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
let filter = "all";
let draggedIndex = null;

// ===============================
// Render Function
// ===============================
function renderTasks() {
  taskList.innerHTML = "";

  let filtered = tasks.filter(task => {
    if (filter === "active") return !task.completed;
    if (filter === "completed") return task.completed;
    return true;
  });

  filtered.forEach(task => {
    const index = tasks.indexOf(task);
    const li = document.createElement("li");
    li.className = task.completed ? "completed fade-in" : "fade-in";
    li.draggable = true;

    // =======================
    // Drag & Drop
    // =======================
    li.addEventListener("dragstart", () => {
      draggedIndex = index;
      li.classList.add("dragging");
    });

    li.addEventListener("dragend", () => {
      li.classList.remove("dragging");
    });

    li.addEventListener("dragover", e => {
      e.preventDefault();
      const bounding = li.getBoundingClientRect();
      const offset = bounding.y + bounding.height / 2;

      if (e.clientY > offset) {
        li.style.borderBottom = "2px solid var(--accent)";
        li.style.borderTop = "";
      } else {
        li.style.borderTop = "2px solid var(--accent)";
        li.style.borderBottom = "";
      }

      li.addEventListener("dragleave", () => {
        li.style.borderTop = "";
        li.style.borderBottom = "";
      });

      li.addEventListener("drop", () => {
        li.style.borderTop = "";
        li.style.borderBottom = "";
        reorderTasks(draggedIndex, index);
      });
    });

    // =======================
    // Custom Checkbox
    // =======================
    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = task.completed;
    checkbox.className = "custom-checkbox";
    checkbox.onchange = () => toggleTask(index);

    // =======================
    // Task Text (Editable)
    // =======================
    const span = document.createElement("span");
    span.textContent = task.text;
    span.ondblclick = () => editTask(index, span);

    // =======================
    // Delete Button
    // =======================
    const delBtn = document.createElement("button");
    delBtn.innerHTML = "🗑";
    delBtn.title = "Delete task";
    delBtn.onclick = () => animateDelete(index, li);

    li.appendChild(checkbox);
    li.appendChild(span);
    li.appendChild(delBtn);
    taskList.appendChild(li);
  });

  updateProgress();
  localStorage.setItem("tasks", JSON.stringify(tasks));
}

// ===============================
// Core Functions
// ===============================
function addTask() {
  const text = taskInput.value.trim();
  if (!text) return;
  tasks.push({ text, completed: false });
  taskInput.value = "";
  renderTasks();
}

function toggleTask(index) {
  tasks[index].completed = !tasks[index].completed;
  renderTasks();
}

function animateDelete(index, li) {
  li.classList.add("fade-out");
  setTimeout(() => {
    deleteTask(index);
  }, 400);
}

function deleteTask(index) {
  tasks.splice(index, 1);
  renderTasks();
}

function clearCompleted() {
  tasks = tasks.filter(task => !task.completed);
  renderTasks();
}

function deleteAll() {
  if (confirm("⚠️ Are you sure you want to delete ALL tasks?")) {
    tasks = [];
    renderTasks();
  }
}

function reorderTasks(fromIndex, toIndex) {
  if (fromIndex === toIndex || fromIndex < 0 || toIndex < 0) return;
  const movedTask = tasks.splice(fromIndex, 1)[0];
  tasks.splice(toIndex, 0, movedTask);
  renderTasks();
}

// ===============================
// Edit Task
// ===============================
function editTask(index, spanElement) {
  const input = document.createElement("input");
  input.type = "text";
  input.value = tasks[index].text;
  input.className = "edit-input";

  spanElement.replaceWith(input);
  input.focus();

  input.addEventListener("keypress", e => {
    if (e.key === "Enter") {
      saveEdit(index, input);
    }
  });
  input.addEventListener("blur", () => saveEdit(index, input));
}

function saveEdit(index, inputElement) {
  const newText = inputElement.value.trim();
  if (newText) {
    tasks[index].text = newText;
  }
  renderTasks();
}

// ===============================
// UI Helpers
// ===============================
function updateProgress() {
  const completed = tasks.filter(t => t.completed).length;
  progressText.textContent = `${completed} of ${tasks.length} tasks completed`;

  const progressBar = document.getElementById("progress-bar");
  const percent = tasks.length > 0 ? (completed / tasks.length) * 100 : 0;
  progressBar.style.width = `${percent}%`;
}

// ===============================
// Event Listeners
// ===============================
addTaskBtn.onclick = addTask;
taskInput.addEventListener("keypress", e => {
  if (e.key === "Enter") addTask();
});

filterBtns.forEach(btn => {
  btn.onclick = () => {
    filterBtns.forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    filter = btn.dataset.filter;
    renderTasks();
  };
});

clearCompletedBtn.onclick = clearCompleted;
deleteAllBtn.onclick = deleteAll;

themeToggle.onclick = () => {
  document.body.classList.toggle("dark");
  themeToggle.textContent = document.body.classList.contains("dark") ? "☀️" : "🌙";
};

// ===============================
// Init
// ===============================
renderTasks();
