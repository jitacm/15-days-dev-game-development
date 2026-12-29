"use strict";

const get = id => document.getElementById(id);
let balance = 1000;
let active = false;
let frame;

function createInventoryRow(item,raw) {
  const row = document.createElement("div");
  row.className = "line";
  row.innerHTML = `<span class="crate"></span><b>${item.name}</b>
    <output id="${item.id}"></output>
    <button id="trade-${item.id}">${raw ? "Buy" : "Sell"} · ${item.price}</button>`;
  row.querySelector("button").onclick = () => raw ? purchaseMaterial(item) : sellProduct(item);
  get(raw ? "materials" : "products").append(row);
}

function createStation(machine) {
  const {product,id} = machine;
  const recipe = Object.entries(product.recipe).map(([key,n]) => n+" "+key).join(" + ");
  const station = document.createElement("article");
  station.id = "machine"+id;
  station.innerHTML = `
    <svg viewBox="0 0 100 100" aria-hidden="true">
      <rect x="7" y="23" width="86" height="68" rx="6" fill="#aab9bf"/>
      <path d="M15 23V8H85V23M13 90H87V98H13" fill="#ffc731"/>
      <rect x="15" y="29" width="70" height="49" rx="7" fill="#46555d"/>
      <g class="gear" stroke="#ffe084" stroke-width="9">
        <circle cx="50" cy="53" r="17" stroke-dasharray="8 5" fill="#ffc731"/>
        <circle cx="50" cy="53" r="6" stroke="none" fill="#34464d"/>
      </g>
    </svg>
    <div><b>${machine.name}</b><p>${product.name} · ${product.seconds}s</p><p>${recipe}</p></div>
    <progress aria-label="${machine.name} production" max="1" value="0" id="progress${id}"></progress>
    <div class="line"><output id="state${id}"></output>
    <button id="run${id}">Start Production</button></div>`;
  station.querySelector("button").onclick = () => startProduction(machine);
  get("machines").append(station);
}

function batchQuantity() {
  return Number(get("batch").value);
}

function purchaseMaterial(item) {
  const quantity = batchQuantity();
  const {cost, allowed} = quotePurchase(item.price,quantity,balance);
  if (!active || !allowed) return;
  balance -= cost;
  item.quantity += quantity;
  updateInventory();
}

function checkMaterialAvailability(product) {
  return materials.every(item => item.quantity >= (product.recipe[item.id] || 0));
}

function startProduction(machine) {
  if (!active || machine.running || !checkMaterialAvailability(machine.product)) return;
  for (const item of materials) {
    item.quantity -= machine.product.recipe[item.id] || 0;
  }
  machine.running = true;
  machine.finish = performance.now() + machine.duration;
  updateInventory();
  if (frame === null) frame = requestAnimationFrame(updateProductionProgress);
}

function completeProduction(machine) {
  if (!machine.running) return;
  machine.running = false;
  machine.finish = 0;
  machine.product.quantity++;
}

function drawMachine(machine) {
  const remaining = Math.max(0,machine.finish-performance.now());
  get("progress"+machine.id).value = machine.running ? 1-remaining/machine.duration : 0;
  get("state"+machine.id).textContent = machine.running ? "Running · "+Math.ceil(remaining/1000)+"s" : "Idle";
  get("machine"+machine.id).classList.toggle("running",machine.running);
}

// Independent deadlines share a single repaint request.
function updateProductionProgress() {
  frame = null;
  if (!active) return;
  for (const machine of machines) {
    if (!machine.running) continue;
    if (performance.now() >= machine.finish) {
      completeProduction(machine);
      updateInventory();
    } else drawMachine(machine);
  }
  if (active && machines.some(m => m.running)) frame = requestAnimationFrame(updateProductionProgress);
}

function sellProduct(product) {
  if (!active || product.quantity < 1) return;
  product.quantity--;
  balance += product.price;
  updateInventory();
}

function updateBalance() {
  get("balance").textContent = balance.toLocaleString("en-US");
}

function checkWinCondition() {
  return balance >= 5000;
}

function checkGameOver() {
  return !materials.some(item => balance >= item.price)
    && !machines.some(m => m.running || checkMaterialAvailability(m.product))
    && !products.some(p => p.quantity > 0);
}

function updateInventory() {
  updateBalance();
  if (active && (checkWinCondition() || checkGameOver())) {
    active = false;
    cancelAnimationFrame(frame);
    frame = null;
    get("title").textContent = checkWinCondition() ? "Target reached!" : "Factory stopped";
    get("notice").textContent = checkWinCondition() ? "You earned a balance of "+balance+" coins." : "No purchases, production or sales remain.";
    get("reset").textContent = "Play Again";
    for (const machine of machines) {
      machine.running = false;
      machine.finish = 0;
    }
  }
  const quantity = batchQuantity();
  get("batch").disabled = !active;
  get("batch-hint").textContent = active ? batchHint(materials.map(item => item.price),quantity,balance) : "";
  for (const item of [...materials,...products]) {
    get(item.id).textContent = item.quantity;
    const raw = materials.includes(item);
    const button = get("trade-"+item.id);
    if (raw) button.textContent = purchaseLabel(item.price,quantity);
    button.disabled = !active || (raw ? !quotePurchase(item.price,quantity,balance).allowed : item.quantity === 0);
  }
  for (const machine of machines) {
    drawMachine(machine);
    get("run"+machine.id).disabled = !active || machine.running || !checkMaterialAvailability(machine.product);
  }
}

function resetFactory() {
  cancelAnimationFrame(frame);
  frame = null;
  active = true;
  balance = 1000;
  get("batch").value = "1";
  for (const item of [...materials,...products]) item.quantity = 0;
  for (const machine of machines) {
    machine.running = false;
    machine.finish = 0;
  }
  get("title").textContent = "Factory online";
  get("notice").textContent = "Buy ingredients, start a station, then sell at the dock. Keep enough metal for both recipes.";
  get("reset").textContent = "Restart Factory";
  updateInventory();
}

function initializeFactory() {
  get("batch").append(...batchSizes.map(size => new Option(size,size)));
  get("batch").onchange = updateInventory;
  materials.forEach(item => createInventoryRow(item,true));
  products.forEach(item => createInventoryRow(item,false));
  machines.forEach(createStation);
  get("reset").onclick = resetFactory;
  updateInventory();
}
initializeFactory();
