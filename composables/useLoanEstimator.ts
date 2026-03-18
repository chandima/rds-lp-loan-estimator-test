import { computed, reactive, ref } from "vue";

export type StudentLevel = "" | "ug" | "grad";
export type Residency = "" | "az" | "nonaz";
export type DependencyStatus = "" | "dependent" | "independent";

export interface SelectOption {
  value: string;
  label: string;
}

export interface SemesterOption {
  id: string;
  label: string;
}

export interface LoanPolicies {
  minimumCreditsToBorrow: number;
  maximumCreditsPerSemester: number;
  fullTimeCredits: Record<"ug" | "grad", number>;
  ugAnnualLimits: Record<"dependent" | "independent", Record<string, number>>;
  gradAnnualLimit: number;
}

export interface LoanEstimatorContentModel {
  form: {
    title: string;
    description: string;
    studentTypeLabel: string;
    studentTypePlaceholder: string;
    degreeLabel: string;
    degreePlaceholder: string;
    residencyLabel: string;
    residencyPlaceholder: string;
    dependencyLabel: string;
    dependencyHint: string;
    dependencyPlaceholder: string;
    completedCreditsLabel: string;
    completedCreditsHint: string;
    completedCreditsPlaceholder: string;
    semesterSectionTitle: string;
    semesterSectionDescription: string;
    creditsSliderLabel: string;
    creditsSliderHelper: string;
    submitText: string;
    resetText: string;
    lockedMessage: string;
    semestersRequiredMessage: string;
    creditsRequiredMessage: string;
  };
  results: {
    title: string;
    descriptionPrefix: string;
    disclaimer: string;
    pellTitle: string;
    pellBody: string;
    surplusTitle: string;
    surplusBody: string;
    tableHeaders: {
      semester: string;
      credits: string;
      tuition: string;
      loan: string;
      remaining: string;
    };
  };
  support: {
    title: string;
    body: string;
    ctaText: string;
    ctaHref: string;
  };
  studentTypes: SelectOption[];
  residencies: SelectOption[];
  dependencyOptions: SelectOption[];
  completedCreditBands: SelectOption[];
  semesters: SemesterOption[];
  degrees: Record<"ug" | "grad", SelectOption[]>;
  policies: LoanPolicies;
  tuition: Record<string, Record<string, Record<string, number>>>;
}

export interface LoanEstimatorFormState {
  level: StudentLevel;
  degreeKey: string;
  residency: Residency;
  dependencyStatus: DependencyStatus;
  completedCreditsBand: string;
  selectedSemesterIds: string[];
  creditsPerSemester: number;
}

export interface EstimatorRow {
  semester: string;
  credits: number;
  tuition: number;
  loan: number;
  remaining: number;
}

export interface EstimatorCalculation {
  annualTuition: number;
  annualLoan: number;
  remainingCosts: number;
  surplusLoanAmount: number;
  perTermTuition: number;
  perTermLoan: number;
  loanRatio: number;
  rows: EstimatorRow[];
  contextSentence: string;
}

export interface StatusMessage {
  type: "info" | "warn" | "success" | "danger";
  title: string;
  body: string;
}

interface ValidationErrors {
  level: string;
  degreeKey: string;
  residency: string;
  dependencyStatus: string;
  completedCreditsBand: string;
  selectedSemesterIds: string;
  creditsPerSemester: string;
}

const EMPTY_ERRORS: ValidationErrors = {
  level: "",
  degreeKey: "",
  residency: "",
  dependencyStatus: "",
  completedCreditsBand: "",
  selectedSemesterIds: "",
  creditsPerSemester: "",
};

export const formatCurrency = (amount: number): string =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(Math.round(amount));

export const createInitialEstimatorForm = (): LoanEstimatorFormState => ({
  level: "",
  degreeKey: "",
  residency: "",
  dependencyStatus: "",
  completedCreditsBand: "",
  selectedSemesterIds: [],
  creditsPerSemester: 0,
});

export const getAnnualLoanCap = (
  content: LoanEstimatorContentModel,
  form: LoanEstimatorFormState,
): number => {
  if (form.level === "grad") {
    return content.policies.gradAnnualLimit;
  }

  if (
    form.level !== "ug" ||
    !form.dependencyStatus ||
    !form.completedCreditsBand
  ) {
    return 0;
  }

  return (
    content.policies.ugAnnualLimits[form.dependencyStatus][
      form.completedCreditsBand
    ] ?? 0
  );
};

export const getFullTimeCredits = (
  content: LoanEstimatorContentModel,
  level: StudentLevel,
): number => {
  if (level === "grad") {
    return content.policies.fullTimeCredits.grad;
  }

  return content.policies.fullTimeCredits.ug;
};

export const getDegreeOptions = (
  content: LoanEstimatorContentModel,
  level: StudentLevel,
): SelectOption[] => {
  if (!level) {
    return [];
  }

  return content.degrees[level];
};

