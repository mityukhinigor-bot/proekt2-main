<template>
  <div class="container col-lg-8 border bg-light mt-5">
    <article class="p-3 p-md-5">
      <div class="d-flex flex-wrap gap-2 justify-content-between">
        <h2>Информация о заявке</h2>
        <div v-if="code" class="badge bg-primary">
          <h2 class="mb-0">{{ code }}</h2>
        </div>
      </div>

      <form class="d-flex my-3" @submit.prevent="lookup">
        <input
          v-model="inputCode"
          class="form-control me-2"
          type="search" pattern=".*\S.*"
          placeholder="Код заявки"
          aria-label="Код заявки"
          required
        />
        <button class="btn btn-primary text-nowrap" type="submit" :disabled="loading">
          {{ loading ? "Ищем…" : "Найти заявку" }}
        </button>
      </form>

      <p v-if="error" class="alert alert-danger">{{ error }}</p>

      <template v-if="booking">
        <div v-for="(value, key) in details" :key="key" class="my-2">
          <b>{{ labels[key] || key }}:</b> {{ display(value, key) }}
        </div>
        <div v-if="Array.isArray(booking.guests) && booking.guests.length" class="mt-4 table-responsive">
          <h5>Гости</h5>
          <table class="table table-sm">
            <thead>
              <tr>
                <th>#</th>
                <th>ФИО</th>
                <th>Дата рождения</th>
                <th>Пол</th>
                <th>Документ</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(guest, index) in booking.guests" :key="guest.id || index">
                <td>{{ index + 1 }}</td>
                <td>
                  {{ [guest.surname, guest.name, guest.patronymic].filter(Boolean).join(" ") }}
                </td>
                <td>{{ guest.birthday }}</td>
                <td>{{ guest.gender === "м" ? "Мужской" : guest.gender === "ж" ? "Женский" : "—" }}</td>
                <td>
                  {{ guest.document_type }}
                  <span v-if="guest.document_number">— {{ guest.document_number }}</span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <RouterLink class="btn btn-success mt-4" :to="authenticated ? '/manage' : '/'"
          >Вернуться</RouterLink
        >
      </template>
      <p v-else-if="!loading && !error && searched" class="alert alert-info">
        Заявка не найдена или сервер не вернул данные.
      </p>
    </article>
  </div>
</template>

<script>
import { apiRequest, unwrap } from "./client.js";
import { hasSession } from "./account.js";
import { statuses, statusId } from "./booking.js";

export default {
  name: "BookingView",
  data() {
    return {
      inputCode: "",
      authenticated: hasSession(),
      requestId: 0,
      code: "",
      booking: null,
      error: "",
      loading: false,
      searched: false,
      labels: {
        id: "ID",
        code: "Код",
        arr_date: "Дата заезда",
        dep_date: "Дата выезда",
        room_category: "Категория номера",
        email: "Email",
        phone: "Телефон",
        city: "Город",
        status: "Статус",
        total: "Стоимость, ₽",
        booking_status: "Статус",
      },
    };
  },
  watch: {
    "$route.params.code"(code) {
      this.inputCode = code || "";
      this.loadBooking();
    },
  },
  computed: {
    details() {
      if (!this.booking) return {};
      return Object.fromEntries(
        Object.entries(this.booking).filter(([key]) => !["guests", "token", "user_token"].includes(key)),
      );
    },
  },
  created() {
    this.inputCode = this.$route.params.code || "";
    if (!this.inputCode) {
      try {
        this.inputCode = sessionStorage.getItem("last_booking_code") || "";
      } catch {
        // Если браузер блокирует хранилище, код можно ввести вручную.
      }
    }
    if (this.inputCode) this.loadBooking();
  },
  methods: {
    display(value, key) {
      if (key === "status" || key === "booking_status")
        return statuses.find(s => s.id === statusId(value))?.label ?? value?.name ?? value;
      return value && typeof value === "object" ? value.name ?? JSON.stringify(value) : value;
    },
    lookup() {
      const code = this.inputCode.trim();
      if (!code) return;
      if (this.$route.params.code === code) return this.loadBooking();
      this.$router.push({ name: "booking", params: { code } });
    },
    async loadBooking() {
      const request = ++this.requestId;
      this.code = this.inputCode.trim();
      this.error = "";
      this.booking = null;
      this.searched = Boolean(this.code);
      this.loading = this.searched;
      if (!this.code) return;
      try {
        const result = unwrap(await apiRequest("Просмотр заявки", { id: this.code }));
        if (request !== this.requestId) return;
        if (result && typeof result === "object" && !Array.isArray(result) && Object.keys(result).length)
          this.booking = result;
      } catch (error) {
        if (request === this.requestId) this.error = error.message;
      } finally {
        if (request === this.requestId) this.loading = false;
      }
    },
  },
};
</script>
