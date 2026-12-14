import { BasePage } from './basePage.js';
import { AdCard } from '../components/adCard.js';

export class MainPage extends BasePage {
  constructor(page) {
    super(page);
    this.loginButton = page.locator('[data-marker="login-button-desktop"]');
    this.userMenuButton = page.locator('[data-marker="user-menu-button"]');
    this.profileLink = page.locator('[data-marker="profile-link"]');
    this.myAdsLink = page.locator('[data-marker="my-ads-dropdown-link"]');
    this.searchInput = page.locator('[data-marker="search-input"]');
    this.cards = page.locator('[data-marker="advertisement-card"]');
    this.cardTitles = this.cards.locator('[data-marker="ad-card-title"]');
  }

  async open() {
    await super.open('/');
  }

  async openLogin() {
    await this.loginButton.click();
  }

  async openProfile() {
    await this.userMenuButton.click();
    await this.profileLink.click();
  }

  async openMyAds() {
    await this.userMenuButton.click();
    await this.myAdsLink.click();
  }

  async search(text) {
    await this.searchInput.fill(text);
  }

  async addToFavorites({ id, title }) {
    await this.search(title);
    await this.cardById(id).toggleFavorite();
  }

  async cardTitleTexts() {
    return this.cardTitles.allInnerTexts();
  }

  cardByTitle(title) {
    return new AdCard(this.cards.filter({ has: this.page.getByText(title, { exact: true }) }));
  }

  cardById(id) {
    return new AdCard(this.page.locator(AdCard.selectorById(id)));
  }
}
