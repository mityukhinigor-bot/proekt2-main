<template>
  <article class="container p-3 p-md-5 border bg-light col-11 col-md-8 col-lg-5 mt-4">
    <div class="mb-4 d-flex justify-content-between align-items-center">
      <h2>Добавление прайса</h2>
    </div>
    <form class="rounded-3" @submit.prevent="submit">
      <div class="mb-3">
        <label for="form-room_category_id">Категория номера</label>
        <select
          id="form-room_category_id"
          v-model="form.room_category_id"
          class="form-select"
          aria-label="Категория номера"
          required
        >
          <option disabled value="">Выберите категорию номера</option>
          <option
            v-for="category in categories"
            :key="category.id"
            :value="category.id"
          >
            {{ category.name }}
          </option>
        </select>
      </div>
      <div class="mb-3">
        <label for="form-value">Цена</label>
        <input
          id="form-value"
          v-model="form.value"
          type="number"
          min="1"
          class="form-control"
          placeholder="Стоимость"
          required
        />
      </div>
      <div class="mb-3">
        <label for="form-start_date">Дата начала действия</label>
        <input
          id="form-start_date"
          v-model="form.start_date"
          type="date"
          class="form-control"
          required
        />
      </div>
      <button class="btn btn-success mt-3" type="submit" :disabled="loading">
        {{ loading ? "Сохраняем…" : "Добавить" }}
      </button>
    </form>
    <p v-if="error" class="alert alert-danger mt-3 mb-0">{{ error }}</p>
  </article>
</template>
<script>
import { apiRequest, asList } from "./client.js";
export default {
  name: "AddPriceView",
  data() {
    return {
      categories: [],
      form: { room_category_id: "", value: "", start_date: "" },
      loading: false,
      error: "",
    };
  },
  created() {
    apiRequest("Просмотр списка категорий номеров")
      .then((r) => {
        this.categories = asList(r);
      })
      .catch((e) => {
        this.error = e.message;
      });
  },
  methods: {
    async submit() {
      if (this.loading) return;
      this.loading = true;
      this.error = "";
      try {
        await apiRequest("Создание прайса для категории", {
          bodyType: "form",
          body: this.form,
        });
        this.$router.push("/manage");
      } catch (error) {
        this.error = error.message;
      } finally {
        this.loading = false;
      }
    },
  },
};
</script>
