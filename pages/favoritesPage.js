import { BasePage } from './basePage.js';
import { AdCard } from '../components/adCard.js';

export class FavoritesPage extends BasePage {
  constructor(page) {
    super(page);
    this.heading = page.locator('[data-marker="favorites-title"]');
    this.emptyMessage = page.getByRole('heading', { name: 'В избранном пока пусто', exact: true });
    this.searchInput = page.locator('[data-marker="favorites-search"]');
    this.cards = page.locator('[data-marker="advertisement-card"]');
  }

  async open() {
    await super.open('/favorites');
  }

  async reload() {
    await this.page.reload({ waitUntil: 'domcontentloaded' });
  }

  async search(text) {
    await this.searchInput.fill(text);
  }

  async clearSearch() {
    await this.searchInput.clear();
  }

  async cardIds() {
    return AdCard.idsOf(this.cards);
  }

  cardById(id) {
    return new AdCard(this.page.locator(AdCard.selectorById(id)));
  }
}
