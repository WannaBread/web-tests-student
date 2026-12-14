import { test as authTest, expect } from './auth.fixture.js';
import { createAdvertisement, deleteOwnAdvertisement, isCreateAdvertisementRequest } from '../helpers/advertisementsApi.js';
import { generateAd, photoPath } from '../helpers/testData.js';

export const test = authTest.extend({
  createdAdIds: async ({ request, sellerAuth }, use) => {
    const ids = new Set();
    await use(ids);

    const errors = [];
    for (const id of ids) {
      try {
        await deleteOwnAdvertisement(request, sellerAuth, id);
      } catch (error) {
        errors.push(error.message);
      }
    }
    if (errors.length) {
      throw new Error(`Очистка объявлений завершилась с ошибками:\n${errors.join('\n')}`);
    }
  },

  createAd: async ({ request, sellerAuth, createdAdIds }, use) => {
    await use(async (overrides = {}) => {
      const ad = await createAdvertisement(request, sellerAuth.token, generateAd(overrides), photoPath);
      createdAdIds.add(ad.id);
      return ad;
    });
  },

  createAdRequests: async ({ authedPage, createdAdIds }, use) => {
    const requests = [];
    const pending = [];

    const onRequest = (req) => {
      if (isCreateAdvertisementRequest(req)) {
        requests.push(req);
      }
    };
    const onResponse = (res) => {
      if (isCreateAdvertisementRequest(res.request()) && res.status() === 201) {
        pending.push(res.json().then((ad) => createdAdIds.add(ad.id)));
      }
    };

    authedPage.on('request', onRequest);
    authedPage.on('response', onResponse);
    await use(requests);
    authedPage.off('request', onRequest);
    authedPage.off('response', onResponse);
    await Promise.all(pending);
  },
});

export { expect };
