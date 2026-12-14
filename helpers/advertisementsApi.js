import fs from 'node:fs';
import path from 'node:path';

function authHeaders(token) {
  return { Authorization: `Bearer ${token}` };
}

export async function createAdvertisement(request, token, { title, description, price, quantity }, photo) {
  const res = await request.post('/api/v1/advertisement', {
    headers: authHeaders(token),
    multipart: {
      title,
      description,
      price: String(price),
      quantity: String(quantity),
      photos: {
        name: path.basename(photo),
        mimeType: 'image/png',
        buffer: fs.readFileSync(photo),
      },
    },
  });
  if (res.status() !== 201) {
    throw new Error(`Не удалось создать объявление «${title}»: ${res.status()} ${await res.text()}`);
  }
  return res.json();
}

export async function getAdvertisement(request, id) {
  const res = await request.get('/api/v1/advertisement', { params: { id } });
  if (res.status() === 404) {
    return null;
  }
  if (!res.ok()) {
    throw new Error(`Не удалось получить объявление ${id}: ${res.status()} ${await res.text()}`);
  }
  return res.json();
}

export async function deleteAdvertisement(request, token, id) {
  const res = await request.delete('/api/v1/advertisement', {
    headers: authHeaders(token),
    params: { id },
  });
  if (res.status() !== 204) {
    throw new Error(`Не удалось удалить объявление ${id}: ${res.status()} ${await res.text()}`);
  }
}

export async function deleteOwnAdvertisement(request, { token, user }, id) {
  const ad = await getAdvertisement(request, id);
  if (!ad) {
    return;
  }
  if (ad.user_id !== user.id) {
    throw new Error(`Объявление ${id} принадлежит пользователю ${ad.user_id}, а не ${user.id}: удаление пропущено`);
  }
  await deleteAdvertisement(request, token, id);
}

export function isCreateAdvertisementRequest(req) {
  return req.method() === 'POST' && new URL(req.url()).pathname === '/api/v1/advertisement';
}
