import test from 'node:test';
import assert from 'node:assert/strict';
import {
  sortLessons,
  getAvailableSpaces,
  getLessonCategory,
  filterLessonsByView,
  isValidName,
  isValidPhone,
} from '../utils/lessons.js';

const sampleLessons = [
  { _id: '1', subject: 'Mathematics', location: 'Hendon', price: 25, spaces: 5 },
  { _id: '2', subject: 'Fine Art Studio', location: 'Camden', price: 18, spaces: 2 },
  { _id: '3', subject: 'Web Coding Club', location: 'Barnet', price: 35, spaces: 4 },
  { _id: '4', subject: 'Strategy Chess', location: 'Hendon', price: 18, spaces: 5 },
];

test('sortLessons sorts by subject, location, price, and spaces in asc/desc order', () => {
  assert.deepEqual(
    sortLessons(sampleLessons, 'subject', 'asc').map((l) => l.subject),
    ['Fine Art Studio', 'Mathematics', 'Strategy Chess', 'Web Coding Club']
  );
  assert.deepEqual(
    sortLessons(sampleLessons, 'location', 'desc').map((l) => l.location),
    ['Hendon', 'Hendon', 'Camden', 'Barnet']
  );
  assert.deepEqual(
    sortLessons(sampleLessons, 'price', 'asc').map((l) => l.price),
    [18, 18, 25, 35]
  );
  assert.deepEqual(
    sortLessons(sampleLessons, 'spaces', 'desc').map((l) => l.spaces),
    [5, 5, 4, 2]
  );
});

test('getLessonCategory and filterLessonsByView classify and filter lessons', () => {
  assert.equal(getLessonCategory('Mathematics'), 'STEM');
  assert.equal(getLessonCategory('Fine Art Studio'), 'Creative');
  assert.equal(getLessonCategory('Strategy Chess'), 'Sports & Strategy');
  assert.equal(getLessonCategory('French Conversation'), 'Languages & Humanities');

  const stem = filterLessonsByView(sampleLessons, { category: 'STEM' });
  assert.equal(stem.length, 2);

  const saved = filterLessonsByView(sampleLessons, { savedOnly: true, savedIds: ['2', '4'] });
  assert.deepEqual(saved.map((l) => l._id), ['2', '4']);
});

test('getAvailableSpaces subtracts reserved cart quantities', () => {
  const cart = [{ lessonId: '1', quantity: 2 }];
  assert.equal(getAvailableSpaces(sampleLessons[0], cart), 3);
  assert.equal(getAvailableSpaces(sampleLessons[1], cart), 2);
});

test('isValidName accepts letters only and isValidPhone accepts digits only', () => {
  assert.equal(isValidName('Prasanna Kumar'), true);
  assert.equal(isValidName('Prasanna123'), false);
  assert.equal(isValidName('   '), false);

  assert.equal(isValidPhone('07123456789'), true);
  assert.equal(isValidPhone('07123-456'), false);
  assert.equal(isValidPhone(''), false);
});
