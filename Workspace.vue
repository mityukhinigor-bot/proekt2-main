<template>
  <div class="container my-2">
    <section class="py-5">
      <div class="mb-4 d-flex flex-wrap gap-2 justify-content-between align-items-center">
        <h2>Управление заявками на бронирование</h2>
        <button class="btn btn-sm btn-outline-primary" @click="loadAll" :disabled="loading || saving">
          Обновить
        </button>
      </div>

      <p v-if="error" class="alert alert-danger">{{ error }}</p>
      <p v-if="actionMessage" class="alert alert-success">{{ actionMessage }}</p>
      <p v-if="loading" class="alert alert-info">Загружаем…</p>

      <div v-if="bookings.length" class="table-responsive">
        <table class="table align-middle">
          <thead>
            <tr>
              <th>#</th>
              <th>Код</th>
              <th>Статус</th>
              <th>Заезд</th>
              <th>Выезд</th>
              <th>Категория</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(row, index) in bookings" :key="row.id">
              <td>{{ index + 1 }}</td>
              <td>{{ row.code }}</td>
              <td>
                <select :disabled="loading || row._saving" v-model.number="row._status" aria-label="Статус заявки" class="form-select form-select-sm">
                  <option disabled :value="null">Выберите статус</option>
                  <option v-for="status in statuses" :key="status.id" :value="status.id">
                    {{ status.label }}
                  </option>
                </select>
              </td>
              <td>{{ row.arr_date }}</td>
              <td>{{ row.dep_date }}</td>
              <td>{{ row.room_category?.name ?? row.room_category }}</td>
              <td class="d-flex gap-2">
                <button
                  class="btn btn-outline-success btn-sm"
                  :disabled="!row._status || loading || row._status === row._originalStatus || row._saving"
                  @click="saveStatus(row)"
                >
                  {{ row._saving ? "…" : "Сохранить" }}
                </button>
                <RouterLink
                  class="btn btn-primary btn-sm"
                  :to="{ name: 'booking', params: { code: row.code } }"
                  >Просмотреть</RouterLink
                >
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <p v-else-if="!loading && !error" class="text-muted">Заявок пока нет.</p>
    </section>

    <template v-if="admin">
      <hr />

      <section class="py-5">
        <div class="mb-4 d-flex flex-wrap gap-2 justify-content-between align-items-center">
          <h2>Управление менеджерами</h2>
          <RouterLink to="/add-manager" class="btn btn-sm btn-success"
            >Добавить менеджера</RouterLink
          >
        </div>

        <div v-if="managers.length" class="table-responsive">
          <table class="table align-middle">
            <thead>
              <tr>
                <th>#</th>
                <th>ФИО</th>
                <th>Логин</th>
                <th>Статус</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(row, index) in managers" :key="row.id">
                <td>{{ index + 1 }}</td>
                <td>{{ fullName(row) }}</td>
                <td>{{ row.login }}</td>
                <td>{{ row.status === "working" ? "Работает" : "Уволен" }}</td>
                <td>
                  <button
                    v-if="row.status === 'working'"
                    class="btn btn-outline-danger btn-sm"
                    :disabled="loading || row._saving"
                    @click="dismissManager(row)"
                  >
                    {{ row._saving ? "…" : "Уволить" }}
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <p v-else-if="!loading && !error" class="text-muted">Менеджеров пока нет.</p>
      </section>

      <hr />

      <section class="py-5">
        <div class="mb-4 d-flex flex-wrap gap-2 justify-content-between align-items-center">
          <h2>Управление прайсами</h2>
          <RouterLink to="/add-price" class="btn btn-sm btn-success"
            >Добавить прайс</RouterLink
          >
        </div>

        <div v-if="prices.length" class="table-responsive">
          <table class="table align-middle">
            <thead>
              <tr>
                <th>#</th>
                <th>Код</th>
                <th>Категория</th>
                <th>Дата начала</th>
                <th>Стоимость</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(row, index) in prices" :key="row.id">
                <td>{{ index + 1 }}</td>
                <td>{{ row.code }}</td>
                <td>{{ row.room_category?.name ?? row.room_category }}</td>
                <td>{{ row.start_date }}</td>
                <td>
                  <input
                    v-model.number="row._value" aria-label="Стоимость"
                    type="number"
                    min="1" :disabled="loading || row._saving"
                    class="form-control form-control-sm"
                  />
                </td>
                <td>
                  <button
                    class="btn btn-outline-success btn-sm"
                    :disabled="loading || row._saving"
                    @click="savePrice(row)"
                  >
                    {{ row._saving ? "…" : "Сохранить" }}
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <p v-else-if="!loading && !error" class="text-muted">Прайсов пока нет.</p>
      </section>
    </template>
  </div>
