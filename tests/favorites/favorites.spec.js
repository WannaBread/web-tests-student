import { test, expect } from '../../fixtures/ads.fixture.js';
import { uniqueSuffix } from '../../helpers/testData.js';
import { MainPage } from '../../pages/mainPage.js';
import { FavoritesPage } from '../../pages/favoritesPage.js';

test('Избранное гостя при первом открытии пустое', async ({ page }) => {
  const favoritesPage = new FavoritesPage(page);

  await favoritesPage.open();

  await expect(favoritesPage.heading).toHaveText('Избранное');
  await expect(favoritesPage.emptyMessage).toBeVisible();
  await expect(favoritesPage.cards, 'В пустом избранном не должно быть карточек').toHaveCount(0);
});

test('Сердечко в каталоге добавляет объявление в избранное', async ({ page, createAd }) => {
  const ad = await createAd();
  const mainPage = new MainPage(page);
  const favoritesPage = new FavoritesPage(page);

  await mainPage.open();
  await mainPage.addToFavorites(ad);
  await expect(mainPage.cardById(ad.id).favoriteButton, 'Сердечко в каталоге после нажатия').toHaveAttribute('aria-pressed', 'true');

  await favoritesPage.open();
  await expect.poll(() => favoritesPage.cardIds(), { message: 'ID карточек в избранном' }).toEqual([ad.id]);
  await expect(favoritesPage.cardById(ad.id).title, 'Название карточки в избранном').toHaveText(ad.title);
});

test('Объявление остаётся в избранном после обновления страницы', async ({ page, createAd }) => {
  const ad = await createAd();
  const mainPage = new MainPage(page);
  const favoritesPage = new FavoritesPage(page);
  await mainPage.open();
  await mainPage.addToFavorites(ad);
  await expect(mainPage.cardById(ad.id).favoriteButton).toHaveAttribute('aria-pressed', 'true');
  await favoritesPage.open();
  await expect.poll(() => favoritesPage.cardIds(), { message: 'ID карточек в избранном до обновления' }).toEqual([ad.id]);

  await favoritesPage.reload();

  await expect.poll(() => favoritesPage.cardIds(), { message: 'ID карточек в избранном после обновления' }).toEqual([ad.id]);
  const card = favoritesPage.cardById(ad.id);
  await expect(card.title, 'Название карточки после обновления').toHaveText(ad.title);
  await expect(card.favoriteButton, 'Сердечко после обновления').toHaveAttribute('aria-pressed', 'true');
});

test('Сердечко в избранном убирает объявление, в каталоге оно больше не выбрано', async ({ page, createAd }) => {
  const ad = await createAd();
  const mainPage = new MainPage(page);
  const favoritesPage = new FavoritesPage(page);
  await mainPage.open();
  await mainPage.addToFavorites(ad);
  await expect(mainPage.cardById(ad.id).favoriteButton).toHaveAttribute('aria-pressed', 'true');
  await favoritesPage.open();
  const card = favoritesPage.cardById(ad.id);
  await expect(card.root, `Карточка ${ad.id} должна быть в избранном перед удалением`).toBeVisible();

  await card.toggleFavorite();

  await expect(card.root, `Карточка ${ad.id} должна исчезнуть из избранного`).toHaveCount(0);
  await expect(favoritesPage.cards, 'После удаления избранное должно быть пустым').toHaveCount(0);
  await expect(favoritesPage.emptyMessage).toBeVisible();

  await mainPage.open();
  await mainPage.search(ad.title);
  await expect(mainPage.cardById(ad.id).favoriteButton, 'Сердечко в каталоге после удаления из избранного').toHaveAttribute('aria-pressed', 'false');
});

test('Поиск по избранному без совпадений показывает пустой список, очистка поиска возвращает карточки', async ({ page, createAd }) => {
  const ads = [await createAd(), await createAd()];
  const ids = ads.map((ad) => ad.id).sort();
  const missingWord = `несуществующее${uniqueSuffix()}`;
  const mainPage = new MainPage(page);
  const favoritesPage = new FavoritesPage(page);
  for (const ad of ads) {
    await mainPage.open();
    await mainPage.addToFavorites(ad);
    await expect(mainPage.cardById(ad.id).favoriteButton).toHaveAttribute('aria-pressed', 'true');
  }
  await favoritesPage.open();
  await expect.poll(async () => (await favoritesPage.cardIds()).sort(), { message: 'ID карточек в избранном до поиска' }).toEqual(ids);

  await favoritesPage.search(missingWord);

  await expect(favoritesPage.cards, `По запросу «${missingWord}» не должно быть карточек`).toHaveCount(0);
  await expect(favoritesPage.emptyMessage).toBeVisible();

  await favoritesPage.clearSearch();

  await expect.poll(async () => (await favoritesPage.cardIds()).sort(), { message: 'ID карточек в избранном после очистки поиска' }).toEqual(ids);
  for (const ad of ads) {
    const card = favoritesPage.cardById(ad.id);
    await expect(card.title, `Название карточки ${ad.id}`).toHaveText(ad.title);
    await expect(card.favoriteButton, `Сердечко карточки «${ad.title}»`).toHaveAttribute('aria-pressed', 'true');
  }
});
