const BASE_URL = "http://localhost:8080";

const getToken = () => localStorage.getItem("fitnova_token");

const headers = (auth = true) => ({
  "Content-Type": "application/json",
  ...(auth && getToken() ? { Authorization: `Bearer ${getToken()}` } : {}),
});

// ── Auth ──────────────────────────────────────────────────────────────────────
export const register = (data) =>
  fetch(`${BASE_URL}/api/user/register`, {
    method: "POST", headers: headers(false), body: JSON.stringify(data),
  }).then((r) => r.json());

export const login = (data) =>
  fetch(`${BASE_URL}/api/user/login`, {
    method: "POST", headers: headers(false), body: JSON.stringify(data),
  }).then((r) => r.json());

// ── Activities ────────────────────────────────────────────────────────────────
export const createActivity = (data) =>
  fetch(`${BASE_URL}/api/activities`, {
    method: "POST", headers: headers(), body: JSON.stringify(data),
  }).then((r) => r.json());

export const getActivities = () =>
  fetch(`${BASE_URL}/api/activities`, { headers: headers() }).then((r) => r.json());

export const getStats = () =>
  fetch(`${BASE_URL}/api/activities/stats`, { headers: headers() }).then((r) => r.json());

export const updateActivity = (id, data) =>
  fetch(`${BASE_URL}/api/activities/${id}`, {
    method: "PUT", headers: headers(), body: JSON.stringify(data),
  }).then((r) => r.json());

export const deleteActivity = (id) =>
  fetch(`${BASE_URL}/api/activities/${id}`, {
    method: "DELETE", headers: headers(),
  }).then((r) => r.text());

// ── Recommendations ───────────────────────────────────────────────────────────
export const getMyRecommendations = () =>
  fetch(`${BASE_URL}/api/recommendations/user`, { headers: headers() }).then((r) => r.json());

export const getActivityRecommendations = (activityId) =>
  fetch(`${BASE_URL}/api/recommendations/activity/${activityId}`, { headers: headers() })
    .then((r) => r.json());

// ── AI Ask ────────────────────────────────────────────────────────────────────
export const askAI = (question) =>
  fetch(`${BASE_URL}/api/ai/ask`, {
    method: "POST", headers: headers(false), body: JSON.stringify({ question }),
  }).then((r) => r.text());
