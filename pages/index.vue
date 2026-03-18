<script setup lang="ts">
import FooterStandard from "@rds-vue-ui/footer-standard/FooterStandard.vue";
import HeroStandardApollo from "@rds-vue-ui/hero-standard-apollo/HeroStandardApollo.vue";
import NavbarFixedAtlas from "@rds-vue-ui/navbar-fixed-atlas/NavbarFixedAtlas.vue";
import rawContent from "~/assets/content/loan-estimator.json";
import type { LoanEstimatorContentModel } from "~/composables/useLoanEstimator";

const pageContent = rawContent as {
  meta: {
    title: string;
    description: string;
  };
  header: {
    brandLogoSrc: string;
    brandLogoAlt: string;
    brandLink: string;
    heroId: string;
    displayCta: boolean;
    ctaButtonText: string;
    ctaButtonTarget: string;
    navItems: Record<string, string>;
  };
  hero: {
    eyebrow: string;
    title: string;
    body: string;
    notice: string;
    ctaText: string;
    ctaTarget: string;
    supportingPoints: string[];
    backgroundImage: string;
    backgroundAlt: string;
  };
  estimator: LoanEstimatorContentModel;
  footer: {
    secondaryItems: Array<{
      text: string;
      uri: string;
      target: string;
    }>;
  };
};

useHead({
  title: pageContent.meta.title,
  meta: [
    {
      name: "description",
      content: pageContent.meta.description,
    },
  ],
});

const formatFooterTarget = (target: string) =>
  target === "SELF" ? "_self" : "_blank";
</script>

<template>
  <div id="page-top" class="loan-estimator-page">
    <ClientOnly>
      <NavbarFixedAtlas
        :nav-items="pageContent.header.navItems"
        :brand-logo-src="pageContent.header.brandLogoSrc"
        :brand-logo-alt="pageContent.header.brandLogoAlt"
        :brand-link="pageContent.header.brandLink"
        :hero-id="pageContent.header.heroId"
        :display-cta="pageContent.header.displayCta"
        :cta-button-text="pageContent.header.ctaButtonText"
        :cta-button-target="pageContent.header.ctaButtonTarget"
        :display-progress="false" />
      <template #fallback>
        <div class="client-nav-fallback"></div>
      </template>
    </ClientOnly>

    <HeroStandardApollo
      id="hero-section"
      :full-width="true"
      :bg-image-source="pageContent.hero.backgroundImage"
      :bg-image-alt="pageContent.hero.backgroundAlt"
      :display-gradient="true"
      :gradient-opacity="0.58"
      :show-text="false"
      :title="pageContent.hero.title"
      title-level="h1"
      title-size="large"
      title-variant="white">
      <template v-if="pageContent.hero.eyebrow" #above-title>
        <p class="hero-eyebrow">
          {{ pageContent.hero.eyebrow }}
        </p>
      </template>

      <template #below-title>
        <p v-if="pageContent.hero.body" class="hero-body">
          {{ pageContent.hero.body }}
        </p>
        <div class="hero-actions">
          <a :href="pageContent.hero.ctaTarget" class="btn btn-secondary btn-lg hero-cta">
            {{ pageContent.hero.ctaText }}
          </a>
          <p v-if="pageContent.hero.notice" class="hero-notice">
            {{ pageContent.hero.notice }}
          </p>
        </div>
        <ul v-if="pageContent.hero.supportingPoints.length" class="hero-points">
          <li
            v-for="point in pageContent.hero.supportingPoints"
            :key="point">
            {{ point }}
          </li>
        </ul>
      </template>
    </HeroStandardApollo>

    <LoanEstimator :content="pageContent.estimator" />

    <FooterStandard>
      <template #primary-section>
        <section id="footer-support" class="footer-support-band text-white">
          <div class="container">
            <div class="row align-items-center gy-3">
              <div class="col-lg-8">
                <p class="footer-support-band__eyebrow">
                  Enrollment support
                </p>
                <h2 class="footer-support-band__title">
                  Questions about tuition, aid, or your timeline?
                </h2>
                <p class="footer-support-band__body">
                  Talk with the ASU Online enrollment team for program guidance, admissions support, and next-step planning.
                </p>
              </div>
              <div class="col-lg-4 text-lg-end">
                <a
                  class="btn btn-secondary"
                  href="https://asuonline.asu.edu/admission/get-started/"
                  target="_blank"
                  rel="noreferrer">
                  Speak with enrollment services
                </a>
              </div>
            </div>
          </div>
        </section>
      </template>

      <template #secondary-menu>
        <nav class="nav grid-flex-menu order-2 order-lg-1 mb-space-sm mb-lg-0">
          <a
            v-for="item in pageContent.footer.secondaryItems"
            :key="item.text"
            :href="item.uri"
            :target="formatFooterTarget(item.target)"
            class="nav-link text-dark-3 menu-item fw-bold py-space-xxs py-lg-0"
            rel="noopener noreferrer">
            {{ item.text }}
          </a>
        </nav>
      </template>
    </FooterStandard>
  </div>
