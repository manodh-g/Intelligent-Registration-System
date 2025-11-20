// tests/registration.spec.js
const { test, expect } = require('@playwright/test');

test.describe("Registration Form Automation", () => {

  const URL = "http://127.0.0.1:5500/index.html"; // Live Server URL

  test("Load Page", async ({ page }) => {
    await page.goto(URL);
    await expect(page.locator("h1")).toContainText("Create Your Account");
  });

test("Negative Test - Missing Last Name", async ({ page }) => {
  await page.goto(URL);

  await page.selectOption("#title", "Mr");
  await page.fill("#firstName", "G");
  // skip lastName
  await page.fill("#email", "test@example.com");
  await page.fill("#phone", "+91 9876543210");
  await page.fill("#password", "StrongPass1!");
  await page.fill("#confirmPassword", "StrongPass1!");
  await page.check("#terms");

  // Force click since button stays disabled in negative scenario
  await page.locator("#submitBtn").click({ force: true });

  // Check for error message
  await expect(page.locator("text=Last name required")).toBeVisible();

  await page.screenshot({ path: "error-state.png" });
});



  test("Positive Test - Successful Registration", async ({ page }) => {
    await page.goto(URL);

    await page.selectOption("#title", "Mr");
    await page.fill("#firstName", "G");
    await page.fill("#lastName", "Manodh");
    await page.fill("#email", "g.manodh123@example.com");
    await page.fill("#phone", "+91 9876543210");

    await page.selectOption("#country", "India");
    await page.selectOption("#state", "Gujarat");
    await page.selectOption("#city", "Vadodara");

    await page.fill("#password", "StrongPass1!");
    await page.fill("#confirmPassword", "StrongPass1!");
    await page.check("#terms");

    // Wait until button enables
    await page.waitForSelector("#submitBtn.enabled");

    await page.click("#submitBtn");

    await expect(page.locator("#successModal h2")).toHaveText("Registration Successful");

    await page.screenshot({ path: "success-state.png" });
  });

});
