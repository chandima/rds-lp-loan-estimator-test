<template>
  <section id="estimator-section" class="loan-estimator-section">
    <SectionApollo
      :title="content.overview.title"
      title-size="large"
      title-variant="dark-3"
      :image="content.overview.image"
      :mobile-img="true"
      :mobile-img-height="280"
      image-position="right"
      section-background-variant="light-1"
      text-background-variant="white"
      :show-text="true"
      :text="overviewText"
      :show-sub-heading="false">
    </SectionApollo>

    <div id="estimator-form" class="container estimator-workspace">
      <div class="row g-4">
        <div class="col-xl-5">
          <div class="estimator-panel estimator-panel--controls">
            <div class="estimator-panel__header">
              <p class="estimator-panel__eyebrow">Plan your year</p>
              <h2 class="estimator-panel__title">
                {{ content.form.title }}
              </h2>
              <p class="estimator-panel__description">
                {{ content.form.description }}
              </p>
            </div>

            <RdsAlert
              :type="status.type"
              :message="`<strong>${status.title}</strong> ${status.body}`"
              :close-btn="false"
              width="full"
              class="mb-4" />

            <RdsAlert
              v-if="hasSubmitted && globalValidationMessage"
              type="danger"
              :message="globalValidationMessage"
              :close-btn="false"
              width="full"
              class="mb-4" />

            <div class="row g-3">
              <div class="col-12">
                <EstimatorSelect
                  select-id="student-level"
                  data-testid="student-level"
                  :label="content.form.studentTypeLabel"
                  :model-value="form.level"
                  :options="content.studentTypes"
                  :placeholder="content.form.studentTypePlaceholder"
                  :error="hasSubmitted ? validationErrors.level : ''"
                  @update:model-value="updateLevel" />
              </div>

              <div class="col-12 col-md-6">
                <EstimatorSelect
                  select-id="degree-key"
                  data-testid="degree-key"
                  :label="content.form.degreeLabel"
                  :model-value="form.degreeKey"
                  :options="availableDegreeOptions"
                  :placeholder="content.form.degreePlaceholder"
                  :disabled="!form.level"
                  :error="hasSubmitted ? validationErrors.degreeKey : ''"
                  @update:model-value="form.degreeKey = $event" />
              </div>

              <div class="col-12 col-md-6">
                <EstimatorSelect
                  select-id="residency"
                  data-testid="residency"
                  :label="content.form.residencyLabel"
                  :model-value="form.residency"
                  :options="content.residencies"
                  :placeholder="content.form.residencyPlaceholder"
                  :disabled="!form.level"
                  :error="hasSubmitted ? validationErrors.residency : ''"
                  @update:model-value="form.residency = $event as Residency" />
              </div>

              <template v-if="form.level === 'ug'">
                <div class="col-12 col-md-6">
                  <EstimatorSelect
                    select-id="dependency-status"
                    data-testid="dependency-status"
                    :label="content.form.dependencyLabel"
                    :model-value="form.dependencyStatus"
                    :options="content.dependencyOptions"
                    :placeholder="content.form.dependencyPlaceholder"
                    :hint="content.form.dependencyHint"
                    :error="hasSubmitted ? validationErrors.dependencyStatus : ''"
                    :disabled="!form.level"
                    @update:model-value="form.dependencyStatus = $event as DependencyStatus" />
                </div>

                <div class="col-12 col-md-6">
                  <EstimatorSelect
                    select-id="completed-credits"
                    data-testid="completed-credits"
                    :label="content.form.completedCreditsLabel"
                    :model-value="form.completedCreditsBand"
                    :options="content.completedCreditBands"
                    :placeholder="content.form.completedCreditsPlaceholder"
                    :hint="content.form.completedCreditsHint"
                    :error="hasSubmitted ? validationErrors.completedCreditsBand : ''"
                    :disabled="!form.level"
                    @update:model-value="form.completedCreditsBand = $event" />
                </div>
              </template>
            </div>

            <div class="estimator-divider"></div>

            <div class="estimator-enrollment" :class="{ 'is-disabled': !stepOneComplete }">
              <div class="d-flex justify-content-between align-items-start gap-3 mb-3">
                <div>
                  <h3 class="estimator-subtitle">
                    {{ content.form.semesterSectionTitle }}
                  </h3>
                  <p class="estimator-muted">
                    {{ content.form.semesterSectionDescription }}
                  </p>
                </div>
                <span class="estimator-chip">
                  {{ selectedSemesterCountLabel }}
                </span>
              </div>

              <div class="estimator-semesters">
                <FormCheckbox
                  v-for="semester in content.semesters"
                  :key="semester.id"
                  :id="`semester-${semester.id}`"
                  :model-value="form.selectedSemesterIds.includes(semester.id)"
                  :label="semester.label"
                  size="lg"
                  checked-variant="primary"
                  focused-variant="primary"
                  label-variant="dark-3"
                  label-weight="bold"
                  :disabled="!stepOneComplete"
                  @update:model-value="setSemesterSelection(semester.id, $event)" />
              </div>

              <p
                v-if="hasSubmitted && validationErrors.selectedSemesterIds"
                class="estimator-inline-error">
                {{ validationErrors.selectedSemesterIds }}
              </p>

              <div class="estimator-slider-block">
                <div class="d-flex justify-content-between align-items-end gap-3 mb-2">
                  <div>
                    <label for="credits-slider" class="estimator-subtitle mb-1">
                      {{ content.form.creditsSliderLabel }}
                    </label>
                    <p class="estimator-muted mb-0">
                      {{ content.form.creditsSliderHelper }}
                    </p>
                  </div>
                  <div class="estimator-credit-readout">
                    <span class="estimator-credit-number">
                      {{ form.creditsPerSemester }}
                    </span>
                    <span class="estimator-credit-unit">credits</span>
                  </div>
                </div>

                <input
                  id="credits-slider"
                  v-model.number="form.creditsPerSemester"
                  class="form-range estimator-slider"
                  type="range"
                  data-testid="credits-slider"
                  :min="0"
                  :max="content.policies.maximumCreditsPerSemester"
                  :disabled="!stepOneComplete || !form.selectedSemesterIds.length" />

                <div class="estimator-slider-scale">
                  <span
                    v-for="mark in sliderMarks"
                    :key="mark">
                    {{ mark }}
                  </span>
                </div>

                <p
                  v-if="hasSubmitted && validationErrors.creditsPerSemester"
                  class="estimator-inline-error">
                  {{ validationErrors.creditsPerSemester }}
                </p>
              </div>

              <p v-if="!stepOneComplete" class="estimator-locked-message">
                {{ content.form.lockedMessage }}
              </p>
            </div>

            <div class="estimator-divider"></div>

            <div class="estimator-readiness">
              <h3 class="estimator-subtitle mb-3">Readiness checklist</h3>
              <ul class="estimator-checklist">
                <li
                  v-for="item in readinessChecklist"
                  :key="item.label"
                  :class="{ 'is-complete': item.complete }">
                  <span class="estimator-checklist__icon">
                    {{ item.complete ? "OK" : ".." }}
                  </span>
                  <span>{{ item.label }}</span>
                </li>
              </ul>
            </div>

            <div class="estimator-actions">
              <button
                type="button"
                class="btn btn-primary btn-lg"
                data-testid="estimate-button"
                :disabled="!canEstimate"
                @click="submitEstimate">
                {{ content.form.submitText }}
              </button>
              <button
                type="button"
                class="btn btn-link"
                data-testid="reset-button"
                @click="resetEstimator">
                {{ content.form.resetText }}
              </button>
            </div>
          </div>
        </div>

        <div class="col-xl-7">
          <div class="estimator-panel estimator-panel--results">
            <div class="estimator-panel__header">
              <p class="estimator-panel__eyebrow">Annual projection</p>
              <h2 class="estimator-panel__title">
                {{ content.results.title }}
              </h2>
              <p class="estimator-panel__description">
                {{ showResults && calculation ? calculation.contextSentence : placeholderResultsCopy }}
              </p>
            </div>

            <div v-if="showResults && calculation" class="estimator-results">
              <div class="row g-3 mb-4">
                <div
                  v-for="card in summaryCards"
                  :key="card.label"
                  class="col-md-4">
                  <div class="summary-card" :data-testid="summaryTestId(card.label)">
                    <p class="summary-card__label">
                      {{ card.label }}
                    </p>
                    <p class="summary-card__value">
                      {{ card.value }}
                    </p>
                  </div>
                </div>
              </div>

              <TableApollo
                data-testid="results-table"
                :headers="tableHeaders"
                :rows="resultsRows"
                background-color="white"
                text-align="left"
                :show-border="true" />

              <div class="estimator-callouts">
                <RdsAlert
                  v-if="calculation.remainingCosts > 0 && form.level === 'ug'"
                  type="warn"
                  :message="`<strong>${content.results.pellTitle}</strong> ${content.results.pellBody}`"
                  :close-btn="false"
                  width="full" />

                <RdsAlert
                  v-if="calculation.surplusLoanAmount > 0"
                  type="info"
                  :message="`<strong>${content.results.surplusTitle}</strong> ${content.results.surplusBody}`"
                  :close-btn="false"
                  width="full" />
              </div>

              <div class="estimator-disclaimer">
                <strong>Disclaimer:</strong> {{ content.results.disclaimer }}
              </div>

              <div class="estimator-support-card">
                <div>
                  <p class="estimator-support-card__title">
                    {{ content.support.title }}
                  </p>
                  <p class="estimator-support-card__body">
                    {{ content.support.body }}
                  </p>
                </div>
                <a
                  class="btn btn-outline-primary"
                  :href="content.support.ctaHref"
                  target="_blank"
                  rel="noreferrer">
                  {{ content.support.ctaText }}
                </a>
              </div>
            </div>

            <div v-else class="estimator-results-placeholder">
              <div class="summary-card summary-card--placeholder">
                <p class="summary-card__label">Estimate preview</p>
                <p class="summary-card__value">Ready when you are</p>
                <p class="estimator-muted mb-0">
                  Select a program, choose your semesters, and set a credit load to generate annual tuition and loan projections.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed } from "vue";
