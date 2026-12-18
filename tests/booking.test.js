import test from "node:test";
import assert from "node:assert/strict";
import {
  dateOffset, initialStay, nextDay, priceTotal, statusId, stayError, validDate,
} from "../booking.js";

test("Даты переходят через конец года и 29 февраля", () => {
  assert.equal(nextDay("2028-02-28"), "2028-02-29");
  assert.equal(nextDay("2028-12-31"), "2029-01-01");
  assert.equal(validDate("2027-02-29"), false);
  assert.equal(nextDay(["2029-01-01"]), "");
});

test("Даты и число гостей передаются с главной страницы", () => {
  const arr_date = dateOffset(15);
  const dep_date = dateOffset(20);
  assert.deepEqual(initialStay({ arr_date, dep_date, guests: "3", category: "7" }),
    { arr_date, dep_date, guestCount: 3, room_category_id: "7" });
});

test("Неверные параметры ссылки не ломают форму", () => {
  const stay = initialStay({ arr_date: [""], dep_date: dateOffset(-2), guests: "10000000" });
  assert.equal(stay.arr_date, dateOffset(1));
  assert.equal(stay.dep_date, dateOffset(2));
  assert.equal(stay.guestCount, 1);
  assert.equal(initialStay({ arr_date: dateOffset(5) }).dep_date, dateOffset(6));
});

test("Дата выезда позже заезда, заезд с завтрашнего дня", () => {
  const form = { arr_date: dateOffset(1), dep_date: dateOffset(1), guests: [{}] };
  const room = { id: 1, guests: 1, number_of_apartments: 1 };
  assert.match(stayError(form, room), /выезда/);
  form.arr_date = dateOffset(0);
  assert.match(stayError(form, room), /заезда/);
});

test("Выбор номера учитывает наличие мест и число гостей", () => {
  const form = { ...initialStay({}), guests: [{}, {}] };
  const room = { id: 1, guests: "2", number_of_apartments: 1 };
  assert.equal(stayError(form, room), "");
  assert.match(stayError(form), /категорию/);
  assert.match(stayError(form, { ...room, guests: 1 }), /недостаточно/);
  assert.match(stayError(form, { ...room, number_of_apartments: "0" }), /нет свободных/);
});

test("Расчёт цены поддерживает итог и посуточный список", () => {
  assert.equal(priceTotal([{ value: "700" }, { price: 500 }]), 1200);
  assert.equal(priceTotal({ total: 0 }), 0);
  assert.equal(priceTotal("750.50"), 750.5);
  for (const bad of [null, [], "", {}, [{ value: 1 }, {}], -1]) {
    assert.throws(() => priceTotal(bad));
  }
});

test("Статус может быть строкой, числом или объектом", () => {
  assert.equal(statusId("Согласована"), 2);
  assert.equal(statusId("1"), 1);
  assert.equal(statusId({ id: 3 }), 3);
  assert.equal(statusId("Неизвестный статус"), null);
});
