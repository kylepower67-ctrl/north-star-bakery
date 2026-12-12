const items = [
  { name: "Country loaf", price: 8 },
  { name: "Butter croissant", price: 4 },
  { name: "Cinnamon bun", price: 5 }
];
const form = document.querySelector("form");
const get = id => document.getElementById(id);
const product = get("product");
const quantity = get("quantity");
const pickup = get("pickup");
const key = "northStar.estimate.v1";
const fields = ["name", "email", "pickup", "details", "quantity"];
form.noValidate = true;
items.forEach(item => product.add(new Option(item.name + " — $" + item.price, item.name)));

function updateTotal() {
  const item = items[product.selectedIndex];
  get("total").textContent = quantity.validity.valid
    ? "Estimated total: $" + (item.price * quantity.valueAsNumber).toFixed(2)
    : "Choose a whole number from 1 to 24.";
}

function saveEstimate() {
  updateTotal();
  get("memory").textContent = "";
  if (!quantity.validity.valid) return;
  try {
    const estimate = { item: product.value, count: quantity.valueAsNumber };
    localStorage.setItem(key, JSON.stringify(estimate));
    get("memory").textContent = "Item and quantity saved on this device.";
  } catch {
    get("memory").textContent = "Storage unavailable. You can still review your request.";
  }
}

function restoreEstimate() {
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    if (saved && items.some(item => item.name === saved.item) &&
        Number.isInteger(saved.count) && saved.count >= 1 && saved.count <= 24) {
      product.value = saved.item;
      quantity.value = saved.count;
      get("memory").textContent = "Restored your previous selection on this device.";
    }
  } catch {
    get("memory").textContent = "Previous selection unavailable.";
  }
  updateTotal();
}

function changeType() {
  const order = get("kind").value === "preorder";
  get("estimate").hidden = !order;
  pickup.parentElement.hidden = !order;
  pickup.required = order;
  showError("pickup", "");
  showError("quantity", "");
}

function showError(id, message) {
  get(id + "-error").textContent = message;
  get(id).setAttribute("aria-invalid", String(Boolean(message)));
}

function validate() {
  const order = get("kind").value === "preorder";
  const date = new Date(pickup.value + "T12:00:00");
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const errors = {};
  if (!get("name").value.trim()) errors.name = "Enter your name.";
  if (!get("email").validity.valid) errors.email = "Enter an email such as name@example.com.";
  if (!get("details").value.trim()) errors.details = "Add order notes or a question.";
  if (order && !quantity.validity.valid) errors.quantity = "Enter a whole number from 1 to 24.";
  if (order && (!pickup.value || date < today || date.getDay() < 2)) {
    errors.pickup = "Choose today or a future date, Tuesday through Saturday.";
  }
  fields.forEach(id => showError(id, errors[id] || ""));
  return Object.keys(errors);
}

fields.forEach(id => {
  const error = document.createElement("span");
  error.className = "error";
  error.id = id + "-error";
  get(id).after(error);
  get(id).setAttribute("aria-describedby", error.id);
});
form.addEventListener("input", event => {
  get("review").textContent = "";
  if (fields.includes(event.target.id)) showError(event.target.id, "");
});
get("kind").addEventListener("change", changeType);
product.addEventListener("change", saveEstimate);
quantity.addEventListener("input", saveEstimate);
form.addEventListener("submit", event => {
  event.preventDefault();
  const errors = validate();
  if (errors.length) {
    get(errors[0]).focus();
    return;
  }
  const summary = get("kind").value === "preorder"
    ? quantity.value + " × " + product.value + " for " + pickup.value + " · " + get("total").textContent
    : "General question";
  get("review").textContent = ["Ready to review at the counter", summary,
    get("name").value + " · " + get("email").value, get("details").value,
    get("allergy").value && "Allergy notes: " + get("allergy").value].filter(Boolean).join("\n");
  get("review").scrollIntoView({block: "nearest"});
});
restoreEstimate();
changeType();
