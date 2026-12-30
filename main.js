import { getBooks, createBook, updateBook, deleteBook } from './api.js';

const isReadSelect = document.querySelector('#isRead');
const searchInput = document.querySelector('#search');
const sortBySelect = document.querySelector('#sortBy');
const orderSelect = document.querySelector('#order');
const limitInput = document.querySelector('#limit');
const urlText = document.querySelector('.url');
const emptyText = document.querySelector('.empty');
const list = document.querySelector('.books');
const loadMoreBtn = document.querySelector('.load-more');
const form = document.querySelector('form');

let page = 1;

const getQueries = () => {
  const params = new URLSearchParams();
  params.append('limit', limitInput.value);
  params.append('page', page);
  if (searchInput.value) {
    params.append('search', searchInput.value);
  }
  if (sortBySelect.value) {
    params.append('sortBy', sortBySelect.value);
    params.append('order', orderSelect.value);
  }
  if (isReadSelect.value) {
    params.append('isRead', isReadSelect.value);
  }
  return params.toString();
};

const renderBook = (book) => {
  const li = document.createElement('li');
  const statusLabel = book.isRead ? 'Прочитана' : 'Не прочитана';
  li.innerHTML = `
    <span><b>${book.title}</b> — ${book.author} (${book.year}) [${statusLabel}]</span>
    <button class="toggle">${book.isRead ? 'Не прочитана' : 'Прочитана'}</button>
    <button class="delete">Удалить</button>
  `;

  li.querySelector('.toggle').addEventListener('click', async () => {
    const nextRead = !book.isRead;
    try {
      const updated = await updateBook(book.id, { ...book, isRead: nextRead });
      book.isRead = updated.isRead;
      li.replaceWith(renderBook(book));
    } catch (error) {
      console.warn('Произошла ошибка при изменении:', error.message);
    }
  });

  li.querySelector('.delete').addEventListener('click', async () => {
    try {
      await deleteBook(book.id);
      li.remove();
    } catch (error) {
      console.warn('Произошла ошибка при удалении:', error.message);
    }
  });

  return li;
};

const loadBooks = async (more = false) => {
  if (!more) {
    page = 1;
    list.innerHTML = '';
    emptyText.hidden = true;
  }
  const queries = getQueries();
  urlText.textContent = `${decodeURIComponent(queries)}`;
  try {
    const books = await getBooks(queries);
    if (!more && books.length === 0) {
      emptyText.hidden = false;
    }
    books.forEach((item) => {
      list.append(renderBook(item));
    });
    loadMoreBtn.hidden = books.length < Number(limitInput.value);
  } catch (error) {
    console.warn('Ошибка:', error.message);
  }
};

[isReadSelect, searchInput, sortBySelect, orderSelect, limitInput].forEach((item) => {
  item.addEventListener('change', () => {
    loadBooks();
  });
});

searchInput.addEventListener('input', () => {
  loadBooks();
});

loadMoreBtn.addEventListener('click', () => {
  page++;
  loadBooks(true);
});

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(form));
  console.log(data);

  const bookData = {
    title: data.title,
    author: data.author,
    year: Number(data.year),
    isRead: Boolean(data.isRead),
  };

  try {
    const created = await createBook(bookData);
    emptyText.hidden = true;
    list.prepend(renderBook(created));
    form.reset();
  } catch (error) {
    console.warn('Произошла ошибка при создании:', error.message);
  }
});

loadBooks();
    