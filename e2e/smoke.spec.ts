import { expect, test } from "@playwright/test";
import { EXTRACTION, JOB, RESUME } from "./fixtures";

test("landing → analyze → report", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));

  let extractBody: unknown;
  await page.route("**/api/extract-job", async (route) => {
    extractBody = route.request().postDataJSON();
    await route.fulfill({ json: { success: true, data: EXTRACTION } });
  });

  // Landing
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("No mysterious percentages.");
  await expect(page.getByRole("region", { name: "Sample report" })).toBeVisible();
  await page.getByRole("link", { name: "Check my resume" }).first().click();

  // Analyze, step 1
  await expect(page).toHaveURL(/\/analyze$/);
  await page.getByRole("textbox", { name: "Your resume" }).fill(RESUME);
  await page.getByRole("textbox", { name: "The job", exact: true }).fill(JOB);
  await page.getByRole("button", { name: "Read the requirements" }).click();

  // Step 2: review what was read, confirm details
  await expect(page.getByText("Strong Python skills.")).toBeVisible();
  expect(extractBody).toEqual({ text: JOB }); // only the posting leaves for Gemini
  await page.getByRole("textbox", { name: "GPA" }).fill("8.6");
  await page.getByRole("textbox", { name: "Out of" }).fill("10");
  await page.getByRole("textbox", { name: "City you live in" }).fill("Bengaluru");
  await page.getByRole("group", { name: "Can you work on-site where this job is?" }).getByText("Yes", { exact: true }).click();
  await page.getByRole("button", { name: "Score my resume" }).click();

  // Report
  await expect(page).toHaveURL(/\/report$/);
  await expect(page.getByRole("region", { name: "Verdict" }).getByText("YOU CAN APPLY", { exact: true })).toBeVisible();
  await expect(page.getByText("You can apply. You meet every eligibility rule.")).toBeVisible();
  // Kubernetes is required but never mentioned: a fit gap, never a blocker.
  const k8s = page.locator("li", { has: page.getByRole("heading", { name: "Kubernetes", exact: true }) }).first();
  await expect(k8s).toContainText("Unknown");
  await expect(page.getByRole("note")).toContainText("disappears when you close the tab");

  // The report survives a reload in the same tab
  await page.reload();
  await expect(page.getByRole("region", { name: "Verdict" }).getByText("YOU CAN APPLY", { exact: true })).toBeVisible();
  expect(errors).toEqual([]);
});
