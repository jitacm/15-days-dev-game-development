"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const {batchSizes, quotePurchase, purchaseLabel, batchHint} = require("../purchasing.js");

test("a batch costs the unit price times the quantity", () => {
  assert.deepEqual(batchSizes.map(size => quotePurchase(15, size, 1000).cost), [15, 75, 150, 375]);
});

test("a batch that costs the full balance is allowed", () => {
  assert.deepEqual(quotePurchase(20, 25, 500), {cost:500, allowed:true});
});

test("a batch that costs one coin too many is refused", () => {
  assert.deepEqual(quotePurchase(20, 25, 499), {cost:500, allowed:false});
});

test("quantities outside the list are refused", () => {
  for (const quantity of [0, -5, 2, 1.5, NaN, Infinity, "5", undefined]) {
    assert.equal(quotePurchase(10, quantity, 1000).allowed, false, String(quantity));
  }
});

test("single units keep the original button text", () => {
  assert.equal(purchaseLabel(10, 1), "Buy · 10");
  assert.equal(purchaseLabel(10, 25), "Buy 25 · 250");
});

test("the hint appears only when a smaller batch would help", () => {
  const prices = [10, 20, 15];
  assert.match(batchHint(prices, 25, 249), /smaller batch/);
  assert.equal(batchHint(prices, 25, 250), "");
  assert.equal(batchHint(prices, 1, 9), "");
  assert.equal(batchHint(prices, 25, 9), "");
});
