import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const photoPath = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'assets', 'test-photo.png');

export const MAX_PRICE = 1_000_000;
export const MAX_QUANTITY = 100;

export function uniqueSuffix() {
  return `${Date.now()}${Math.floor(Math.random() * 1000)}`;
}

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function generateUser() {
  const id = uniqueSuffix();
  return {
    firstName: 'Student',
    email: `student.${id}@example.com`,
    password: `Pass${id}!`,
  };
}

export function generateAd(overrides = {}) {
  const id = uniqueSuffix();
  return {
    title: `Автотест ${id}`,
    description: `Описание объявления ${id}`,
    price: randomInt(100, 999_999),
    quantity: randomInt(2, MAX_QUANTITY),
    ...overrides,
  };
}

export function formatPrice(price) {
  return `${new Intl.NumberFormat('ru-RU').format(price)} ₽`;
}
