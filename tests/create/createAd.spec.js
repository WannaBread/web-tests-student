import { test, expect } from '../../fixtures/ads.fixture.js';
import { generateAd, formatPrice, photoPath, MAX_PRICE, MAX_QUANTITY } from '../../helpers/testData.js';
import { CreateAdPage } from '../../pages/createAdPage.js';
import { MainPage } from '../../pages/mainPage.js';
import { MyAdsPage } from '../../pages/myAdsPage.js';
import { AdPage } from '../../pages/adPage.js';
import { LoginPage } from '../../pages/loginPage.js';

test('Опубликованное объявление видно в «Моих объявлениях», в поиске каталога и на своей странице', async ({ authedPage, createAdRequests }) => {
  const ad = generateAd();
  const createAdPage = new CreateAdPage(authedPage);
  const mainPage = new MainPage(authedPage);
  const myAdsPage = new MyAdsPage(authedPage);
  const adPage = new AdPage(authedPage);

  await test.step('Публикация через форму', async () => {
    await createAdPage.open();
    await createAdPage.fill(ad, photoPath);
    await createAdPage.submit();
    await expect(createAdPage.form, 'После публикации форма создания должна закрыться').toBeHidden();
    expect(createAdRequests, 'Должен уйти ровно один запрос на создание объявления').toHaveLength(1);
  });

  await test.step('Объявление есть в «Моих объявлениях»', async () => {
    await mainPage.openMyAds();
    await expect(myAdsPage.heading).toBeVisible();
    await expect
      .poll(() => myAdsPage.cardTitleTexts(), { message: `В «Моих объявлениях» нет объявления «${ad.title}»` })
      .toContain(ad.title);
  });

  await test.step('Объявление находится поиском в каталоге', async () => {
    await mainPage.open();
    await mainPage.search(ad.title);
    await expect
      .poll(() => mainPage.cardTitleTexts(), { message: `В выдаче поиска нет карточки «${ad.title}»` })
      .toContain(ad.title);
  });

  await test.step('Страница объявления совпадает с введёнными данными', async () => {
    await mainPage.cardByTitle(ad.title).open();
    await expect(adPage.title, 'Название на странице объявления').toHaveText(ad.title);
    await expect(adPage.description, 'Описание на странице объявления').toHaveText(ad.description);
    await expect(adPage.price, 'Цена на странице объявления').toHaveText(formatPrice(ad.price));
    await expect(adPage.quantity, 'Количество на странице объявления').toHaveText(`В наличии ${ad.quantity} шт.`);
    await expect(adPage.photo, 'Фотография на странице объявления').toBeVisible();
    await expect.poll(() => adPage.photoNaturalWidth(), { message: 'Фотография объявления не загрузилась' }).toBeGreaterThan(0);
  });
});

test('Пустая форма не отправляется и показывает ошибки обязательных полей', async ({ authedPage, createAdRequests }) => {
  const createAdPage = new CreateAdPage(authedPage);
  await createAdPage.open();

  await createAdPage.submit();

  await expect(createAdPage.titleError).toHaveText('Введите название объявления');
  await expect(createAdPage.descriptionError).toHaveText('Добавьте описание');
  await expect(createAdPage.photoError).toHaveText('Загрузите хотя бы одну фотографию');
  await expect(createAdPage.form, 'Форма создания должна остаться открытой').toBeVisible();
  await expect(authedPage).toHaveURL(/\/advertisements\/create$/);
  expect(createAdRequests, 'Запрос на создание объявления не должен отправляться').toHaveLength(0);
});

test('Цена 1 000 001 ₽ отклоняется, введённые значения сохраняются', async ({ authedPage, createAdRequests }) => {
  const ad = generateAd({ price: MAX_PRICE + 1, quantity: 2 });
  const createAdPage = new CreateAdPage(authedPage);
  await createAdPage.open();
  await createAdPage.fill(ad, photoPath);

  await createAdPage.submit();

  await expect(createAdPage.priceError).toHaveText('Цена не должна превышать 1 000 000 ₽');
  await expect(createAdPage.form, 'Форма создания должна остаться открытой').toBeVisible();
  await expect(authedPage).toHaveURL(/\/advertisements\/create$/);
  await expect(createAdPage.titleInput).toHaveValue(ad.title);
  await expect(createAdPage.descriptionInput).toHaveValue(ad.description);
  await expect(createAdPage.priceInput).toHaveValue(String(ad.price));
  await expect(createAdPage.quantityInput).toHaveValue(String(ad.quantity));
  await expect(createAdPage.photoPreviews, 'Загруженная фотография должна остаться в форме').toHaveCount(1);
  expect(createAdRequests, 'Запрос на создание объявления не должен отправляться').toHaveLength(0);
});

test('Количество 101 отклоняется, введённые значения сохраняются', async ({ authedPage, createAdRequests }) => {
  const ad = generateAd({ price: 1234, quantity: MAX_QUANTITY + 1 });
  const createAdPage = new CreateAdPage(authedPage);
  await createAdPage.open();
  await createAdPage.fill(ad, photoPath);

  await createAdPage.submit();

  await expect(createAdPage.quantityError).toHaveText('Количество не должно превышать 100');
  await expect(createAdPage.form, 'Форма создания должна остаться открытой').toBeVisible();
  await expect(authedPage).toHaveURL(/\/advertisements\/create$/);
  await expect(createAdPage.titleInput).toHaveValue(ad.title);
  await expect(createAdPage.descriptionInput).toHaveValue(ad.description);
  await expect(createAdPage.priceInput).toHaveValue(String(ad.price));
  await expect(createAdPage.quantityInput).toHaveValue(String(ad.quantity));
  await expect(createAdPage.photoPreviews, 'Загруженная фотография должна остаться в форме').toHaveCount(1);
  expect(createAdRequests, 'Запрос на создание объявления не должен отправляться').toHaveLength(0);
});

test('Гость при открытии формы создания попадает на страницу входа', async ({ page }) => {
  const createAdPage = new CreateAdPage(page);
  const loginPage = new LoginPage(page);

  await createAdPage.open();

  await expect(page).toHaveURL(/\/auth\/login$/);
  await expect(loginPage.heading).toBeVisible();
});
