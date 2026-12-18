import collectionText from "./contracts/endpoints.yml?raw";
import YAML from "yaml";
import { clearSession, getToken } from "./account.js";

const collection = YAML.parse(collectionText);
const requests = new Map();

function indexRequests(items = []) {
  for (const item of items) {
    if (item.items) indexRequests(item.items);
    if (item.http) requests.set(item.info.name, item.http);
  }
}

indexRequests(collection.items);

export const apiBase =
  (import.meta.env.VITE_API_BASE_URL || "http://localhost:8000/api").replace(/\/$/, "");

function toFormBody(body) {
  const params = new URLSearchParams();
  const append = (key, value) => {
    if (value === undefined || value === null) return;
    if (Array.isArray(value)) {
      value.forEach((item, index) => append(`${key}[${index}]`, item));
    } else if (typeof value === "object" && !(value instanceof File)) {
      Object.entries(value).forEach(([childKey, childValue]) =>
        append(`${key}[${childKey}]`, childValue),
      );
    } else {
      params.append(key, value);
    }
  };
  Object.entries(body || {}).forEach(([key, value]) => append(key, value));
  return params;
}

function handleUnauthorized() {
  clearSession();
  window.dispatchEvent(new Event("hotel:unauthorized"));
}

function errorMessage(data, status) {
  if (typeof data === "string") {
    if (data.includes("/api/unauthorized"))
      return "Сессия истекла. Войдите снова.";
    return data && !data.trimStart().startsWith("<")
      ? data
      : `Ошибка запроса (${status})`;
  }
  if (data?.errors) {
    const first = Object.values(data.errors).flat()[0];
    if (first) {
      const fields = Object.keys(data.errors);
      return fields.length > 1
        ? `${first} (проверьте поля: ${fields.join(", ")})`
        : first;
    }
  }
  if (data?.error) {
    return typeof data.error === "string"
      ? data.error
      : data.error.message || `Ошибка запроса (${status})`;
  }
  return data?.message || `Ошибка запроса (${status})`;
}

export function unwrap(response) {
  return response && typeof response === "object" && "data" in response
    ? response.data : response;
}

export function asList(response) {
  const data = unwrap(response);
  const items = data?.items ?? data?.data ?? data;
  if (items == null) return [];
  if (!Array.isArray(items) || items.some(item => !item || typeof item !== "object"))
    throw new Error("Сервер вернул некорректный список.");
  return items;
}

export async function apiRequest(
  name,
  { id, query, body, token, bodyType } = {},
) {
  const request = requests.get(name);
  if (!request) throw new Error(`Неизвестный запрос «${name}»`);

  let url = apiBase + request.url;
  if (request.url.includes(":id")) {
    if (id == null || !String(id).trim() || /^\.{1,2}$/.test(String(id)))
      throw new Error("Некорректный код или идентификатор.");
    url = url.replace(":id", encodeURIComponent(id));
  }
  if (query) url += "?" + new URLSearchParams(query);
  const authToken = token ?? getToken();
  if (import.meta.env.MODE === "pages") {
    const { demo } = await import("./pages-demo.js");
    try {
      return await demo(request.method, request.url, { id, query, body, token: authToken });
    } catch (error) {
      if (error.status === 401 && authToken && authToken === getToken()) handleUnauthorized();
      throw error;
    }
  }
  const headers = { Accept: "application/json" };
  if (authToken) headers.Authorization = `Bearer ${authToken}`;
  let payload = body;
  if (bodyType === "form") payload = toFormBody(body);
  else if (body !== undefined && !(body instanceof FormData)) {
    headers["Content-Type"] = "application/json";
    payload = JSON.stringify(body);
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);
  let response, text;
  try {
    response = await fetch(url, {
      method: request.method, headers, body: payload, signal: controller.signal,
    });
    text = await response.text();
  } catch {
    throw new Error(controller.signal.aborted
      ? "Сервер не ответил вовремя. Повторите попытку."
      : "Нет соединения с сервером отеля. Проверьте подключение и адрес API.");
  } finally {
    clearTimeout(timeout);
  }

  let data = text.trim() || null;
  if (data && (/json/i.test(response.headers.get("content-type")) || data.startsWith("{") || data.startsWith("["))) {
    try {
      data = JSON.parse(data);
    } catch {
      if (response.ok && !/\/unauthorized(?:[/?]|$)/.test(response.url))
        throw new Error("Сервер вернул некорректный JSON.");
    }
  }
  const unauthorized = response.status === 401 || Number(data?.error?.code) === 401 ||
    (typeof data === "string" && (/^Unauthenticated\.?$/i.test(data) || data.includes("/api/unauthorized"))) ||
    /\/api\/unauthorized(?:[/?]|$)/.test(response.url);
  if (!response.ok || data?.error || (data?.errors && Object.keys(data.errors).length) || unauthorized) {
    if (unauthorized && authToken && authToken === getToken())
      handleUnauthorized();
    const status = unauthorized ? 401 : Number(data?.error?.code) || response.status;
    const message = unauthorized
      ? (request.url === "/login" ? "Неверный логин или пароль." : "Сессия истекла. Войдите снова.")
      : errorMessage(data, status);
    throw Object.assign(new Error(message), { status });
  }
  if (typeof data === "string" && data.startsWith("<"))
    throw new Error("Сервер вернул HTML. Проверьте адрес API.");
  return data;
}
