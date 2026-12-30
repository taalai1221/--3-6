const API = 'https://6ae31757933120ae20f84337.mockapi.io/books';

const request = async (url, method = 'GET', body) => {
  const response = await fetch(url, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!response.ok) {
    const error = new Error(`Ошибка ${response.status}`);
    error.status = response.status;
    throw error;
  }
  return response.json();
};

export const getBooks = async (query = '') => {
  try {
    const url = query ? `${API}?${query}` : API;
    return await request(url);
  } catch (error) {
    if (error.status === 404) return [];
    throw error;
  }
};

export const createBook = (book) => request(API, 'POST', book);
export const updateBook = (id, book) => request(`${API}/${id}`, 'PUT', book);
export const deleteBook = (id) => request(`${API}/${id}`, 'DELETE');