import FormCheckbox from "@rds-vue-ui/form-checkbox/FormCheckbox.vue";
import RdsAlert from "@rds-vue-ui/rds-alert/RdsAlert.vue";
import SectionApollo from "@rds-vue-ui/section-apollo/SectionApollo.vue";
import TableApollo from "@rds-vue-ui/table-apollo/TableApollo.vue";
import type {
  DependencyStatus,
  LoanEstimatorContentModel,
  Residency,
} from "~/composables/useLoanEstimator";
import { useLoanEstimator } from "~/composables/useLoanEstimator";

const props = defineProps<{
  content: LoanEstimatorContentModel;
}>();

const {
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
} = useLoanEstimator(props.content);

const selectedSemesterCountLabel = computed(() => {
  const count = form.selectedSemesterIds.length;

  if (!count) {
    return "No terms selected";
  }

  return count === 1 ? "1 term selected" : `${count} terms selected`;
});

const sliderMarks = computed(() => {
  const marks: number[] = [];

  for (let mark = 0; mark <= props.content.policies.maximumCreditsPerSemester; mark += 3) {
    marks.push(mark);
  }

  return marks;
});

const placeholderResultsCopy =
  "The annual summary appears here after you complete the form. Once generated, the result updates automatically as you adjust the plan.";
