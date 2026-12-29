"use strict";

const batchSizes = [1, 5, 10, 25];

// Price the whole batch first, so a purchase is either complete or does nothing.
function quotePurchase(price, quantity, coins) {
  if (!batchSizes.includes(quantity)) return {cost:0, allowed:false};
  const cost = price * quantity;
  return {cost, allowed:cost <= coins};
}

function purchaseLabel(price, quantity) {
  return quantity === 1 ? `Buy · ${price}` : `Buy ${quantity} · ${price * quantity}`;
}

// Help the player when only the batch size stops every purchase.
function batchHint(prices, quantity, coins) {
  const blocked = prices.every(price => !quotePurchase(price, quantity, coins).allowed);
  const affordable = prices.some(price => quotePurchase(price, 1, coins).allowed);
  return blocked && affordable ? `Not enough coins to buy ${quantity} units. Choose a smaller batch.` : "";
}

if (typeof module !== "undefined") module.exports = {batchSizes, quotePurchase, purchaseLabel, batchHint};