</template>

<style scoped lang="scss">
.loan-estimator-page {
  background:
    radial-gradient(
      circle at top left,
      color-mix(in srgb, var(--rds-secondary) 20%, transparent),
      transparent 32%
    ),
    linear-gradient(
      180deg,
      var(--rds-white) 0%,
      color-mix(in srgb, var(--rds-light-2) 82%, var(--rds-white)) 100%
    );
}

.client-nav-fallback {
  height: 4.5rem;
}

.loan-estimator-page :deep(.hero-bg-image-container) {
  background-position: center center;
}

.loan-estimator-page :deep(.hero-image-container) {
  max-width: 36rem;
}

.loan-estimator-page :deep(.nfa-brand-logo) {
  height: 2.4rem;
  width: auto;
}

.hero-eyebrow {
  display: inline-flex;
  margin-bottom: 1rem;
  padding: 0.45rem 0.8rem;
  background: color-mix(in srgb, var(--rds-primary) 62%, transparent);
  border: 1px solid color-mix(in srgb, var(--rds-white) 18%, transparent);
  color: var(--rds-white);
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.hero-body {
  max-width: 31rem;
  margin: 1.1rem 0 0;
  color: color-mix(in srgb, var(--rds-white) 92%, transparent);
  font-size: 1.05rem;
  line-height: 1.65;
}

.hero-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 1rem;
  margin-top: 1.35rem;
}

.hero-cta {
  min-width: 12rem;
  box-shadow: 0 18px 40px color-mix(in srgb, var(--rds-dark-3) 22%, transparent);
}

.hero-notice {
  margin: 0;
  color: var(--rds-white);
  font-size: 0.95rem;
  font-weight: 700;
}

.hero-points {
  display: grid;
  gap: 0.75rem;
  max-width: 40rem;
  margin: 1.5rem 0 0;
  padding-left: 1.1rem;
  color: color-mix(in srgb, var(--rds-white) 88%, transparent);
}

.footer-support-band {
  background:
    linear-gradient(
      135deg,
      color-mix(in srgb, var(--rds-dark-3) 92%, var(--rds-primary)) 0%,
      var(--rds-dark-3) 100%
    );
  padding: 3rem 0;
}

.footer-support-band__eyebrow {
  margin-bottom: 0.6rem;
  color: color-mix(in srgb, var(--rds-secondary) 76%, var(--rds-white));
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.footer-support-band__title {
  margin-bottom: 0.75rem;
  font-size: clamp(1.8rem, 3vw, 2.4rem);
  color: var(--rds-white);
}

.footer-support-band__body {
  margin: 0;
  max-width: 42rem;
  color: color-mix(in srgb, var(--rds-white) 88%, transparent);
  line-height: 1.7;
}

.loan-estimator-page :deep(footer > section.bg-secondary) {
  background: var(--rds-secondary) !important;
}

.loan-estimator-page :deep(footer > section.bg-light-2) {
  background: var(--rds-light-2) !important;
}

.loan-estimator-page :deep(footer .menu-item) {
  color: var(--rds-dark-3) !important;
}

@media (max-width: 767px) {
  .hero-body {
    font-size: 0.975rem;
  }

  .hero-actions {
    align-items: flex-start;
  }
}
</style>
