import test from "node:test";
import assert from "node:assert/strict";
import { cartLineKey, calculateCartSummary } from "./cart-domain.js";

test("cart identity is stable regardless of selected-option order", () => {
  assert.equal(cartLineKey("burger", [{id:"cheese"},{id:"sauce"}]), cartLineKey("burger", [{id:"sauce"},{id:"cheese"}]));
});
test("different option configurations remain separate cart lines", () => {
  assert.notEqual(cartLineKey("burger", [{id:"cheese"}]), cartLineKey("burger", [{id:"no-cheese"}]));
});
test("calculates integer IQD subtotal and caps display discount", () => {
  assert.deepEqual(calculateCartSummary([
    {productId:"p1",unitPrice:5000,quantity:2,options:[{id:"extra",priceDelta:500}]},
    {productId:"p2",unitPrice:3000,quantity:1}
  ],2000), {subtotal:14000,discount:2000,total:12000,currency:"IQD"});
});
test("rejects fractional amounts, invalid quantity and negative configured unit price", () => {
  assert.throws(() => calculateCartSummary([{productId:"p",unitPrice:1.5,quantity:1}]));
  assert.throws(() => calculateCartSummary([{productId:"p",unitPrice:100,quantity:0}]));
  assert.throws(() => calculateCartSummary([{productId:"p",unitPrice:100,quantity:1,options:[{id:"x",priceDelta:-200}]}]));
});
