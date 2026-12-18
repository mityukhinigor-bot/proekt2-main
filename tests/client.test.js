import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import { createServer } from "vite";

let vite, apiRequest, asList;
const originalFetch = globalThis.fetch;
const store = new Map();

before(async () => {
  vite = await createServer({
    configFile: false,
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  });
  ({ apiRequest, asList } = await vite.ssrLoadModule("/client.js"));
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    value: { getItem: key => store.get(key), removeItem: key => store.delete(key) },
  });
  globalThis.window = new EventTarget();
});

after(async () => {
  globalThis.fetch = originalFetch;
  delete globalThis.window;
  delete globalThis.localStorage;
  await vite?.close();
});

test("Списки с обёртками и пустые данные", () => {
  const rooms = [{ id: 1 }];
  for (const response of [rooms, { data: rooms }, { data: { items: rooms } }, { data: { data: rooms } }])
    assert.deepEqual(asList(response), rooms);
  assert.equal(asList({ data: null }).length, 0);
  assert.throws(() => asList({ message: "error" }));
});

test("Расчёт запрашивается через GET с параметрами в адресе", async () => {
  let sent;
  globalThis.fetch = async (url, init) => {
    sent = { url: new URL(url, "http://localhost"), ...init };
    return Response.json({ data: 960 });
  };
  const query = { arr_date: "2030-01-01", dep_date: "2030-01-03", room_category_id: "5" };
  const result = await apiRequest("Сведения о стоимости проживания по датам", { query });
  assert.equal(result.data, 960);
  assert.equal(sent.method, "GET");
  assert.equal(sent.body, undefined);
  assert.match(sent.url.pathname, /\/calculation$/);
  assert.deepEqual(Object.fromEntries(sent.url.searchParams), query);
});

test("Форма передаёт всех гостей и сохраняет спецсимволы", async () => {
  let body;
  globalThis.fetch = async (_, options) => {
    body = options.body;
    return Response.json({ code: "ok" });
  };
  await apiRequest("Создание заявки на бронирование", {
    bodyType: "form",
    body: { phone: "+7000", guests: [{ name: "Анна" }, { name: "Иван" }] },
  });
  assert.equal(body.get("guests[1][name]"), "Иван");
  assert.equal(body.get("phone"), "+7000");
});

test("Код заявки экранируется, пустой ответ 204 допустим", async () => {
  let url;
  globalThis.fetch = async value => {
    url = value;
    return new Response(null, { status: 204, headers: { "content-type": "application/json" } });
  };
  assert.equal(await apiRequest("Просмотр заявки", { id: "A/B ?" }), null);
  assert.match(url, /\/booking\/A%2FB%20%3F$/);
  await assert.rejects(apiRequest("Просмотр заявки", { id: ".." }), /Некорректный/);
});

test("Ошибка старого токена не завершает новый сеанс", async () => {
  store.set("hotel_token", "new");
  store.set("hotel_role", "admin");
  globalThis.fetch = async () => new Response("Unauthenticated.", { status: 401 });
  await assert.rejects(apiRequest("Просмотр всех заявок", { token: "old" }), { status: 401 });
  assert.equal(store.get("hotel_token"), "new");
  await assert.rejects(apiRequest("Просмотр всех заявок"), { status: 401 });
  assert.equal(store.size, 0);
});

test("Ошибки сети, ответа сервера и валидации не считаются успехом", async () => {
  globalThis.fetch = async () => { throw new TypeError("fetch failed"); };
  await assert.rejects(apiRequest("Просмотр всех заявок"), /Нет соединения/);
  globalThis.fetch = async () => new Response("<html></html>");
  await assert.rejects(apiRequest("Просмотр всех заявок"), /HTML/);
  globalThis.fetch = async () => Response.json({ errors: { phone: ["Проверьте телефон"] } }, { status: 422 });
  await assert.rejects(apiRequest("Создание заявки на бронирование"), /Проверьте телефон/);
});
