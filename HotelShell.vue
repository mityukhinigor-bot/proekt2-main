<template>
  <div :class="{ 'home-background': isHome }">
    <header class="text-white" :class="{ 'bg-primary': !isHome }">
      <div class="container d-flex flex-wrap justify-content-between align-items-center gap-2 py-2">
        <RouterLink to="/" class="navbar-brand text-white">
          <strong>HOTEL</strong>
        </RouterLink>
        <nav class="nav nav-pills">
          <RouterLink to="/" class="nav-link text-white">Главная</RouterLink>
          <RouterLink to="/categories" class="nav-link text-white"
            >Номера</RouterLink
          >
          <RouterLink to="/add-booking" class="nav-link text-white"
            >Бронирование</RouterLink
          >
          <RouterLink v-if="authenticated" to="/manage" class="nav-link text-white"
            >Управление</RouterLink
          >
          <RouterLink v-else to="/login" class="nav-link text-white"
            >Вход</RouterLink
          >
          <a
            v-if="authenticated"
            href="#"
            class="nav-link text-white"
            @click.prevent="signOut"
            >Выход</a
          >
        </nav>
        <form class="d-flex my-2" @submit.prevent="findBooking">
          <div class="input-group">
            <input
              v-model="bookingCode"
              class="form-control"
              type="search" required pattern=".*\S.*"
              placeholder="Поиск заявки по коду"
              aria-label="Поиск заявки по коду"
            />
            <button class="btn btn-outline-light" type="submit">Найти</button>
          </div>
        </form>
      </div>
      <div v-if="demo" class="small text-center bg-dark text-white py-1 px-2">
        Учебный сайт отеля «Маяк». Вводите только вымышленные данные. Заявки видны в этой вкладке.
      </div>
    </header>

    <main id="hotel-content"><RouterView /></main>
  </div>
</template>

<script>
import { clearSession, getToken, hasSession, isAdmin } from "./account.js";
import { apiRequest } from "./client.js";

export default {
  name: "HotelShell",
  data() {
    return {
      demo: import.meta.env.MODE === "pages",
      bookingCode: "",
      authenticated: hasSession(),
    };
  },
  computed: {
    isHome() {
      return this.$route.path === "/";
    },
  },
  watch: {
    "$route.fullPath"() {
      this.authenticated = hasSession();
    },
  },
  mounted() {
    window.addEventListener("storage", this.sessionChanged);
    window.addEventListener("hotel:unauthorized", this.onUnauthorized);
  },
  beforeUnmount() {
    window.removeEventListener("storage", this.sessionChanged);
    window.removeEventListener("hotel:unauthorized", this.onUnauthorized);
  },
  methods: {
    sessionChanged(event) {
      if (this.demo) return;
      if (event.key && !["hotel_token", "hotel_role"].includes(event.key)) return;
      this.authenticated = hasSession();
      if (this.$route.meta.requiresAuth || this.$route.path === "/login")
        window.location.reload();
    },
    onUnauthorized() {
      this.authenticated = false;
      if (this.$route.meta?.requiresAuth) this.$router.push("/login");
    },
    findBooking() {
      const code = this.bookingCode.trim();
      if (code) this.$router.push({ name: "booking", params: { code } });
    },
    signOut() {
      const token = getToken();
      const request = isAdmin() ? "Выход администратора" : "Выход менеджера";
      clearSession();
      if (token) {
        // Локальный сеанс уже завершён, в том числе при недоступности API.
        apiRequest(request, { token }).catch(() => {});
      }
      this.authenticated = false;
      this.$router.push("/");
    },
  },
};
</script>
