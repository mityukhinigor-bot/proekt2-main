<template>
  <div class="container border bg-light mt-5">
    <section class="p-3 p-md-5">
      <div class="mb-4 d-flex justify-content-between align-items-center">
        <h2>Заявка на бронирование номера</h2>
      </div>

      <form @submit.prevent="submitBooking">
        <fieldset v-if="!submitted" :disabled="submitting">
          <div class="row">
            <div class="col-12 col-sm-6 mb-3">
              <!-- Заезд -->
              <div class="form-outline mb-2">
                <label class="form-label" for="form-arr_date">Дата заезда*</label>
                <input
                  id="form-arr_date"
                  v-model="form.arr_date"
                  type="date"
                  class="form-control"
                  :min="minimumArrivalDate" max="9999-12-30"
                  required
                />
              </div>
            </div>
            <div class="col-12 col-sm-6 mb-3">
              <!-- Выезд -->
              <div class="form-outline mb-2">
                <label class="form-label" for="form-dep_date">Дата отъезда*</label>
                <input
                  id="form-dep_date"
                  v-model="form.dep_date"
                  type="date"
                  class="form-control"
                  :min="minimumDepartureDate" max="9999-12-31"
                  required
                />
              </div>
            </div>
          </div>

          <div class="form-outline mb-4">
            <div class="row">
              <div
                v-for="room in categories"
                :key="room.id"
                class="col-12 col-md-6 col-xl-4"
              >
                <div class="card mb-3">
                  <img
                    class="card-img-top"
                    :src="room.photo || fallbackImage"
                    @error.once="$event.target.src = fallbackImage"
                    :alt="room.name"
                  />
                  <div class="card-img-overlay">
                    <div class="d-flex justify-content-between">
                      <span class="badge bg-info mb-3">{{ room.code }}</span>
                      <input
                        v-model="form.room_category_id"
                        :disabled="!roomAvailable(room)"
                        type="radio"
                        class="btn-check"
                        name="category"
                        :id="'category' + room.id"
                        :value="room.id"
                      />
                      <label
                        class="btn btn-outline-warning"
                        :for="'category' + room.id"
                        >{{ roomAvailable(room) ? "Выбрать" : "Нет мест" }}</label
                      >
                    </div>
                  </div>
                  <div class="card-body">
                    <p class="card-text">
                      <small class="text-muted">{{ room.code }}</small>
                    </p>
                    <h5 class="card-title">{{ room.name }}</h5>
                    <div class="d-flex flex-wrap mb-2">
                      <div class="m-1">
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="15"
                          height="15"
                          fill="currentColor"
                          class="bi bi-arrows-angle-expand text-primary"
                          viewBox="0 0 16 16"
                        >
                          <path
                            fill-rule="evenodd"
                            d="M5.828 10.172a.5.5 0 0 0-.707 0l-4.096 4.096V11.5a.5.5 0 0 0-1 0v3.975a.5.5 0 0 0 .5.5H4.5a.5.5 0 0 0 0-1H1.732l4.096-4.096a.5.5 0 0 0 0-.707zm4.344-4.344a.5.5 0 0 0 .707 0l4.096-4.096V4.5a.5.5 0 1 0 1 0V.525a.5.5 0 0 0-.5-.5H11.5a.5.5 0 0 0 0 1h2.768l-4.096 4.096a.5.5 0 0 0 0 .707z"
                          ></path>
                        </svg>
                        <small> {{ room.square }} кв.м </small>
                      </div>
                      <div class="m-1">
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="15"
                          height="15"
                          fill="currentColor"
                          class="bi bi-layout-split text-primary"
                          viewBox="0 0 16 16"
                        >
                          <path
                            d="M0 3a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2V3zm8.5-1v12H14a1 1 0 0 0 1-1V3a1 1 0 0 0-1-1H8.5zm-1 0H2a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h5.5V2z"
                          />
                        </svg>
                        <small> {{ room.number_of_rooms }} комн. </small>
                      </div>
                      <div class="m-1">
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="15"
                          height="15"
                          fill="currentColor"
                          class="bi bi-people text-primary"
                          viewBox="0 0 16 16"
                        >
                          <path
                            d="M15 14s1 0 1-1-1-4-5-4-5 3-5 4 1 1 1 1h8zm-7.978-1A.261.261 0 0 1 7 12.996c.001-.264.167-1.03.76-1.72C8.312 10.629 9.282 10 11 10c1.717 0 2.687.63 3.24 1.276.593.69.758 1.457.76 1.72l-.008.002a.274.274 0 0 1-.014.002H7.022zM11 7a2 2 0 1 0 0-4 2 2 0 0 0 0 4zm3-2a3 3 0 1 1-6 0 3 3 0 0 1 6 0zM6.936 9.28a5.88 5.88 0 0 0-1.23-.247A7.35 7.35 0 0 0 5 9c-4 0-5 3-5 4 0 .667.333 1 1 1h4.216A2.238 2.238 0 0 1 5 13c0-1.01.377-2.042 1.09-2.904.243-.294.526-.569.846-.816zM4.92 10A5.493 5.493 0 0 0 4 13H1c0-.26.164-1.03.76-1.724.545-.636 1.492-1.256 3.16-1.275zM1.5 5.5a3 3 0 1 1 6 0 3 3 0 0 1-6 0zm3-2a2 2 0 1 0 0 4 2 2 0 0 0 0-4z"
                          />
                        </svg>
                        <small> до {{ room.guests }} мест. </small>
                      </div>
                    </div>
                    <div>Свободных номеров: {{ room.number_of_apartments }}</div>
                    <RouterLink
                      class="btn btn-link mt-3"
                      :to="{ name: 'category', params: { id: room.id }, query: stayQuery }"
                      >Подробнее</RouterLink
                    >
                  </div>
                </div>
              </div>

              <p v-if="loading" class="alert alert-info">Загружаем номера…</p>
              <p v-else-if="loadError" class="alert alert-danger" role="alert">{{ loadError }}</p>
              <div v-else-if="!categories.length" class="col-12">
                <p class="alert alert-info">Категории пока не найдены.</p>
              </div>
            </div>
          </div>

          <div class="row mb-4">
            <div class="col-12">
              <div class="card">
                <div class="card-header bg-secondary bg-opacity-75 text-white">
                  <h5 class="card-title mb-0">Контактные данные</h5>
                </div>
                <div class="card-body">
                  <div class="row">
                    <div class="col-12 col-md-4 mb-4">
                      <label class="form-label" for="form-email">Email</label>
                      <input
                        id="form-email"
                        v-model="form.email"
                        type="email"
                        class="form-control"
                        autocomplete="email"
                        required
                      />
                    </div>
                    <div class="col-12 col-md-4 mb-4">
                      <label class="form-label" for="form-phone">Телефон</label>
                      <input
                        id="form-phone"
                        v-model="form.phone"
                        type="tel"
                        class="form-control"
                        autocomplete="tel"
                        required
                      />
                    </div>
                    <div class="col-12 col-md-4 mb-4">
                      <label class="form-label" for="form-city">Город</label>
                      <input id="form-city" v-model="form.city" type="text" class="form-control" required />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div class="row mb-4">
            <div class="col-12">
              <div
                v-for="(guest, index) in form.guests"
                :key="index"
                class="card mb-3"
              >
                <div
                  class="card-header d-flex justify-content-between align-items-center bg-secondary bg-opacity-75 text-white"
                >
                  <h5 class="card-title mb-0">Данные гостя №{{ index + 1 }}</h5>
                  <button
                    v-if="form.guests.length > 1"
                    type="button"
                    class="btn btn-sm btn-outline-light"
                    @click="removeGuest(index)"
                  >
                    Удалить
                  </button>
                </div>
                <div class="card-body">
                  <div class="row">
                    <div class="col-12 col-md-4 mb-3">
                      <label class="form-label" :for="'guest-surname-' + index">Фамилия*</label>
                      <input
                        :id="'guest-surname-' + index"
                        v-model="guest.surname"
                        type="text"
                        class="form-control"
                        required
                      />
                    </div>
                    <div class="col-12 col-md-4 mb-3">
                      <label class="form-label" :for="'guest-name-' + index">Имя*</label>
                      <input
                        :id="'guest-name-' + index"
                        v-model="guest.name"
                        type="text"
                        class="form-control"
                        required
                      />
                    </div>
                    <div class="col-12 col-md-4 mb-3">
                      <label class="form-label" :for="'guest-patronymic-' + index">Отчество</label>
                      <input :id="'guest-patronymic-' + index" v-model="guest.patronymic" type="text" class="form-control" />
                    </div>
                    <div class="col-12 col-md-4 mb-3">
                      <label class="form-label" :for="'guest-birthday-' + index">Дата рождения*</label>
                      <input
                        :id="'guest-birthday-' + index"
                        v-model="guest.birthday"
                        :max="today"
                        type="date"
                        class="form-control"
                        required
                      />
                    </div>
                    <div class="col-12 col-md-4 mb-3">
                      <label class="form-label" :for="'guest-gender-' + index">Пол*</label>
                      <select :id="'guest-gender-' + index" v-model="guest.gender" class="form-select" required>
                        <option value="м">Мужской</option>
                        <option value="ж">Женский</option>
                      </select>
                    </div>
                    <div class="col-12 col-md-4 mb-3">
                      <label class="form-label" :for="'guest-document_type_id-' + index">Тип документа*</label>
                      <select
                        :id="'guest-document_type_id-' + index"
                        v-model="guest.document_type_id"
                        class="form-select"
                        required
                      >
                        <option
                          v-for="type in documentTypes"
                          :key="type.id"
                          :value="type.id"
                        >
                          {{ type.label }}
                        </option>
                      </select>
                    </div>
                    <div class="col-12 col-sm-6 mb-3">
                      <label class="form-label" :for="'guest-document_number-' + index">Номер документа</label>
                      <input
                        :id="'guest-document_number-' + index"
                        v-model="guest.document_number"
                        type="text"
                        class="form-control"
                      />
                    </div>
                  </div>
                </div>
              </div>
              <button type="button" class="btn btn-outline-secondary" :disabled="atCapacity" @click="addGuest">
                + Добавить гостя
              </button>
            </div>
          </div>
        </fieldset>
        <p v-if="price !== null" role="status" class="alert alert-info">
          Стоимость проживания: <strong>{{ price.toLocaleString("ru-RU") }} ₽</strong>
        </p>
        <p v-if="error" role="alert" class="alert alert-danger">{{ error }}</p>
        <div
          v-if="bookingCode" role="status"
          class="alert alert-success d-flex flex-wrap gap-2 justify-content-between align-items-center"
        >
          <span>Заявка создана. Код для проверки: <strong>{{ bookingCode }}</strong></span>
          <RouterLink
            class="btn btn-success"
            :to="{ name: 'booking', params: { code: bookingCode } }"
            >Открыть заявку</RouterLink
          >
        </div>

        <button v-if="submitted" type="button" class="btn btn-outline-primary" @click="newBooking">Новая заявка</button>
        <div v-else class="d-flex flex-wrap gap-2">
          <button
            type="button"
            class="btn btn-outline-primary"
            :disabled="priceLoading || submitting || !categories.length"
            @click="calculatePrice"
          >
            {{ priceLoading ? "Считаем…" : "Узнать стоимость" }}
          </button>
          <button type="submit" class="btn btn-success" :disabled="submitting || priceLoading || !categories.length">
            {{ submitting ? "Отправляем…" : "Бронировать" }}
          </button>
        </div>
      </form>
    </section>
  </div>
