const STORAGE_KEY = "simple_todo_tasks_v1";

const form = document.getElementById("todo-form");
const input = document.getElementById("todo-input");
const list = document.getElementById("todo-list");
const emptyState = document.getElementById("empty-state");
const itemsLeft = document.getElementById("items-left");
const clearCompletedBtn = document.getElementById("clear-completed");
const filterButtons = document.querySelectorAll(".filter-btn");

let tasks = loadTasks();
let currentFilter = "all";

/**
 * Load persisted tasks from localStorage safely.
 * @returns {Array<{id: string, text: string, completed: boolean}>}
 */
function loadTasks() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        const parsed = raw ? JSON.parse(raw) : [];
        return Array.isArray(parsed) ? parsed : [];
    } catch {
        return [];
    }
}

/**
 * Save current tasks to localStorage.
 */
function saveTasks() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

/**
 * Generate a unique identifier for a new task.
 * @returns {string}
 */
function createId() {
    if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
        return crypto.randomUUID();
    }
    return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

/**
 * Return tasks matching the active filter.
 * @returns {Array<{id: string, text: string, completed: boolean}>}
 */
function getFilteredTasks() {
    if (currentFilter === "active") {
        return tasks.filter((task) => !task.completed);
    }
    if (currentFilter === "completed") {
        return tasks.filter((task) => task.completed);
    }
    return tasks;
}

/**
 * Build a single task list item element.
 * @param {{id: string, text: string, completed: boolean}} task
 * @returns {HTMLLIElement}
 */
function createTaskElement(task) {
    const li = document.createElement("li");
    li.className = `todo-item${task.completed ? " completed" : ""}`;
    li.dataset.id = task.id;

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.className = "todo-checkbox";
    checkbox.checked = task.completed;
    checkbox.id = `task-${task.id}`;
    checkbox.addEventListener("change", () => toggleTask(task.id));

    const label = document.createElement("label");
    label.className = "todo-text";
    label.htmlFor = checkbox.id;
    label.textContent = task.text;

    const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.className = "delete-btn";
    deleteBtn.setAttribute("aria-label", `Delete "${task.text}"`);
    deleteBtn.innerHTML = "&times;";
    deleteBtn.addEventListener("click", () => deleteTask(task.id));

    li.append(checkbox, label, deleteBtn);
    return li;
}

/**
 * Render the task list, counts, and empty state.
 */
function render() {
    const visibleTasks = getFilteredTasks();
    list.replaceChildren(...visibleTasks.map(createTaskElement));

    const remainingCount = tasks.filter((task) => !task.completed).length;
    const completedCount = tasks.length - remainingCount;

    itemsLeft.textContent = `${remainingCount} ${remainingCount === 1 ? "item" : "items"} left`;
    clearCompletedBtn.disabled = completedCount === 0;

    if (visibleTasks.length === 0) {
        emptyState.classList.remove("hidden");
        emptyState.textContent =
            tasks.length === 0
                ? "No tasks yet. Add one above!"
                : `No ${currentFilter} tasks.`;
    } else {
        emptyState.classList.add("hidden");
    }
}

/**
 * Add a new task and re-render.
 * @param {string} text
 */
function addTask(text) {
    const trimmed = text.trim();
    if (!trimmed) {
        return;
    }

    tasks.unshift({
        id: createId(),
        text: trimmed,
        completed: false,
    });
    saveTasks();
    render();
}

/**
 * Toggle the completed state of a task by ID.
 * @param {string} id
 */
function toggleTask(id) {
    tasks = tasks.map((task) =>
        task.id === id ? { ...task, completed: !task.completed } : task
    );
    saveTasks();
    render();
}

/**
 * Remove a task by ID.
 * @param {string} id
 */
function deleteTask(id) {
    tasks = tasks.filter((task) => task.id !== id);
    saveTasks();
    render();
}

form.addEventListener("submit", (event) => {
    event.preventDefault();
    addTask(input.value);
    input.value = "";
    input.focus();
});

clearCompletedBtn.addEventListener("click", () => {
    tasks = tasks.filter((task) => !task.completed);
    saveTasks();
    render();
});

filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
        currentFilter = button.dataset.filter || "all";
        filterButtons.forEach((btn) =>
            btn.classList.toggle("active", btn === button)
        );
        render();
    });
});

render();
