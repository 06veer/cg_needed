const STORAGE_KEY = "modernTodo.tasks";
const THEME_KEY = "modernTodo.theme";

const todoForm = document.getElementById("todoForm");
const todoInput = document.getElementById("todoInput");
const todoList = document.getElementById("todoList");
const emptyState = document.getElementById("emptyState");
const itemsLeft = document.getElementById("itemsLeft");
const clearCompletedBtn = document.getElementById("clearCompleted");
const filterBtns = document.querySelectorAll(".filter-btn");
const themeToggle = document.getElementById("themeToggle");
const itemTemplate = document.getElementById("todoItemTemplate");

let tasks = loadTasks();
let currentFilter = "all";

initTheme();
render();

function loadTasks() {
  try {
    const data = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function createTask(text) {
  return {
    id: crypto.randomUUID(),
    text: text.trim(),
    completed: false,
    createdAt: Date.now(),
  };
}

function getFilteredTasks() {
  if (currentFilter === "active") {
    return tasks.filter((task) => !task.completed);
  }
  if (currentFilter === "completed") {
    return tasks.filter((task) => task.completed);
  }
  return tasks;
}

function updateFooter() {
  const left = tasks.filter((task) => !task.completed).length;
  itemsLeft.textContent = `${left} item${left === 1 ? "" : "s"} left`;
}

function render() {
  todoList.innerHTML = "";
  const visibleTasks = getFilteredTasks();

  visibleTasks.forEach((task) => {
    const node = itemTemplate.content.firstElementChild.cloneNode(true);
    const check = node.querySelector(".todo-check");
    const text = node.querySelector(".todo-text");
    const del = node.querySelector(".delete-btn");

    node.dataset.id = task.id;
    check.checked = task.completed;
    text.textContent = task.text;
    node.classList.toggle("completed", task.completed);

    check.addEventListener("change", () => toggleTask(task.id));
    del.addEventListener("click", () => deleteTask(task.id));

    todoList.appendChild(node);
  });

  emptyState.style.display = visibleTasks.length ? "none" : "block";
  updateFooter();
  saveTasks();
}

function addTask(text) {
  const value = text.trim();
  if (!value) return;
  tasks.unshift(createTask(value));
  render();
}

function deleteTask(id) {
  tasks = tasks.filter((task) => task.id !== id);
  render();
}

function toggleTask(id) {
  tasks = tasks.map((task) =>
    task.id === id ? { ...task, completed: !task.completed } : task
  );
  render();
}

function clearCompleted() {
  tasks = tasks.filter((task) => !task.completed);
  render();
}

function setFilter(filter) {
  currentFilter = filter;

  filterBtns.forEach((btn) => {
    const active = btn.dataset.filter === filter;
    btn.classList.toggle("active", active);
    btn.setAttribute("aria-selected", String(active));
  });

  render();
}

function initTheme() {
  const savedTheme = localStorage.getItem(THEME_KEY);
  const prefersLight = window.matchMedia("(prefers-color-scheme: light)").matches;
  const isLight = savedTheme ? savedTheme === "light" : prefersLight;

  document.body.classList.toggle("light", isLight);
  themeToggle.textContent = isLight ? "☀️" : "🌙";
}

function toggleTheme() {
  const nowLight = !document.body.classList.contains("light");
  document.body.classList.toggle("light", nowLight);
  themeToggle.textContent = nowLight ? "☀️" : "🌙";
  localStorage.setItem(THEME_KEY, nowLight ? "light" : "dark");
}

todoForm.addEventListener("submit", (event) => {
  event.preventDefault();
  addTask(todoInput.value);
  todoInput.value = "";
  todoInput.focus();
});

clearCompletedBtn.addEventListener("click", clearCompleted);

filterBtns.forEach((btn) => {
  btn.addEventListener("click", () => setFilter(btn.dataset.filter));
});

themeToggle.addEventListener("click", toggleTheme);
