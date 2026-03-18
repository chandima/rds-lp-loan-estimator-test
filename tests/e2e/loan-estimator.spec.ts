import { expect, test, type Page } from "@playwright/test";

const selectDropdownOption = async (
  page: Page,
  testId: string,
  optionLabel: string,
) => {
  await page.locator(`[data-testid="${testId}"] button`).click();
  await page.getByRole("menuitem", { name: optionLabel, exact: true }).click();
};

const setCredits = async (page: Page, credits: number) => {
  await page.locator('[data-testid="credits-slider"]').evaluate((element, value) => {
    const slider = element as HTMLInputElement;
    slider.value = String(value);
    slider.dispatchEvent(new Event("input", { bubbles: true }));
    slider.dispatchEvent(new Event("change", { bubbles: true }));
  }, credits);
};

test.describe("loan estimator landing page", () => {
  test("loads the page shell and locks enrollment controls until step one is complete", async ({
    page,
  }) => {
    await page.goto("/");
    await page.waitForLoadState("networkidle");

    await expect(
      page.getByRole("heading", { name: "Estimate your ASU Online costs" }),
    ).toBeVisible();
    await expect(page.getByAltText("Arizona State University")).toBeVisible();
    await expect(
      page.getByText(
        "Get a fast annual view of tuition, federal student loans and what you may still need to cover.",
      ),
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: "Overview", exact: true }),
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: "Estimator", exact: true }),
    ).toBeVisible();
    await expect(page.getByTestId("estimate-button")).toBeDisabled();
    await expect(page.locator("#semester-fall")).toBeDisabled();
    await expect(page.getByTestId("credits-slider")).toBeDisabled();
    await expect(
      page.getByRole("link", { name: "Speak with enrollment services" }),
    ).toBeVisible();
    await expect(page.locator(".hero-cta")).toHaveCSS(
      "background-color",
      "rgb(255, 198, 39)",
    );
    await expect(page.getByTestId("estimate-button")).toHaveCSS(
      "background-color",
      "rgb(140, 29, 64)",
    );
  });

  test("calculates the undergraduate estimate and shows the aid callout", async ({
    page,
  }) => {
    await page.goto("/");
    await page.waitForLoadState("networkidle");

    await selectDropdownOption(page, "student-level", "Undergraduate");
    await selectDropdownOption(page, "degree-key", "Communication BA");
    await selectDropdownOption(page, "residency", "Arizona resident");
    await selectDropdownOption(page, "dependency-status", "No");
    await selectDropdownOption(
      page,
      "completed-credits",
      "54+ credits (third or fourth year)",
    );

    await page.locator('label[for="semester-fall"]').click();
    await page.locator('label[for="semester-spring"]').click();
    await setCredits(page, 6);

    await expect(page.getByTestId("estimate-button")).toBeEnabled();
    await page.getByTestId("estimate-button").click();

    await expect(
      page.getByTestId("summary-estimated-tuition-and-fees"),
    ).toContainText("$7,582");
    await expect(
      page.getByTestId("summary-estimated-federal-loan-eligibility"),
    ).toContainText("$6,250");
    await expect(
      page.getByTestId("summary-estimated-remaining-costs-due"),
    ).toContainText("$1,332");

    await expect(page.getByRole("cell", { name: "Fall 2026" })).toBeVisible();
    await expect(page.getByRole("cell", { name: "Spring 2027" })).toBeVisible();
    await expect(page.getByText("About your total")).toBeVisible();
    await expect(
      page.getByText("This estimate does not include the Pell Grant"),
    ).toBeVisible();
  });

  test("calculates the graduate estimate, shows coverage messaging, and resets cleanly", async ({
    page,
  }) => {
    await page.goto("/");
    await page.waitForLoadState("networkidle");

    await selectDropdownOption(page, "student-level", "Graduate");
    await selectDropdownOption(page, "degree-key", "Engineering MS");
    await selectDropdownOption(page, "residency", "Out-of-state resident");

    await page.locator('label[for="semester-fall"]').click();
    await page.locator('label[for="semester-spring"]').click();
    await setCredits(page, 8);
    await page.getByTestId("estimate-button").click();

    await expect(
      page.getByTestId("summary-estimated-tuition-and-fees"),
    ).toContainText("$6,720");
    await expect(
      page.getByTestId("summary-estimated-federal-loan-eligibility"),
    ).toContainText("$18,222");
    await expect(
      page.getByTestId("summary-estimated-remaining-costs-due"),
    ).toContainText("$0");

    await expect(page.getByText("Coverage note")).toBeVisible();
    await expect(
      page.getByText("higher than the projected tuition and fees"),
    ).toBeVisible();
    await expect(page.getByText("About your total")).toHaveCount(0);

    await page.getByTestId("reset-button").click();

    await expect(page.getByTestId("estimate-button")).toBeDisabled();
    await expect(page.locator("#semester-fall")).toBeDisabled();
    await expect(page.getByText("Ready when you are")).toBeVisible();
  });
});