</template>

<script>
import { apiRequest, asList, unwrap } from "./client.js";
import { initialStay, dateOffset, nextDay, priceTotal, roomAvailable, stayError } from "./booking.js";

function emptyGuest() {
  return {
    name: "",
    surname: "",
    patronymic: "",
    birthday: "",
    gender: "м",
    document_type_id: 1,
    document_number: "",
  };
}

export default {
  name: "BookingCreateView",
  data() {
    const { guestCount, ...stay } = initialStay(this.$route.query);
    return {
      categories: [],
      documentTypes: [
        { id: 1, label: "Паспорт гражданина РФ" },
        { id: 2, label: "Загранпаспорт" },
        { id: 3, label: "Свидетельство о рождении" },
        { id: 4, label: "Военный билет" },
        { id: 5, label: "Иной документ" },
      ],
      form: {
        ...stay,
        email: "",
        phone: "",
        city: "",
        guests: Array.from({ length: guestCount }, emptyGuest),
      },
      loadError: "",
      submitted: false,
      priceRequest: 0,
      today: dateOffset(0),
      price: null,
      priceLoading: false,
      submitting: false,
      loading: true,
      error: "",
      bookingCode: "",
      fallbackImage: `${import.meta.env.BASE_URL}pictures/default-room.png`,
      minimumArrivalDate: dateOffset(1),
    };
  },
  computed: {
    minimumDepartureDate() {
      return nextDay(this.form.arr_date || this.minimumArrivalDate);
    },
    selectedRoom() {
      return this.categories.find(room => String(room.id) === String(this.form.room_category_id));
    },
    atCapacity() {
      return this.selectedRoom?.guests != null &&
        this.form.guests.length >= Number(this.selectedRoom.guests);
    },
    stayQuery() {
      return {
        arr_date: this.form.arr_date,
        dep_date: this.form.dep_date,
        guests: this.form.guests.length,
      };
    },
  },
  watch: {
    "form.arr_date"(value) {
      if (value && this.form.dep_date <= value) this.form.dep_date = nextDay(value);
      this.resetPrice();
    },
    "form.dep_date": "resetPrice",
    "form.room_category_id": "resetPrice",
    "form.guests.length": "resetPrice",
  },
  async created() {
    try {
      this.categories = asList(await apiRequest("Просмотр списка категорий номеров"));
      if (this.form.room_category_id && (!this.selectedRoom || !roomAvailable(this.selectedRoom))) {
        this.form.room_category_id = "";
        this.error = "Выбранная категория недоступна. Выберите номер из списка.";
      }
    } catch (error) {
      this.loadError = error.message;
    } finally {
      this.loading = false;
    }
  },
  methods: {
    roomAvailable,
    newBooking() {
      Object.assign(this.form, {
        guests: [emptyGuest()], phone: "", city: "", email: "",
      });
      this.bookingCode = "";
      this.error = "";
      this.submitted = false;
      this.resetPrice();
    },
    addGuest() {
      if (!this.atCapacity) this.form.guests.push(emptyGuest());
    },
    removeGuest(index) {
      if (this.form.guests.length > 1) this.form.guests.splice(index, 1);
    },
    resetPrice() {
      this.priceRequest++;
      this.price = null;
      this.priceLoading = false;
    },
    async calculatePrice() {
      if (this.priceLoading || this.submitting || this.submitted) return;
      this.resetPrice();
      this.error = stayError(this.form, this.selectedRoom);
      if (this.error) return;
      const request = this.priceRequest;
      this.priceLoading = true;
      try {
        const response = await apiRequest("Сведения о стоимости проживания по датам", {
          query: {
            arr_date: this.form.arr_date,
            dep_date: this.form.dep_date,
            room_category_id: this.form.room_category_id,
          },
        });
        if (request === this.priceRequest) this.price = priceTotal(unwrap(response));
      } catch (error) {
        if (request === this.priceRequest) this.error = error.message;
      } finally {
        if (request === this.priceRequest) this.priceLoading = false;
      }
    },
    async submitBooking() {
      if (this.submitting || this.submitted || this.priceLoading) return;
      this.error = stayError(this.form, this.selectedRoom);
      if (this.error) return;
      if (!this.form.email.trim() || !this.form.phone.trim() || !this.form.city.trim()) {
        this.error = "Заполните контактные данные.";
        return;
      }
      const incompleteGuest = this.form.guests.findIndex(
        (guest) =>
          !guest.name.trim() ||
          !guest.surname.trim() ||
          !guest.birthday || guest.birthday > dateOffset(0) ||
          !guest.gender ||
          !guest.document_type_id,
      );
      if (incompleteGuest !== -1) {
        this.error = `Заполните обязательные поля гостя №${incompleteGuest + 1}.`;
        return;
      }
      this.submitting = true;
      try {
        const guests = this.form.guests.map((guest) => ({
          name: guest.name.trim(),
          surname: guest.surname.trim(),
          ...(guest.patronymic.trim()
            ? { patronymic: guest.patronymic.trim() }
            : {}),
          birthday: guest.birthday,
          gender: guest.gender,
          document_type_id: Number(guest.document_type_id),
          document_number: guest.document_number.trim(),
        }));
        const response = await apiRequest("Создание заявки на бронирование", {
          bodyType: "form",
          body: {
            arr_date: this.form.arr_date,
            dep_date: this.form.dep_date,
            room_category_id: Number(this.form.room_category_id),
            email: this.form.email.trim(),
            phone: this.form.phone.trim(),
            city: this.form.city.trim(),
            guests,
          },
        });
        this.submitted = true;
        const result = unwrap(response);
        const code = typeof result === "string" || typeof result === "number"
          ? result : result?.booking_code || result?.token || result?.code || result?.id;
        this.bookingCode = String(code ?? "").trim();
        if (this.bookingCode) {
          try {
            sessionStorage.setItem("last_booking_code", this.bookingCode);
          } catch {
            // Код остаётся видимым даже при отключённом хранилище браузера.
          }
        } else {
          this.error = result?.message || "Заявка отправлена, но сервер не вернул код. Уточните статус в отеле.";
        }
      } catch (error) {
        this.error = error.message;
      } finally {
        this.submitting = false;
      }
    },
  },
};
</script>
