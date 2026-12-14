import { BasePage } from './basePage.js';

export class CreateAdPage extends BasePage {
  constructor(page) {
    super(page);
    this.form = page.locator('[data-marker="create-ad-form"]');
    this.titleInput = this.form.locator('[data-marker="title-input"]');
    this.descriptionInput = this.form.locator('[data-marker="description-input"]');
    this.priceInput = this.form.locator('[data-marker="price-input"]');
    this.photoInput = this.form.locator('[data-marker="photo-input"]');
    this.photoPreviews = this.form.locator('[data-marker^="new-photo-preview-"]');
    this.quantityToggle = this.form.locator('[data-marker="quantity-toggle"]');
    this.quantityInput = this.form.locator('[data-marker="quantity-input"]');
    this.submitButton = this.form.locator('[data-marker="submit-button"]');
    this.titleError = this.form.locator('[data-marker="title-error"]');
    this.descriptionError = this.form.locator('[data-marker="description-error"]');
    this.priceError = this.form.locator('[data-marker="price-error"]');
    this.photoError = this.form.locator('[data-marker="photo-error"]');
    this.quantityError = this.form.locator('[data-marker="quantity-error"]');
  }

  async open() {
    await super.open('/advertisements/create');
  }

  async fill({ title, description, price, quantity }, photo) {
    await this.titleInput.fill(title);
    await this.descriptionInput.fill(description);
    await this.priceInput.fill(String(price));
    await this.photoInput.setInputFiles(photo);
    await this.quantityToggle.click();
    await this.quantityInput.fill(String(quantity));
  }

  async submit() {
    await this.submitButton.click();
  }
}
