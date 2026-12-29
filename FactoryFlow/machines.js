"use strict";

const materials = [
  { id: "wood", name: "Wood", price: 10, quantity: 0 },
  { id: "metal", name: "Metal", price: 20, quantity: 0 },
  { id: "plastic", name: "Plastic", price: 15, quantity: 0 }
];

const products = [
  { id: "box", name: "Storage Box", recipe: { wood: 2, metal: 1 }, seconds: 5, price: 70, quantity: 0 },
  { id: "container", name: "Utility Container", recipe: { plastic: 2, metal: 1 }, seconds: 8, price: 90, quantity: 0 },
  { id: "crate", name: "Reinforced Crate", recipe: { wood: 1, metal: 1, plastic: 1 }, seconds: 10, price: 100, quantity: 0 }
];

const machines = products.map((product, id) => ({
  id,
  name: ["Timber press", "Polymer mold", "Composite rig"][id],
  product,
  duration: product.seconds * 1000,
  running: false,
  finish: 0
}));