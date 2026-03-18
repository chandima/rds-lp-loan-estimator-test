<template>
  <div class="estimator-select">
    <label class="estimator-select__label" :for="selectId">
      {{ label }}
    </label>

    <DropdownApollo
      :id="selectId"
      v-model:selected-values="selectedValueProxy"
      :button-text="placeholder"
      button-variant="white"
      button-text-variant="dark-3"
      button-text-size="medium"
      button-text-weight="normal"
      menu-variant="white"
      active-variant="primary"
      hover-variant="light-2"
      :clearable="false"
      :disabled="disabled">
      <DropdownItemApollo
        v-for="option in options"
        :key="option.value"
        :value="option.value">
        {{ option.label }}
      </DropdownItemApollo>
    </DropdownApollo>

    <p v-if="hint" class="estimator-select__hint">
      {{ hint }}
    </p>
    <p v-if="error" class="estimator-select__error">
      {{ error }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed } from "vue";
import DropdownApollo from "@rds-vue-ui/dropdown-apollo/DropdownApollo.vue";
import DropdownItemApollo from "@rds-vue-ui/dropdown-apollo/DropdownItemApollo.vue";

interface SelectOption {
  value: string;
  label: string;
}

const props = defineProps<{
  selectId: string;
  label: string;
  modelValue: string;
  options: SelectOption[];
  placeholder: string;
  hint?: string;
  error?: string;
  disabled?: boolean;
}>();

const emit = defineEmits<{
  (e: "update:modelValue", value: string): void;
}>();

const selectedValueProxy = computed({
  get: () => (props.modelValue ? [props.modelValue] : []),
  set: (value: unknown[]) => {
    emit("update:modelValue", String(value.at(0) ?? ""));
  },
});
</script>

<style scoped lang="scss">
.estimator-select {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.estimator-select__label {
  font-size: 0.9375rem;
  font-weight: 700;
  color: var(--rds-dark-3);
}

.estimator-select__hint {
  margin: 0;
  font-size: 0.875rem;
  color: var(--rds-dark-2);
  line-height: 1.5;
}

.estimator-select__error {
  margin: 0;
  font-size: 0.8125rem;
  font-weight: 700;
  color: var(--rds-danger);
}

:deep(.dropdown-apollo-wrapper) {
  width: 100%;
}

:deep(.dropdown-apollo-wrapper > button) {
  width: 100%;
  min-height: 3.25rem;
  justify-content: space-between;
  border: 1px solid var(--rds-light-4);
  border-radius: 0.5rem !important;
  padding-right: 0.875rem;
  text-align: left;
}

:deep(.dropdown-button-text) {
  text-align: left;
  line-height: 1.3;
}

:deep(.dropdown-actions) {
  align-items: center;
  flex-shrink: 0;
}

:deep(.dropdown-caret) {
  width: 0.875rem;
  height: 0.875rem;
}

:deep(.dropdown-menu-apollo) {
  border-radius: 0.5rem;
  overflow: hidden;
}
</style>