export const isStepOneComplete = (
  content: LoanEstimatorContentModel,
  form: LoanEstimatorFormState,
): boolean => {
  if (!form.level || !form.degreeKey || !form.residency) {
    return false;
  }

  if (form.level === "ug") {
    return Boolean(form.dependencyStatus && form.completedCreditsBand);
  }

  return true;
};

export const computeLoanPerTerm = ({
  annualCap,
  creditsPerSemester,
  fullTimeCredits,
  minimumCreditsToBorrow,
}: {
  annualCap: number;
  creditsPerSemester: number;
  fullTimeCredits: number;
  minimumCreditsToBorrow: number;
}): { perTermLoan: number; ratio: number } => {
  if (
    annualCap <= 0 ||
    creditsPerSemester < minimumCreditsToBorrow ||
    fullTimeCredits <= 0
  ) {
    return { perTermLoan: 0, ratio: 0 };
  }

  const ratio = Math.min(creditsPerSemester / fullTimeCredits, 1);
  const semesterBase = annualCap / 2;

  return {
    perTermLoan: Math.round(semesterBase * ratio),
    ratio,
  };
};

export const computeTuitionPerTerm = ({
  content,
  degreeKey,
  residency,
  creditsPerSemester,
}: {
  content: LoanEstimatorContentModel;
  degreeKey: string;
  residency: Residency;
  creditsPerSemester: number;
}): number => {
  return (
    content.tuition[degreeKey]?.[residency]?.[String(creditsPerSemester)] ?? 0
  );
};

export const calculateEstimator = (
  content: LoanEstimatorContentModel,
  form: LoanEstimatorFormState,
): EstimatorCalculation | null => {
  if (!isStepOneComplete(content, form)) {
    return null;
  }

  const selectedSemesters = content.semesters.filter((semester) =>
    form.selectedSemesterIds.includes(semester.id),
  );

  if (!selectedSemesters.length || form.creditsPerSemester <= 0) {
    return null;
  }

  const annualCap = getAnnualLoanCap(content, form);
  const fullTimeCredits = getFullTimeCredits(content, form.level);
  const perTermTuition = computeTuitionPerTerm({
    content,
    degreeKey: form.degreeKey,
    residency: form.residency,
    creditsPerSemester: form.creditsPerSemester,
  });

  const { perTermLoan, ratio } = computeLoanPerTerm({
    annualCap,
    creditsPerSemester: form.creditsPerSemester,
    fullTimeCredits,
    minimumCreditsToBorrow: content.policies.minimumCreditsToBorrow,
  });

  const terms = selectedSemesters.length;
  const annualLoan = Math.min(perTermLoan * terms, annualCap);
  const annualTuition = perTermTuition * terms;
  const remainingCosts = Math.max(annualTuition - annualLoan, 0);
  const surplusLoanAmount = Math.max(annualLoan - annualTuition, 0);

  const distributedLoanBase = terms ? Math.floor(annualLoan / terms) : 0;
  const distributedLoanRemainder = terms ? annualLoan % terms : 0;

  const rows = selectedSemesters.map((semester, index) => {
    const rowLoan =
      distributedLoanBase +
      (index === selectedSemesters.length - 1 ? distributedLoanRemainder : 0);

    return {
      semester: semester.label,
      credits: form.creditsPerSemester,
      tuition: perTermTuition,
      loan: rowLoan,
      remaining: Math.max(perTermTuition - rowLoan, 0),
    };
  });

  const semesterNames = selectedSemesters.map((semester) => semester.label);
  const lastSemester = semesterNames.at(-1) ?? "";
  const leadingSemesters = semesterNames.slice(0, -1);
  const contextSentence = leadingSemesters.length
    ? `${content.results.descriptionPrefix} ${leadingSemesters.join(", ")} and ${lastSemester}.`
    : `${content.results.descriptionPrefix} ${lastSemester}.`;

  return {
    annualTuition,
    annualLoan,
    remainingCosts,
    surplusLoanAmount,
    perTermTuition,
    perTermLoan,
    loanRatio: ratio,
    rows,
    contextSentence,
  };
};

export const getEstimatorStatus = (
  content: LoanEstimatorContentModel,
  form: LoanEstimatorFormState,
): StatusMessage => {
  if (!isStepOneComplete(content, form)) {
    return {
      type: "info",
      title: "Complete student details first",
      body: content.form.lockedMessage,
    };
  }

  if (!form.selectedSemesterIds.length) {
    return {
      type: "info",
      title: "Choose your semesters",
      body: content.form.semesterSectionDescription,
    };
  }

  if (!form.creditsPerSemester) {
    return {
      type: "info",
      title: "Set a credit load",
      body: content.form.creditsSliderHelper,
    };
  }

  const fullTimeCredits = getFullTimeCredits(content, form.level);

  if (form.creditsPerSemester < content.policies.minimumCreditsToBorrow) {
    return {
      type: "danger",
      title: "Below half-time enrollment",
      body: `Students taking fewer than ${content.policies.minimumCreditsToBorrow} credits per semester typically have limited or no federal Direct Loan eligibility.`,
    };
  }

  if (form.creditsPerSemester < fullTimeCredits) {
    return {
      type: "warn",
      title: "Part-time enrollment reduces loan eligibility",
      body: `Taking fewer than ${fullTimeCredits} credits per semester reduces estimated loan eligibility under the July 1, 2026 federal Direct Loan proration rules.`,
    };
  }

  return {
    type: "success",
    title: "Full-time enrollment selected",
    body: `At ${form.creditsPerSemester} credits per semester, the estimator uses the full-time baseline for ${form.level === "grad" ? "graduate" : "undergraduate"} students.`,
  };
};

