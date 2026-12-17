const test = require("node:test");
const assert = require("node:assert");

const reports = require("../reports.js");

reports.setProducts([
  { id: "kulikuli130", name: "130g Kuli-kuli", price: 500 },
  { id: "mudu", name: "1 Mudu", price: 3500 }
]);

function sale(overrides = {}) {
  return {
    id: "s1",
    userName: "Salesperson",
    createdAt: "2026-12-17T10:00:00",
    amount: 1000,
    items: { kulikuli130: 2 },
    ...overrides
  };
}

test("periodMatch: daily matches only the selected day", () => {
  assert.strictEqual(
    reports.periodMatch("2026-12-17T08:00:00", "daily", "2026-12-17"),
    true
  );
  assert.strictEqual(
    reports.periodMatch("2026-12-16T23:59:59", "daily", "2026-12-17"),
    false
  );
});

test("periodMatch: monthly matches the selected month", () => {
  assert.strictEqual(
    reports.periodMatch("2026-12-01T00:00:00", "monthly", "2026-12-31"),
    true
  );
  assert.strictEqual(
    reports.periodMatch("2026-11-30T23:59:59", "monthly", "2026-12-31"),
    false
  );
});

test("periodMatch: weekly starts Monday and spans seven days", () => {
  // 2026-12-17 is a Thursday; week is Mon 2026-12-14 .. Sun 2026-12-20.
  assert.strictEqual(
    reports.periodMatch("2026-12-14T00:00:00", "weekly", "2026-12-17"),
    true
  );
  assert.strictEqual(
    reports.periodMatch("2026-12-20T23:59:59", "weekly", "2026-12-17"),
    true
  );
  assert.strictEqual(
    reports.periodMatch("2026-12-13T23:59:59", "weekly", "2026-12-17"),
    false
  );
  assert.strictEqual(
    reports.periodMatch("2026-12-21T00:00:00", "weekly", "2026-12-17"),
    false
  );
});

test("filterSales: empty query keeps every sale in the period", () => {
  const result = reports.filterSales(
    [sale(), sale({ id: "s2", createdAt: "2026-12-16T10:00:00" })],
    "daily",
    "2026-12-17",
    ""
  );
  assert.deepStrictEqual(result.map(s => s.id), ["s1"]);
});

test("filterSales: matches product name, user name and amount", () => {
  const sales = [sale()];

  assert.strictEqual(
    reports.filterSales(sales, "daily", "2026-12-17", "kuli-kuli").length,
    1
  );
  assert.strictEqual(
    reports.filterSales(sales, "daily", "2026-12-17", "salesperson").length,
    1
  );
  assert.strictEqual(
    reports.filterSales(sales, "daily", "2026-12-17", "1000").length,
    1
  );
});

test("filterSales: no-match query returns an empty list", () => {
  const result = reports.filterSales(
    [sale()],
    "daily",
    "2026-12-17",
    "groundnut oil"
  );
  assert.deepStrictEqual(result, []);
});

test("filterSessions: only closed sessions in the period", () => {
  const sessions = [
    { id: "a", status: "closed", closedAt: "2026-12-17T12:00:00" },
    { id: "b", status: "open", closedAt: "2026-12-17T12:00:00" },
    { id: "c", status: "closed", closedAt: "2026-12-16T12:00:00" }
  ];

  const result = reports.filterSessions(sessions, "daily", "2026-12-17");
  assert.deepStrictEqual(result.map(s => s.id), ["a"]);
});

test("buildSaleDetail: escapes product name and quantity", () => {
  const detail = reports.buildSaleDetail({ kulikuli130: 2, "<b>": 1 });
  assert.strictEqual(detail, "130g Kuli-kuli × 2 · &lt;b&gt; × 1");
});

test("units and money handle empty/missing input", () => {
  assert.strictEqual(reports.units({ a: 2, b: 3 }), 5);
  assert.strictEqual(reports.units(), 0);
  assert.strictEqual(reports.money(0), "₦0");
});
