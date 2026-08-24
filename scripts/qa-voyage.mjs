import { chromium } from "playwright";
import { mkdirSync } from "node:fs";

mkdirSync("/workspace/screenshots", { recursive: true });

const browser = await chromium.launch({ args: ["--no-sandbox"] });
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
const errors = [];
page.on("pageerror", (e) => errors.push(String(e)));
page.on("console", (m) => {
  if (m.type() === "error") errors.push(m.text());
});

await page.goto("http://127.0.0.1:8080/", { waitUntil: "networkidle" });
await page.waitForSelector("button:has-text('New voyage')", { timeout: 20000 });
await page.screenshot({ path: "/workspace/screenshots/title.png" });
await page.click("button:has-text('New voyage')");
await page.waitForTimeout(600);
await page.screenshot({ path: "/workspace/screenshots/grove.png" });
await page.keyboard.press("KeyE");
await page.waitForTimeout(500);
await page.screenshot({ path: "/workspace/screenshots/talk.png" });
for (let i = 0; i < 4; i++) {
  const btn = page.getByRole("button", { name: "Continue" });
  if (await btn.count()) {
    await btn.first().click();
    await page.waitForTimeout(250);
  } else break;
}
await page.waitForTimeout(200);

const before = await page.evaluate(() => {
  const t = window.__controlsTest;
  return t ? { x: t.getX(), y: t.getY(), speed: t.getSpeed(), yaw: t.getYaw() } : null;
});

await page.evaluate(() => window.__controlsTest?.setKeys?.(["KeyD"]));
await page.waitForTimeout(500);
const afterD = await page.evaluate(() => {
  const t = window.__controlsTest;
  return t ? { x: t.getX(), y: t.getY(), speed: t.getSpeed(), yaw: t.getYaw() } : null;
});
await page.evaluate(() => window.__controlsTest?.setKeys?.([]));
await page.waitForTimeout(100);
await page.evaluate(() => window.__controlsTest?.setKeys?.(["KeyA"]));
await page.waitForTimeout(500);
const afterA = await page.evaluate(() => {
  const t = window.__controlsTest;
  return t ? { x: t.getX(), y: t.getY(), speed: t.getSpeed(), yaw: t.getYaw() } : null;
});
await page.evaluate(() => window.__controlsTest?.setKeys?.([]));

await page.setViewportSize({ width: 390, height: 844 });
await page.waitForTimeout(300);
await page.screenshot({ path: "/workspace/screenshots/grove-mobile.png" });

console.log(
  JSON.stringify({ errors, before, afterD, afterA, dMovesRight: afterD && before ? afterD.x > before.x : null, aMovesLeft: afterA && afterD ? afterA.x < afterD.x : null }, null, 2),
);
await browser.close();
