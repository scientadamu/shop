export default async function run(page, ui) {
  const errors = [];
  page.on("pageerror", (e) => errors.push("pageerror: " + e.message));

  await page.setViewportSize({ width: 390, height: 844 });
  await page.reload();
  await page.waitForTimeout(600);

  await page.fill("#accessCode", "1234");
  await page.click("#loginBtn");
  await page.waitForTimeout(500);

  const catalogue = await page.evaluate(() => ({
    names: [...document.querySelectorAll(".product-info strong")].map(
      (e) => e.textContent,
    ),
    prices: [...document.querySelectorAll(".product-info span")].map(
      (e) => e.textContent,
    ),
    imgs: [...document.querySelectorAll(".product-img img")].map((i) => ({
      src: i.getAttribute("src"),
      w: i.naturalWidth,
    })),
  }));

  return { errors, catalogue };
}
