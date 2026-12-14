import { BasePage } from './basePage.js';

export class MyAdsPage extends BasePage {
  constructor(page) {
    super(page);
    this.heading = page.locator('[data-marker="my-ads-title"]');
    this.cardTitles = page.locator('[data-marker="my-ad-card-title"]');
  }

  async cardTitleTexts() {
    return this.cardTitles.allInnerTexts();
  }
}
