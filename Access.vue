<template>
  <div class="d-flex justify-content-center mt-5">
    <article class="p-3 p-md-5 border bg-light col-11 col-sm-8 col-lg-5 col-xl-4">
      <div class="mb-4 d-flex justify-content-between align-items-center">
        <h2>Вход</h2>
      </div>

      <p v-if="demo" class="text-muted">Для проверки войдите как <b>admin</b> или <b>manager1</b> с паролем <b>demo</b>.</p>
      <form class="rounded-3" @submit.prevent="signIn">
        <div class="mb-3">
          <label for="login">Логин</label>
          <input
            id="login"
            v-model.trim="login"
            type="text" pattern=".*\S.*"
            class="form-control"
            placeholder="Логин"
            autocomplete="username"
            required
          />
        </div>
        <div class="mb-3">
          <label for="password">Пароль</label>
          <input
            id="password"
            v-model="password"
            type="password"
            class="form-control"
            placeholder="Пароль"
            autocomplete="current-password"
            required
          />
        </div>
        <button class="btn btn-success" type="submit" :disabled="loading">
          {{ loading ? "Входим…" : "Войти" }}
        </button>
      </form>

      <p v-if="error" class="alert alert-danger mt-3 mb-0">{{ error }}</p>
    </article>
  </div>
</template>

<script>
import { apiRequest, asList } from "./client.js";
import { saveSession } from "./account.js";
export default {
  name: "LoginView",
  data() {
    return { demo: import.meta.env.MODE === "pages", login: "", password: "", loading: false, error: "" };
  },
  methods: {
    async signIn() {
      if (this.loading) return;
      this.loading = true;
      this.error = "";
      try {
        const response = await apiRequest("Аутентификация менеджера", {
          body: { login: this.login, password: this.password },
          bodyType: "form",
        });
        const user = response?.data ?? response;
        const token = user?.user_token || user?.token || response?.user_token;
        if (!token) throw new Error("Сервер не вернул токен авторизации.");
        let role = user.role ?? user.user?.role ?? response.role;
        if (!["admin", "manager"].includes(role)) {
          try {
            asList(await apiRequest("Просмотр списка менеджеров", { token }));
            role = "admin";
          } catch (error) {
            if (![401, 403].includes(error.status)) throw error;
            role = "manager";
          }
        }
        saveSession(token, role);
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
