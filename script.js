const counterEl = document.getElementById("counter");
const decrementBtn = document.getElementById("decrement");
const incrementBtn = document.getElementById("increment");
let clicks = Number(localStorage.getItem("clicks") || 0);
counterEl.textContent = clicks;

function updateCounter() {
  counterEl.textContent = clicks;
  localStorage.setItem("clicks", String(clicks));
}

decrementBtn.addEventListener("click", () => {
  clicks -= 1;
  updateCounter();
});

incrementBtn.addEventListener("click", () => {
  clicks += 1;
  updateCounter();
});

const form = document.getElementById("todo-form");
const input = document.getElementById("todo-input");
const list = document.getElementById("todo-list");
let todos = JSON.parse(localStorage.getItem("todos") || "[]");

function saveTodos() {
  localStorage.setItem("todos", JSON.stringify(todos));
}

function renderTodos() {
  list.innerHTML = "";
  todos.forEach((todo, index) => {
    const li = document.createElement("li");
    if (todo.done) li.classList.add("done");

    const span = document.createElement("span");
    span.textContent = todo.text;
    span.addEventListener("click", () => {
      todos[index].done = !todos[index].done;
      saveTodos();
      renderTodos();
    });

    const remove = document.createElement("button");
    remove.className = "remove";
    remove.type = "button";
    remove.textContent = "\u00d7";
    remove.setAttribute("aria-label", "Usu\u0144 zadanie");
    remove.addEventListener("click", () => {
      todos.splice(index, 1);
      saveTodos();
      renderTodos();
    });

    li.append(span, remove);
    list.appendChild(li);
  });
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const text = input.value.trim();
  if (!text) return;
  todos.push({ text, done: false });
  saveTodos();
  renderTodos();
  input.value = "";
  input.focus();
});

renderTodos();
