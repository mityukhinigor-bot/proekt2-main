import { dateOffset, validDate, nextDay, statusId } from "./booking.js";

const key = "proekt2.mayak.v1";
const documents = ["Паспорт гражданина РФ", "Загранпаспорт", "Свидетельство о рождении", "Военный билет", "Иной документ"];
const rooms = [
  [1, "SGL", "Одноместный стандарт", 16, 1, 1, 5, 3400, "Номер с рабочим столом и видом на набережную."],
  [2, "DBL", "Двухместный стандарт", 22, 1, 2, 8, 4900, "Светлый номер с двуспальной кроватью и балконом."],
  [3, "FAM", "Семейный номер", 34, 2, 3, 4, 7200, "Номер с отдельной спальней и диваном в гостиной."],
  [4, "LUX", "Люкс", 48, 2, 3, 2, 9800, "Две комнаты с панорамными окнами и террасой."],
].map(([id, code, name, square, number_of_rooms, guests, number_of_apartments, rate, description]) =>
  ({ id, code, name, square, number_of_rooms, guests, number_of_apartments, rate, description }));

function initialState() {
  return {
    users: [
      { id: 1, login: "admin", role: "admin", status: "working" },
      { id: 2, login: "manager1", role: "manager", name: "Иван", surname: "Иванов", status: "working" },
    ],
    prices: rooms.map(r => ({ id: r.id, code: r.code, room_category_id: r.id, start_date: "2020-01-01", value: r.rate })),
    bookings: [{
      id: 1, code: "MAYAK1", status: 2, room_category_id: 2,
      arr_date: dateOffset(5), dep_date: dateOffset(7), total: 9800,
      email: "guest@example.org", phone: "+70000000000", city: "Москва",
      guests: [{ name: "Анна", surname: "Петрова", gender: "ж", birthday: "1998-01-01", document_type_id: 1 }],
    }],
  };
}

function fail(message, status = 400) {
  throw Object.assign(new Error(message), { status });
}

const byId = (rows, id) => rows.find(row => row.id === Number(id)) || fail("Запись не найдена.", 404);
function present({ room_category_id, ...row }) {
  return { ...row, room_category: byId(rooms, room_category_id).name };
}

function calculate(state, { room_category_id, arr_date, dep_date }, exceptId) {
  const room = byId(rooms, room_category_id);
  if (!validDate(arr_date) || !validDate(dep_date) || dep_date <= arr_date ||
      (Date.parse(dep_date) - Date.parse(arr_date)) / 86400000 > 366)
    fail("Выберите период от 1 до 366 ночей.");
  const rates = state.prices.filter(p => p.room_category_id === room.id)
    .sort((a, b) => b.start_date.localeCompare(a.start_date));
  let total = 0;
  for (let day = arr_date; day < dep_date; day = nextDay(day)) {
    const taken = state.bookings.filter(b => b.id !== exceptId && b.status !== 3 &&
      b.room_category_id === room.id && b.arr_date <= day && day < b.dep_date).length;
    if (taken >= room.number_of_apartments) fail("На выбранные даты нет свободных номеров.");
    total += rates.find(p => p.start_date <= day)?.value ?? room.rate;
  }
  return total;
}

async function digest(password, salt) {
  const encoder = new TextEncoder();
  const material = await crypto.subtle.importKey("raw", encoder.encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({
    name: "PBKDF2", hash: "SHA-256", iterations: 100000, salt: encoder.encode(salt),
  }, material, 256);
  return btoa(String.fromCharCode(...new Uint8Array(bits)));
}

// This mode only simulates the classroom API within one tab.
export async function demo(method, path, { id, query, body, token }) {
  const state = JSON.parse(sessionStorage.getItem(key)) ?? initialState();
  const { users, prices, bookings } = state;
  function save(result = {}) {
    sessionStorage.setItem(key, JSON.stringify(state));
    return result;
  }
  if (!sessionStorage.getItem(key)) save();
  const route = method + " " + path;
  switch (route) {
    case "GET /category": return rooms;
    case "GET /category/:id": return byId(rooms, id);
    case "GET /calculation": return calculate(state, query);
    case "GET /booking/:id": {
      const row = bookings.find(b => b.code === String(id).toUpperCase());
      if (!row) fail("Заявка не найдена.", 404);
      return { ...present(row), guests: row.guests.map(g => ({ ...g, document_type: documents[g.document_type_id - 1] })) };
    }
    case "POST /booking": {
      const room = byId(rooms, body.room_category_id);
      if (!body.guests.length || body.guests.length > room.guests) fail("Проверьте количество гостей.");
      let code;
      do { code = crypto.randomUUID().slice(0, 8).toUpperCase(); } while (bookings.some(b => b.code === code));
      bookings.unshift({ ...body, id: bookings.length + 1, code, status: 1, total: calculate(state, body) });
      return save({ code });
    }
    case "POST /login": {
      const user = users.find(u => u.login === body.login && u.status === "working");
      const valid = user && (user.digest ? await digest(body.password, user.salt) === user.digest : body.password === "demo");
      if (!valid) fail("Неверный логин или пароль.", 401);
      state.session = { token: crypto.randomUUID(), id: user.id };
      return save({ token: state.session.token, role: user.role });
    }
  }

  const user = users.find(u => u.id === state.session?.id && u.status === "working");
  if (!token || !user || token !== state.session.token) fail("Войдите снова.", 401);
  if (route === "GET /logout") {
    delete state.session;
    return save();
  }
  if (route === "GET /booking") return bookings.map(present);
  if (route === "PATCH /booking/:id") {
    const row = byId(bookings, id);
    const status = statusId(body.booking_status_id);
    if (!status) fail("Неизвестный статус.");
    if (row.status === 3 && status !== 3) calculate(state, row, row.id);
    row.status = status;
    return save();
  }
  if (user.role !== "admin") fail("Только для администратора.", 403);
  switch (route) {
    case "GET /user":
      return users.filter(u => u.role === "manager").map(({ salt, digest, ...u }) => u);
    case "POST /user": {
      const { name, surname, patronymic, login, password } = Object.fromEntries(body);
      if (users.some(u => u.login === login)) fail("Этот логин уже занят.");
      const salt = crypto.randomUUID();
      users.push({ id: users.length + 1, name, surname, patronymic, login, role: "manager",
        status: "working", salt, digest: await digest(password, salt) });
      return save();
    }
    case "GET /user/:id/to-dismiss":
      byId(users.filter(u => u.role === "manager"), id).status = "fired";
      return save();
    case "GET /price": return prices.map(present);
    case "POST /price":
    case "PATCH /price/:id": {
      const value = Number(body.value);
      if (!Number.isSafeInteger(value) || value < 1) fail("Проверьте стоимость.");
      if (method === "PATCH") byId(prices, id).value = value;
      else {
        const room = byId(rooms, body.room_category_id);
        const start_date = body.start_date;
        if (!validDate(start_date)) fail("Проверьте дату.");
        if (prices.some(p => p.room_category_id === room.id && p.start_date === start_date))
          fail("На эту дату уже есть тариф.");
        prices.push({ id: prices.length + 1, room_category_id: room.id, code: room.code + "-" + start_date, value, start_date });
      }
      return save();
    }
    default: fail("Неизвестный запрос.", 404);
  }
}
