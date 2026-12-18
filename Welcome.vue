<template>
  <div class="container d-flex justify-content-center py-4">
    <form class="home-form bg-dark rounded-3 p-3 p-md-5" @submit.prevent="book">
      <h3 class="text-white mb-4">Бронирование номера</h3>
      <div class="row text-white">
        <div class="col-12 col-md-4 mb-4">
          <label for="arrival" class="form-label">Дата заезда*</label>
          <input id="arrival" v-model="arrDate" type="date" class="form-control"
            :min="minimumArrivalDate" max="9999-12-30" required />
        </div>
        <div class="col-12 col-md-4 mb-4">
          <label for="departure" class="form-label">Дата выезда*</label>
          <input id="departure" v-model="depDate" type="date" class="form-control"
            :min="minimumDepartureDate" max="9999-12-31" required />
        </div>
        <div class="col-12 col-md-4 mb-4">
          <label for="guests" class="form-label">Количество гостей*</label>
          <select id="guests" v-model="guests" class="form-select" required>
            <option disabled value="">Количество</option>
            <option v-for="count in 3" :key="count" :value="count">{{ count }}</option>
          </select>
        </div>
      </div>
      <div class="d-flex justify-content-end">
        <button type="submit" class="btn btn-success">Бронировать</button>
      </div>
    </form>
  </div>
</template>

<script>
import { dateOffset, nextDay } from "./booking.js";

export default {
  name: "HomeView",
  data() {
    return { arrDate: "", depDate: "", guests: "", minimumArrivalDate: dateOffset(1) };
  },
  computed: {
    minimumDepartureDate() {
      return nextDay(this.arrDate || this.minimumArrivalDate);
    },
  },
  watch: {
    arrDate(value) {
      if (this.depDate && this.depDate <= value) this.depDate = nextDay(value);
    },
  },
  methods: {
    book() {
      this.$router.push({
        path: "/add-booking",
        query: { arr_date: this.arrDate, dep_date: this.depDate, guests: this.guests },
      });
    },
  },
};
</script>