const buildValidationErrors = (
  content: LoanEstimatorContentModel,
  form: LoanEstimatorFormState,
): ValidationErrors => {
  const errors: ValidationErrors = { ...EMPTY_ERRORS };

  if (!form.level) {
    errors.level = "Select a student type.";
  }

  if (!form.degreeKey) {
    errors.degreeKey = "Choose a degree program.";
  }

  if (!form.residency) {
    errors.residency = "Choose a residency.";
  }

  if (form.level === "ug" && !form.dependencyStatus) {
    errors.dependencyStatus = "Select a dependency status.";
  }

  if (form.level === "ug" && !form.completedCreditsBand) {
    errors.completedCreditsBand = "Select a completed credit range.";
  }

  if (!form.selectedSemesterIds.length) {
    errors.selectedSemesterIds = content.form.semestersRequiredMessage;
  }

  if (form.selectedSemesterIds.length && !form.creditsPerSemester) {
    errors.creditsPerSemester = content.form.creditsRequiredMessage;
  }

  return errors;
};

export const useLoanEstimator = (content: LoanEstimatorContentModel) => {
  const form = reactive<LoanEstimatorFormState>(createInitialEstimatorForm());
  const hasSubmitted = ref(false);

  const availableDegreeOptions = computed(() =>
    getDegreeOptions(content, form.level),
  );
  const stepOneComplete = computed(() => isStepOneComplete(content, form));
  const calculation = computed(() => calculateEstimator(content, form));
  const status = computed(() => getEstimatorStatus(content, form));
  const validationErrors = computed(() => buildValidationErrors(content, form));
  const canEstimate = computed(
    () => !Object.values(validationErrors.value).some(Boolean),
  );
  const showResults = computed(() => hasSubmitted.value && Boolean(calculation.value));

  const resultsRows = computed(() => {
    if (!calculation.value) {
      return [];
    }

    return calculation.value.rows.map((row) => ({
      [content.results.tableHeaders.semester]: row.semester,
      [content.results.tableHeaders.credits]: String(row.credits),
      [content.results.tableHeaders.tuition]: formatCurrency(row.tuition),
      [content.results.tableHeaders.loan]: formatCurrency(row.loan),
      [content.results.tableHeaders.remaining]: formatCurrency(row.remaining),
    }));
  });

  const summaryCards = computed(() => {
    if (!calculation.value) {
      return [];
    }

    return [
      {
        label: "Estimated tuition and fees",
        value: formatCurrency(calculation.value.annualTuition),
      },
      {
        label: "Estimated federal loan eligibility",
        value: formatCurrency(calculation.value.annualLoan),
      },
      {
        label: "Estimated remaining costs due",
        value: formatCurrency(calculation.value.remainingCosts),
      },
    ];
  });

  const readinessChecklist = computed(() => [
    {
      label: "Student details complete",
      complete: stepOneComplete.value,
    },
    {
      label: "Semesters selected",
      complete: form.selectedSemesterIds.length > 0,
    },
    {
      label: "Credit load set",
      complete: form.creditsPerSemester > 0,
    },
  ]);

  const globalValidationMessage = computed(() => {
    const firstError = Object.values(validationErrors.value).find(Boolean);
    return firstError ?? "";
  });

  const updateLevel = (value: StudentLevel) => {
    form.level = value;
    form.degreeKey = "";
    form.selectedSemesterIds = [];
    form.creditsPerSemester = 0;

    if (value !== "ug") {
      form.dependencyStatus = "";
      form.completedCreditsBand = "";
    }
  };

  const setSemesterSelection = (semesterId: string, selected: boolean) => {
    if (selected) {
      if (!form.selectedSemesterIds.includes(semesterId)) {
        form.selectedSemesterIds = [...form.selectedSemesterIds, semesterId];
      }
      return;
    }

    form.selectedSemesterIds = form.selectedSemesterIds.filter(
      (item) => item !== semesterId,
    );
  };

  const submitEstimate = () => {
    hasSubmitted.value = true;
    return canEstimate.value;
  };

  const resetEstimator = () => {
    Object.assign(form, createInitialEstimatorForm());
    hasSubmitted.value = false;
  };

  return {
    form,
    hasSubmitted,
    availableDegreeOptions,
    stepOneComplete,
    calculation,
    status,
    validationErrors,
    canEstimate,
    showResults,
    resultsRows,
    summaryCards,
    readinessChecklist,
    globalValidationMessage,
    updateLevel,
    setSemesterSelection,
    submitEstimate,
    resetEstimator,
  };
};
