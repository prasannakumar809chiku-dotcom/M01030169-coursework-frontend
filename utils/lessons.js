/**
 * Pure helper functions for sorting lessons, calculating remaining spaces,
 * categorizing subjects, filtering saved shortlists, and validating checkout fields.
 */

const VALID_SORT_FIELDS = new Set(['subject', 'location', 'price', 'spaces']);

export const LESSON_CATEGORIES = ['STEM', 'Creative', 'Languages & Humanities', 'Sports & Strategy'];

/**
 * Maps a lesson subject name to one of four clear activity categories.
 */
export function getLessonCategory(subject = '') {
  const lower = String(subject).toLowerCase();
  if (/(math|science|physics|coding|robot)/.test(lower)) return 'STEM';
  if (/(art|music|drama)/.test(lower)) return 'Creative';
  if (/(chess|football)/.test(lower)) return 'Sports & Strategy';
  return 'Languages & Humanities';
}

/**
 * Filters lessons by selected category tab and optional saved shortlist IDs.
 */
export function filterLessonsByView(lessons, { category = '', savedOnly = false, savedIds = [] } = {}) {
  return lessons.filter((lesson) => {
    if (category && getLessonCategory(lesson.subject) !== category) {
      return false;
    }
    if (savedOnly && !savedIds.includes(lesson._id)) {
      return false;
    }
    return true;
  });
}

/**
 * Sorts lessons by subject, location, price, or available spaces.
 */
export function sortLessons(lessons, sortBy = 'subject', sortOrder = 'asc') {
  const field = VALID_SORT_FIELDS.has(sortBy) ? sortBy : 'subject';
  const direction = sortOrder === 'desc' ? -1 : 1;

  return [...lessons].sort((a, b) => {
    if (field === 'price' || field === 'spaces') {
      return (Number(a[field]) - Number(b[field])) * direction;
    }
    return String(a[field] ?? '').localeCompare(String(b[field] ?? '')) * direction;
  });
}

/**
 * Returns remaining available spaces for a lesson after subtracting cart quantity.
 */
export function getAvailableSpaces(lesson, cart) {
  const inCart = cart.find((item) => item.lessonId === lesson._id);
  const reserved = inCart ? inCart.quantity : 0;
  return Math.max(0, Number(lesson.spaces) - reserved);
}

/**
 * Validates customer name (letters and spaces only).
 */
export function isValidName(name) {
  const trimmed = String(name ?? '').trim();
  return trimmed.length > 0 && /^[A-Za-z\s]+$/.test(trimmed);
}

/**
 * Validates customer phone number (digits only).
 */
export function isValidPhone(phone) {
  const trimmed = String(phone ?? '').trim();
  return trimmed.length > 0 && /^[0-9]+$/.test(trimmed);
}
