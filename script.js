// ===== Task Collaboration Tool =====
// Handles task creation, storage (localStorage), filtering, status updates and deletion.

const STORAGE_KEY = "tct_tasks";

// Load tasks from localStorage or start with an empty array
let tasks = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];

// DOM references
const taskForm = document.getElementById("taskForm");
const taskTitleInput = document.getElementById("taskTitle");
const assigneeInput = document.getElementById("assignee");
const taskDescInput = document.getElementById("taskDesc");
const priorityInput = document.getElementById("priority");
const dueDateInput = document.getElementById("dueDate");

const searchInput = document.getElementById("searchInput");
const filterStatus = document.getElementById("filterStatus");
const filterPriority = document.getElementById("filterPriority");

const todoList = document.getElementById("todoList");
const progressList = document.getElementById("progressList");
const doneList = document.getElementById("doneList");

const countTodo = document.getElementById("countTodo");
const countProgress = document.getElementById("countProgress");
const countDone = document.getElementById("countDone");

const cardTemplate = document.getElementById("taskCardTemplate");

// Generate a simple unique ID
function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2, 5);
}

// Save tasks to localStorage
function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

// Add a new task
function addTask(e) {
  e.preventDefault();

  const newTask = {
    id: generateId(),
    title: taskTitleInput.value.trim(),
    assignee: assigneeInput.value.trim(),
    description: taskDescInput.value.trim(),
    priority: priorityInput.value,
    dueDate: dueDateInput.value,
    status: "To Do",
    createdAt: new Date().toISOString()
  };

  if (!newTask.title || !newTask.assignee) return;

  tasks.push(newTask);
  saveTasks();
  taskForm.reset();
  priorityInput.value = "Medium";
  renderTasks();
}

// Delete a task
function deleteTask(id) {
  tasks = tasks.filter(t => t.id !== id);
  saveTasks();
  renderTasks();
}

// Update a task's status
function updateStatus(id, newStatus) {
  const task = tasks.find(t => t.id === id);
  if (task) {
    task.status = newStatus;
    saveTasks();
    renderTasks();
  }
}

// Build a single task card element from the template
function buildCard(task) {
  const node = cardTemplate.content.cloneNode(true);
  const card = node.querySelector(".task-card");

  const badge = node.querySelector(".priority-badge");
  badge.textContent = task.priority;
  badge.classList.add(`priority-${task.priority.toLowerCase()}`);

  node.querySelector(".task-title").textContent = task.title;
  node.querySelector(".task-desc").textContent = task.description || "No description provided.";
  node.querySelector(".assignee").textContent = "👤 " + task.assignee;
  node.querySelector(".due-date").textContent = task.dueDate ? "📅 " + task.dueDate : "📅 No due date";

  // Delete button
  node.querySelector(".delete-btn").addEventListener("click", () => deleteTask(task.id));

  // Status dropdown
  const statusControls = node.querySelector(".status-controls");
  const select = document.createElement("select");
  ["To Do", "In Progress", "Completed"].forEach(status => {
    const opt = document.createElement("option");
    opt.value = status;
    opt.textContent = status;
    if (status === task.status) opt.selected = true;
    select.appendChild(opt);
  });
  select.addEventListener("change", (e) => updateStatus(task.id, e.target.value));
  statusControls.appendChild(select);

  return node;
}

// Apply search + filter logic
function getFilteredTasks() {
  const searchTerm = searchInput.value.toLowerCase();
  const statusVal = filterStatus.value;
  const priorityVal = filterPriority.value;

  return tasks.filter(task => {
    const matchesSearch =
      task.title.toLowerCase().includes(searchTerm) ||
      task.assignee.toLowerCase().includes(searchTerm) ||
      task.description.toLowerCase().includes(searchTerm);

    const matchesStatus = statusVal === "all" || task.status === statusVal;
    const matchesPriority = priorityVal === "all" || task.priority === priorityVal;

    return matchesSearch && matchesStatus && matchesPriority;
  });
}

// Render all tasks into their respective columns
function renderTasks() {
  todoList.innerHTML = "";
  progressList.innerHTML = "";
  doneList.innerHTML = "";

  const filtered = getFilteredTasks();
  let todoCount = 0, progressCount = 0, doneCount = 0;

  filtered.forEach(task => {
    const card = buildCard(task);
    if (task.status === "To Do") {
      todoList.appendChild(card);
      todoCount++;
    } else if (task.status === "In Progress") {
      progressList.appendChild(card);
      progressCount++;
    } else {
      doneList.appendChild(card);
      doneCount++;
    }
  });

  countTodo.textContent = todoCount;
  countProgress.textContent = progressCount;
  countDone.textContent = doneCount;
}

// Event listeners
taskForm.addEventListener("submit", addTask);
searchInput.addEventListener("input", renderTasks);
filterStatus.addEventListener("change", renderTasks);
filterPriority.addEventListener("change", renderTasks);

// Seed with sample tasks on first run (optional, only if no saved data)
if (tasks.length === 0) {
  tasks = [
    {
      id: generateId(),
      title: "Design login page",
      assignee: "Jameer",
      description: "Create a clean responsive login UI",
      priority: "High",
      dueDate: "",
      status: "To Do",
      createdAt: new Date().toISOString()
    },
    {
      id: generateId(),
      title: "Setup project repository",
      assignee: "Jameer",
      description: "Initialize GitHub repo and push base files",
      priority: "Medium",
      dueDate: "",
      status: "Completed",
      createdAt: new Date().toISOString()
    }
  ];
  saveTasks();
}

// Initial render
renderTasks();
