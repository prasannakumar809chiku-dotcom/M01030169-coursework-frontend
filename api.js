/**
 * Fetch API client for the AfterSchool Express back-end.
 * Uses native browser fetch() only (no Axios).
 */

export function getApiBaseUrl() {
  return window.APP_CONFIG?.apiBaseUrl || 'http://localhost:3000';
}

async function parseJsonResponse(res) {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed with status ${res.status}`);
  }
  return data;
}

export async function fetchLessons({ q = '', teacherId = '' } = {}) {
  const params = new URLSearchParams();
  if (q.trim()) params.set('q', q.trim());
  if (teacherId.trim()) params.set('teacherId', teacherId.trim());

  const query = params.toString();
  const url = `${getApiBaseUrl()}/lessons${query ? `?${query}` : ''}`;
  const res = await fetch(url);
  return parseJsonResponse(res);
}

export async function fetchLessonDetails(lessonId) {
  const res = await fetch(`${getApiBaseUrl()}/lessons/${encodeURIComponent(lessonId)}`);
  return parseJsonResponse(res);
}

export async function fetchTeachers() {
  const res = await fetch(`${getApiBaseUrl()}/teachers`);
  return parseJsonResponse(res);
}

export async function fetchTeacherLessons(teacherId) {
  const res = await fetch(`${getApiBaseUrl()}/teachers/${encodeURIComponent(teacherId)}/lessons`);
  return parseJsonResponse(res);
}

export async function fetchEnrolment(lessonId) {
  const res = await fetch(`${getApiBaseUrl()}/enrolment/${encodeURIComponent(lessonId)}`);
  return parseJsonResponse(res);
}

export async function createOrder(orderPayload) {
  const res = await fetch(`${getApiBaseUrl()}/orders`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(orderPayload),
  });
  return parseJsonResponse(res);
}

export async function updateLessonSpaces(lessonId, spaces) {
  const res = await fetch(`${getApiBaseUrl()}/lessons/${encodeURIComponent(lessonId)}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ spaces }),
  });
  return parseJsonResponse(res);
}
