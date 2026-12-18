export function dateOffset(days) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
}

export function validDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export function nextDay(value) {
  if (!validDate(value) || value === "9999-12-31") return "";
  const date = new Date(value);
  date.setUTCDate(date.getUTCDate() + 1);
  return date.toISOString().slice(0, 10);
}

export function initialStay(query) {
  const min = dateOffset(1);
  const arrival = validDate(query.arr_date) && query.arr_date >= min && nextDay(query.arr_date)
    ? query.arr_date : min;
  const departure = validDate(query.dep_date) && query.dep_date > arrival
    ? query.dep_date : nextDay(arrival);
  return {
    arr_date: arrival,
    dep_date: departure,
    room_category_id: typeof query.category === "string" ? query.category : "",
    guestCount: typeof query.guests === "string" && /^[1-9]\d?$/.test(query.guests) ? Number(query.guests) : 1,
  };
}

export function roomAvailable(room) {
  return room.number_of_apartments == null || Number(room.number_of_apartments) > 0;
}

export function stayError(form, room) {
  if (!validDate(form.arr_date) || form.arr_date < dateOffset(1))
    return "Дата заезда должна быть не раньше завтрашнего дня.";
  if (!validDate(form.dep_date) || form.dep_date <= form.arr_date)
    return "Дата выезда должна быть позже даты заезда.";
  if (!room || !Number.isSafeInteger(Number(room.id)) || Number(room.id) < 1)
    return "Выберите категорию номера.";
  if (!roomAvailable(room)) return "В этой категории нет свободных номеров.";
  if (room.guests != null && form.guests.length > Number(room.guests))
    return "В номере недостаточно мест. Выберите другую категорию или уменьшите число гостей.";
  return "";
}

export function priceTotal(data) {
  const items = Array.isArray(data) ? data : [data];
  if (!items.length) throw new Error("На выбранные даты нет цен.");
  return items.reduce((sum, item) => {
    const value = typeof item === "object" ? item?.total ?? item?.value ?? item?.price : item;
    if (!["string", "number"].includes(typeof value) || !String(value).trim() ||
        !Number.isFinite(Number(value)) || Number(value) < 0)
      throw new Error("Сервер не вернул стоимость проживания.");
    return sum + Number(value);
  }, 0);
}

export const statuses = [
  { id: 1, label: "Ожидание" },
  { id: 2, label: "Согласована" },
  { id: 3, label: "Отклонена" },
];

export function statusId(value) {
  const raw = value?.id ?? value?.name ?? value;
  return statuses.find(({ id, label }) =>
    id === Number(raw) || label.toLowerCase() === String(raw).trim().toLowerCase()
  )?.id ?? null;
}
