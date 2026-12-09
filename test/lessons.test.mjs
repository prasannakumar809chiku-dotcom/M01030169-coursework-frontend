import test from 'node:test';
import assert from 'node:assert/strict';
import { sortLessons, getAvailableSpaces, isValidName, isValidPhone } from '../utils/lessons.js';

const sampleLessons = [
  { _id: '1', subject: 'Mathematics', location: 'Hendon', price: 25, spaces: 5 },
  { _id: '2', subject: 'Art Studio', location: 'Camden', price: 18, spaces: 2 },
  { _id: '3', subject: 'Coding Club', location: 'Barnet', price: 35, spaces: 4 },
];

test('sortLessons sorts by subject, location, price, and spaces in asc/desc order', () => {
  assert.deepEqual(
    sortLessons(sampleLessons, 'subject', 'asc').map((l) => l.subject),
    ['Art Studio', 'Coding Club', 'Mathematics']
  );
  assert.deepEqual(
    sortLessons(sampleLessons, 'location', 'desc').map((l) => l.location),
    ['Hendon', 'Camden', 'Barnet']
  );
  assert.deepEqual(
    sortLessons(sampleLessons, 'price', 'asc').map((l) => l.price),
    [18, 25, 35]
  );
  assert.deepEqual(
    sortLessons(sampleLessons, 'spaces', 'desc').map((l) => l.spaces),
    [5, 4, 2]
  );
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
