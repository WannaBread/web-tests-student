const AD_PATH_PREFIX = '/advertisements/';

export class AdCard {
  constructor(root) {
    this.root = root;
    this.link = root.locator(`a[href^="${AD_PATH_PREFIX}"]`);
    this.title = root.locator('[data-marker="ad-card-title"]');
    this.favoriteButton = root.locator('[data-marker="favorite-button"]');
  }

  static selectorById(id) {
    return `[data-marker="advertisement-card"]:has(a[href="${AD_PATH_PREFIX}${id}"])`;
  }

  static async idsOf(cards) {
    const hrefs = await cards.locator(`a[href^="${AD_PATH_PREFIX}"]`).evaluateAll((links) => links.map((link) => link.getAttribute('href')));
    return hrefs.map((href) => href.slice(AD_PATH_PREFIX.length));
  }

  async open() {
    await this.link.click();
  }

  async toggleFavorite() {
    await this.favoriteButton.click();
  }
}
