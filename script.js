async function createCounter() {
  try {
    const response = await fetch("counter.wasm?v=1");
    const bytes = await response.arrayBuffer();
    const { instance } = await WebAssembly.instantiate(bytes, {});
    return {
      add: (delta) => instance.exports.counter_add(delta),
      get: () => instance.exports.counter_get(),
    };
  } catch (error) {
    console.warn("WASM counter unavailable, using JS fallback:", error);
    let value = 0;
    return {
      add: (delta) => (value += delta),
      get: () => value,
    };
  }
}

const counterEl = document.getElementById("counter");
const decrementBtn = document.getElementById("decrement");
const incrementBtn = document.getElementById("increment");

function initCounter(counter) {
  const saved = Number(localStorage.getItem("clicks") || 0);
  counter.add(saved);
  counterEl.textContent = counter.get();

  function update(delta) {
    const value = counter.add(delta);
    counterEl.textContent = value;
    localStorage.setItem("clicks", String(value));
  }

  decrementBtn.addEventListener("click", () => update(-1));
  incrementBtn.addEventListener("click", () => update(1));
}

createCounter().then(initCounter);

async function createCurves() {
  try {
    const response = await fetch("curves.wasm?v=1");
    const bytes = await response.arrayBuffer();
    const { instance } = await WebAssembly.instantiate(bytes, {});
    return instance.exports;
  } catch (error) {
    console.warn("Rust curve generator unavailable:", error);
    return null;
  }
}

function initCurves(wasm) {
  const section = document.querySelector(".curves");
  const pathEl = document.getElementById("curve-path");
  const inputA = document.getElementById("curve-a");
  const inputB = document.getElementById("curve-b");
  const inputPhase = document.getElementById("curve-phase");
  const inputPoints = document.getElementById("curve-points");
  const decoder = new TextDecoder();

  function redraw() {
    const len = wasm.curve_generate(
      Number(inputA.value) || 3,
      Number(inputB.value) || 2,
      Number(inputPhase.value) || 0,
      Number(inputPoints.value) || 512,
      200
    );
    const data = new Uint8Array(wasm.memory.buffer, wasm.curve_data(), len);
    pathEl.setAttribute("d", decoder.decode(data));
  }

  if (!section) return;
  [inputA, inputB, inputPhase, inputPoints].forEach((el) =>
    el.addEventListener("input", redraw)
  );
  redraw();
}

createCurves().then((wasm) => {
  if (wasm) initCurves(wasm);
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