const overviewText = `${props.content.overview.intro} ${props.content.overview.body}`;

const summaryTestId = (label: string) =>
  `summary-${label.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}`;

const tableHeaders = computed(() => ({
  items: [
    props.content.results.tableHeaders.semester,
    props.content.results.tableHeaders.credits,
    props.content.results.tableHeaders.tuition,
    props.content.results.tableHeaders.loan,
    props.content.results.tableHeaders.remaining,
  ],
  style: {
    "background-color": "dark-3",
    color: "white",
    "font-weight": 700,
    "text-align": "left",
  },
  itemStyle: {
    [props.content.results.tableHeaders.credits]: { "text-align": "right" },
    [props.content.results.tableHeaders.tuition]: { "text-align": "right" },
    [props.content.results.tableHeaders.loan]: { "text-align": "right" },
    [props.content.results.tableHeaders.remaining]: { "text-align": "right" },
  },
}));
</script>

<style scoped lang="scss">
.loan-estimator-section {
  padding-bottom: 5rem;
}

.estimator-overview-copy,
.estimator-overview-body {
  color: var(--rds-dark-2);
  line-height: 1.7;
}

.estimator-overview-body {
  margin-bottom: 1.5rem;
}

.estimator-overview-cta {
  margin-top: 0.25rem;
}

.estimator-workspace {
  margin-top: -2.5rem;
  position: relative;
  z-index: 2;
}

.estimator-panel {
  background: var(--rds-white);
  border: 1px solid color-mix(in srgb, var(--rds-dark-3) 8%, transparent);
  border-radius: 1.5rem;
  padding: 1.75rem;
  box-shadow: 0 24px 80px color-mix(in srgb, var(--rds-dark-3) 8%, transparent);
  height: 100%;
}

.estimator-panel--controls {
  background:
    linear-gradient(
      180deg,
      color-mix(in srgb, var(--rds-secondary) 14%, transparent),
      transparent
    ),
    var(--rds-white);
  border-top: 6px solid var(--rds-secondary);
}

.estimator-panel--results {
  border-top: 6px solid var(--rds-primary);
}

.estimator-panel__eyebrow {
  margin-bottom: 0.5rem;
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--rds-primary);
}

.estimator-panel__title {
  margin-bottom: 0.75rem;
  font-size: clamp(1.625rem, 3vw, 2.2rem);
  line-height: 1.1;
  color: var(--rds-dark-3);
}

.estimator-panel__description {
  margin: 0;
  color: var(--rds-dark-2);
  line-height: 1.6;
}

.estimator-divider {
  height: 1px;
  margin: 1.5rem 0;
  background: color-mix(in srgb, var(--rds-dark-3) 8%, transparent);
}

.estimator-subtitle {
  font-size: 1rem;
  font-weight: 700;
  color: var(--rds-dark-3);
}

