import { createApp } from "vue";
import { createRouter, createWebHistory, createWebHashHistory } from "vue-router";
import App from "./HotelShell.vue";
import HomeView from "./Welcome.vue";
import CategoriesView from "./RoomList.vue";
import BookingCreateView from "./NewRequest.vue";
import BookingView from "./RequestStatus.vue";
import LoginView from "./Access.vue";
import ManageView from "./Workspace.vue";
import AddManagerView from "./TeamForm.vue";
import AddPriceView from "./RateForm.vue";
import CategoryView from "./RoomInfo.vue";
import NotFoundView from "./MissingPage.vue";
import { hasSession, isAdmin } from "./account.js";
import "./site.css";

const routes = [
  { path: "/", component: HomeView },
  { path: "/categories", component: CategoriesView },
  { path: "/category/:id", name: "category", component: CategoryView },
  { path: "/add-booking", component: BookingCreateView },
  { path: "/booking/:code?", name: "booking", component: BookingView },
  { path: "/login", component: LoginView },
  { path: "/manage", component: ManageView, meta: { requiresAuth: true } },
  {
    path: "/add-manager",
    component: AddManagerView,
    meta: { requiresAuth: true, requiresAdmin: true },
  },
  { path: "/add-price", component: AddPriceView, meta: { requiresAuth: true, requiresAdmin: true } },
  { path: "/:pathMatch(.*)*", component: NotFoundView },
];

const router = createRouter({
  history: import.meta.env.MODE === "pages"
    ? createWebHashHistory(import.meta.env.BASE_URL)
    : createWebHistory(import.meta.env.BASE_URL),
  routes,
  scrollBehavior: () => ({ top: 0 }),
});

router.beforeEach((to) => {
  const signedIn = hasSession();
  if (to.meta.requiresAuth && !signedIn) return "/login";
  if (to.meta.requiresAdmin && !isAdmin()) return "/manage";
  if (to.path === "/login" && signedIn) return "/manage";
});

createApp(App).use(router).mount("#app");
