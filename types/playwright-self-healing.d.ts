import type { HealingConfig } from 'playwright-self-healing';

declare module '@playwright/test' {
  interface PlaywrightWorkerOptions {
    healingConfig: Partial<HealingConfig>;
  }
}