</template>
<script>
import { apiRequest, asList } from "./client.js";
import { isAdmin } from "./account.js";
import { statuses, statusId } from "./booking.js";

export default {
  name: "ManageView",
  data() {
    return {
      bookings: [],
      managers: [],
      prices: [],
      statuses,
      loading: false,
      error: "",
      actionMessage: "",
      admin: isAdmin(),
    };
  },
  computed: {
    saving() {
      return [this.bookings, this.managers, this.prices].some(rows => rows.some(row => row._saving));
    },
  },
  created() {
    this.loadAll();
  },
  methods: {
    fullName(row) {
      return [row.surname, row.name, row.patronymic].filter(Boolean).join(" ");
    },
    async loadAll() {
      if (this.loading || this.saving) return;
      this.loading = true;
      this.actionMessage = "";
      this.error = "";
      const errors = [];
      const load = async (key, name, map) => {
        try {
          const rows = asList(await apiRequest(name));
          this[key] = rows.map(map);
        } catch (error) {
          errors.push(`${name}: ${error.message}`);
        }
      };
      const requests = [
        load("bookings", "Просмотр всех заявок", row => {
          const id = statusId(row.booking_status_id ?? row.status ?? row.booking_status);
          return { ...row, _status: id, _originalStatus: id, _saving: false };
        }),
      ];
      if (this.admin) {
        requests.push(
          load("managers", "Просмотр списка менеджеров", row => ({ ...row, _saving: false })),
          load("prices", "Просмотр списка прайсов", row => ({ ...row, _value: Number(row.value), _saving: false })),
        );
      }
      await Promise.all(requests);
      this.error = errors.join(" ");
      this.loading = false;
    },
    async saveStatus(row) {
      const id = statusId(row._status);
      if (!id || id === row._originalStatus || row._saving) return;
      row._saving = true;
      this.error = "";
      this.actionMessage = "";
      try {
        await apiRequest("Изменение статуса заявки", {
          id: row.id,
          body: { booking_status_id: String(id) },
        });
        row._originalStatus = id;
        this.actionMessage = `Статус заявки ${row.code} обновлён.`;
      } catch (error) {
        row._status = row._originalStatus;
        this.error = error.message;
      } finally {
        row._saving = false;
      }
    },
    async dismissManager(row) {
      if (!window.confirm(`Уволить сотрудника ${this.fullName(row)}?`)) return;
      row._saving = true;
      this.error = "";
      this.actionMessage = "";
      try {
        await apiRequest("Увольнение менеджера", {
          id: row.id,
        });
        row.status = "fired";
        this.actionMessage = `Сотрудник ${this.fullName(row)} уволен.`;
      } catch (error) {
        this.error = error.message;
      } finally {
        row._saving = false;
      }
    },
    async savePrice(row) {
      if (row._saving) return;
      if (!Number.isSafeInteger(row._value) || row._value < 1) {
        this.actionMessage = "";
        this.error = "Укажите целую стоимость больше нуля.";
        return;
      }
      row._saving = true;
      this.error = "";
      this.actionMessage = "";
      try {
        await apiRequest("Изменение прайса для категории", {
          id: row.id,
          body: { value: String(row._value) },
        });
        row.value = row._value;
        this.actionMessage = `Прайс ${row.code} обновлён.`;
      } catch (error) {
        row._value = Number(row.value);
        this.error = error.message;
      } finally {
        row._saving = false;
      }
    },
  },
};
</script>
