const STORAGE_KEY = "tasks_v2";

let tasks = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
let activeFilter = "all";

const input = document.getElementById("taskInput");
const addBtn = document.getElementById("addBtn");
const container = document.getElementById("tasksContainer");
const emptyState = document.getElementById("emptyState");
const taskCount = document.getElementById("taskCount");
const doneCount = document.getElementById("doneCount");
const clearBtn = document.getElementById("clearBtn");
const filterBtns = document.querySelectorAll(".filter-btn");

function save() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function render() {
  const filtered = tasks.filter((t) => {
    if (activeFilter === "active") return t.completed == false;
    if (activeFilter === "done") return t.completed == true;
    return true;
  });

  container.innerHTML = "";

  filtered.forEach((task) => {
    const div = document.createElement("div");
    div.className = "task" + (task.completed ? " done" : "");
    div.dataset.id = task.id;
    div.innerHTML = `
      <div class="task-check">
        <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" fill="none"
          viewBox="0 0 24 24" stroke="#0f0f11" stroke-width="3.5">
          <polyline points="20 6 9 17 4 12"/>
        </svg>
      </div>
      <span class="task-title">${task.title}</span>
      <button class="btn-delete" data-id="${task.id}" title="Delete">
        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" fill="none"
          viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
          <line x1="18" y1="6" x2="6" y2="18"/>
          <line x1="6" y1="6" x2="18" y2="18"/>
        </svg>
      </button>
    `;
    container.appendChild(div);
  });

  const total = tasks.length;
  const done = tasks.filter((t) => t.completed).length;

  emptyState.classList.toggle("visible", filtered.length === 0);
  taskCount.textContent = `${total} task${total !== 1 ? "s" : ""}`;
  doneCount.textContent = total ? `${done} of ${total} done` : "";
  clearBtn.classList.toggle("visible", total >= 2);
}

function addTask() {
  const title = input.value.trim();
  if (!title) {
    input.focus();
    return;
  }

  tasks.unshift({ id: Date.now(), title, completed: false });
  save();
  render();

  input.value = "";
  input.focus();
}

function toggleTask(id) {
  const task = tasks.find((t) => t.id == id);
  if (task) {
    task.completed = !task.completed;
    save();
    render();
  }
}

function deleteTask(id) {
  tasks = tasks.filter((t) => t.id != id);
  save();
  render();
}

function clearAll() {
  const swalWithBootstrapButtons = Swal.mixin({
    customClass: {
      confirmButton: "btn btn-success",
      cancelButton: "btn btn-danger",
    },
    buttonsStyling: false,
  });
  swalWithBootstrapButtons
    .fire({
      title: "Delete All Tasks ?",
      text: "You will not be able to restore your tasks again if they are deleted!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, delete it!",
      cancelButtonText: "No, cancel!",
      reverseButtons: true,
    })
    .then((result) => {
      if (result.isConfirmed) {
        swalWithBootstrapButtons.fire({
          title: "Deleted!",
          text: "Your tasks has been deleted.",
          icon: "success",
        });
        tasks = [];
        save();
        render();
      } else if (result.dismiss === Swal.DismissReason.cancel) {
        swalWithBootstrapButtons.fire({
          title: "Cancelled",
          text: "Your tasks is safe :)",
          icon: "error",
        });
      }
    });
}

addBtn.addEventListener("click", addTask);

input.addEventListener("keydown", (e) => {
  if (e.key === "Enter") addTask();
});

container.addEventListener("click", (e) => {
  const deleteBtn = e.target.closest(".btn-delete");
  if (deleteBtn) {
    deleteTask(deleteBtn.dataset.id);
    return;
  }

  const task = e.target.closest(".task");
  if (task) toggleTask(task.dataset.id);
});

clearBtn.addEventListener("click", clearAll);

filterBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    activeFilter = btn.dataset.filter;
    filterBtns.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    render();
  });
});

render();