.estimator-muted {
  color: var(--rds-dark-2);
  line-height: 1.6;
}

.estimator-enrollment.is-disabled {
  opacity: 0.55;
}

.estimator-chip {
  display: inline-flex;
  align-items: center;
  min-height: 2rem;
  padding: 0.3rem 0.8rem;
  border-radius: 999px;
  background: color-mix(in srgb, var(--rds-secondary) 30%, var(--rds-white));
  color: var(--rds-dark-3);
  font-size: 0.8125rem;
  font-weight: 700;
  white-space: nowrap;
}

.estimator-semesters {
  display: grid;
  gap: 0.875rem;
  margin-bottom: 1rem;
}

.estimator-slider-block {
  padding: 1.25rem;
  border-radius: 1rem;
  background: var(--rds-light-1);
  border: 1px solid color-mix(in srgb, var(--rds-secondary) 38%, var(--rds-white));
}

.estimator-credit-readout {
  display: flex;
  align-items: baseline;
  gap: 0.35rem;
  white-space: nowrap;
}

.estimator-credit-number {
  font-size: 2rem;
  font-weight: 700;
  line-height: 1;
  color: var(--rds-dark-3);
}

.estimator-credit-unit {
  font-size: 0.95rem;
  color: var(--rds-dark-2);
}

.estimator-slider {
  margin: 1rem 0 0.5rem;
}

.estimator-slider-scale {
  display: flex;
  justify-content: space-between;
  font-size: 0.75rem;
  color: var(--rds-dark-2);
}

.estimator-inline-error,
.estimator-locked-message {
  margin: 0.75rem 0 0;
  font-size: 0.875rem;
}

.estimator-inline-error {
  color: var(--rds-danger);
  font-weight: 700;
}

.estimator-locked-message {
  color: var(--rds-dark-2);
}

.estimator-checklist {
  display: grid;
  gap: 0.75rem;
  padding: 0;
  margin: 0;
  list-style: none;
}

.estimator-checklist li {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  color: var(--rds-dark-2);
}

.estimator-checklist li.is-complete {
  color: var(--rds-dark-3);
  font-weight: 700;
}

.estimator-checklist__icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 1.75rem;
  height: 1.75rem;
  border-radius: 999px;
  background: color-mix(in srgb, var(--rds-secondary) 26%, var(--rds-white));
  color: var(--rds-dark-3);
  font-size: 0.75rem;
  font-weight: 700;
}

.is-complete .estimator-checklist__icon {
  background: color-mix(in srgb, var(--rds-primary) 18%, var(--rds-white));
  color: var(--rds-primary);
}

.estimator-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
  margin-top: 1.5rem;
}

.summary-card {
  height: 100%;
  padding: 1.25rem;
  border-radius: 1rem;
  background:
    linear-gradient(
      180deg,
      color-mix(in srgb, var(--rds-secondary) 18%, transparent),
      transparent
    ),
    var(--rds-light-1);
  border: 1px solid color-mix(in srgb, var(--rds-primary) 10%, transparent);
}

.summary-card--placeholder {
  min-height: 14rem;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.summary-card__label {
  margin-bottom: 0.75rem;
  font-size: 0.8125rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--rds-dark-2);
}

.summary-card__value {
  margin-bottom: 0;
  font-size: clamp(1.6rem, 3vw, 2.3rem);
  font-weight: 700;
  color: var(--rds-dark-3);
  line-height: 1.05;
}

.estimator-callouts {
  display: grid;
  gap: 1rem;
  margin-top: 1.5rem;
}

.estimator-disclaimer {
  margin-top: 1.5rem;
  padding: 1rem 1.1rem;
  border-left: 4px solid var(--rds-secondary);
  background: var(--rds-light-1);
  color: var(--rds-dark-2);
  line-height: 1.7;
}

.estimator-support-card {
  margin-top: 1.5rem;
  padding: 1.25rem;
  border-radius: 1rem;
  border: 1px solid color-mix(in srgb, var(--rds-primary) 16%, transparent);
  background:
    linear-gradient(
      135deg,
      color-mix(in srgb, var(--rds-primary) 8%, var(--rds-white)),
      var(--rds-white)
    );
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
}

.estimator-support-card__title {
  margin-bottom: 0.35rem;
  font-size: 1rem;
  font-weight: 700;
  color: var(--rds-dark-3);
}

.estimator-support-card__body {
  margin: 0;
  color: var(--rds-dark-2);
}

@media (max-width: 991px) {
  .estimator-workspace {
    margin-top: 0;
    padding-top: 1.5rem;
  }
}

@media (max-width: 767px) {
  .estimator-panel {
    padding: 1.25rem;
    border-radius: 1.1rem;
  }

  .estimator-support-card {
    flex-direction: column;
    align-items: flex-start;
  }
}
</style>
