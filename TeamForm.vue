<template>
  <article class="container p-3 p-md-5 border bg-light col-11 col-md-8 col-lg-5 mt-4">
    <div class="mb-4 d-flex justify-content-between align-items-center">
      <h2>Добавление менеджера</h2>
    </div>
    <form class="rounded-3" @submit.prevent="submit">
      <div class="mb-3">
        <label for="form-surname">Фамилия</label>
        <input
          id="form-surname"
          v-model.trim="form.surname"
          type="text" pattern=".*\S.*"
          class="form-control"
          placeholder="Фамилия"
          required
        />
      </div>
      <div class="mb-3">
        <label for="form-name">Имя</label>
        <input
          id="form-name"
          v-model.trim="form.name"
          type="text" pattern=".*\S.*"
          class="form-control"
          placeholder="Имя"
          required
        />
      </div>
      <div class="mb-3">
        <label for="form-patronymic">Отчество</label>
        <input
          id="form-patronymic"
          v-model="form.patronymic"
          type="text" pattern=".*\S.*"
          class="form-control"
          placeholder="Отчество"
        />
      </div>
      <div class="mb-3">
        <label for="form-login">Логин</label>
        <input
          id="form-login"
          v-model.trim="form.login"
          type="text" pattern=".*\S.*"
          class="form-control"
          placeholder="Логин"
          required
        />
      </div>
      <div class="mb-3">
        <label for="form-password">Пароль</label>
        <input
          id="form-password"
          v-model="form.password"
          type="password"
          class="form-control"
          placeholder="Пароль"
          required
        />
      </div>
      <div class="mb-3">
        <label v-if="!demo" for="photo">Фото</label>
        <input v-if="!demo" id="photo" type="file" accept="image/*" class="form-control" @change="selectFile" />
      </div>
      <button class="btn btn-success mt-3" type="submit" :disabled="loading">
        {{ loading ? "Сохраняем…" : "Добавить" }}
      </button>
    </form>
    <p v-if="error" class="alert alert-danger mt-3 mb-0">{{ error }}</p>
  </article>
</template>
<script>
import { apiRequest } from "./client.js";
export default {
  name: "AddManagerView",
  data() {
    return {
      demo: import.meta.env.MODE === "pages",
      form: { surname: "", name: "", patronymic: "", login: "", password: "" },
      photo: null,
      loading: false,
      error: "",
    };
  },
  methods: {
    selectFile(event) {
      this.photo = event.target.files[0] || null;
    },
    async submit() {
      if (this.loading) return;
      this.loading = true;
      this.error = "";
      const body = new FormData();
      Object.entries(this.form).forEach(([key, value]) =>
        body.append(key, value),
      );
      if (this.photo) body.append("photo_file", this.photo);
      try {
        await apiRequest("Добавление нового менеджера", { body });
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
