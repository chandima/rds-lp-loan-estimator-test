import { describe, expect, it } from "vitest";
import rawContent from "../assets/content/loan-estimator.json";
import type {
  LoanEstimatorContentModel,
  LoanEstimatorFormState,
} from "../composables/useLoanEstimator";
import {
  calculateEstimator,
  createInitialEstimatorForm,
  getEstimatorStatus,
  isStepOneComplete,
} from "../composables/useLoanEstimator";

const content = rawContent.estimator as LoanEstimatorContentModel;

const buildForm = (
  overrides: Partial<LoanEstimatorFormState>,
): LoanEstimatorFormState => ({
  ...createInitialEstimatorForm(),
  ...overrides,
});

describe("useLoanEstimator", () => {
  it("calculates undergraduate annual tuition, loans, and remaining costs", () => {
    const result = calculateEstimator(
      content,
      buildForm({
        level: "ug",
        degreeKey: "comm_ba",
        residency: "az",
        dependencyStatus: "independent",
        completedCreditsBand: "3",
        selectedSemesterIds: ["fall", "spring"],
        creditsPerSemester: 6,
      }),
    );

    expect(result).not.toBeNull();
    expect(result?.annualTuition).toBe(7582);
    expect(result?.annualLoan).toBe(6250);
    expect(result?.remainingCosts).toBe(1332);
    expect(result?.surplusLoanAmount).toBe(0);
    expect(result?.rows).toHaveLength(2);
    expect(result?.rows[0]).toMatchObject({
      semester: "Fall 2026",
      credits: 6,
      tuition: 3791,
      loan: 3125,
      remaining: 666,
    });
  });

  it("calculates graduate proration and surplus coverage correctly", () => {
    const result = calculateEstimator(
      content,
      buildForm({
        level: "grad",
        degreeKey: "eng_ms",
        residency: "nonaz",
        selectedSemesterIds: ["fall", "spring"],
        creditsPerSemester: 8,
      }),
    );

    expect(result).not.toBeNull();
    expect(result?.annualTuition).toBe(6720);
    expect(result?.annualLoan).toBe(18222);
    expect(result?.remainingCosts).toBe(0);
    expect(result?.surplusLoanAmount).toBe(11502);
  });

  it("returns zero loan eligibility below half-time enrollment", () => {
    const result = calculateEstimator(
      content,
      buildForm({
        level: "ug",
        degreeKey: "business_ba",
        residency: "nonaz",
        dependencyStatus: "dependent",
        completedCreditsBand: "1",
        selectedSemesterIds: ["fall", "spring"],
        creditsPerSemester: 3,
      }),
    );

    expect(result).not.toBeNull();
    expect(result?.annualLoan).toBe(0);
    expect(result?.annualTuition).toBe(9600);
    expect(result?.remainingCosts).toBe(9600);
  });

  it("caps annual loan totals when three full-time terms exceed the annual limit", () => {
    const result = calculateEstimator(
      content,
      buildForm({
        level: "grad",
        degreeKey: "mba",
        residency: "az",
        selectedSemesterIds: ["fall", "spring", "summer"],
        creditsPerSemester: 12,
      }),
    );

    expect(result).not.toBeNull();
    expect(result?.annualLoan).toBe(content.policies.gradAnnualLimit);
    expect(result?.rows.map((row) => row.loan)).toEqual([6833, 6833, 6834]);
  });

  it("requires undergraduate dependency and completed-credit inputs before unlocking step two", () => {
    const incompleteUndergraduate = buildForm({
      level: "ug",
      degreeKey: "comm_ba",
      residency: "az",
    });

    const completeUndergraduate = buildForm({
      level: "ug",
      degreeKey: "comm_ba",
      residency: "az",
      dependencyStatus: "dependent",
      completedCreditsBand: "2",
    });

    expect(isStepOneComplete(content, incompleteUndergraduate)).toBe(false);
    expect(isStepOneComplete(content, completeUndergraduate)).toBe(true);
  });

  it("surfaces a danger status for students below minimum borrowing credits", () => {
    const status = getEstimatorStatus(
      content,
      buildForm({
        level: "grad",
        degreeKey: "eng_ms",
        residency: "az",
        selectedSemesterIds: ["fall"],
        creditsPerSemester: 3,
      }),
    );

    expect(status.type).toBe("danger");
    expect(status.title).toContain("Below half-time");
  });
});
