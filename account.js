const prefix = import.meta.env.MODE === "pages" ? "proekt2." : "";
function storage() {
  return import.meta.env.MODE === "pages" ? sessionStorage : localStorage;
}

export function hasSession() {
  return Boolean(getToken());
}

export function getToken() {
  try {
    return storage().getItem(prefix + "hotel_token");
  } catch {
    return null;
  }
}

export function getRole() {
  return (hasSession() && storage().getItem(prefix + "hotel_role")) || "manager";
}

export function isAdmin() {
  return getRole() === "admin";
}

export function saveSession(token, role = "manager") {
  if (typeof token !== "string" || !token.trim()) throw new Error("Сервер не вернул токен авторизации");
  try {
    storage().setItem(prefix + "hotel_role", role);
    storage().setItem(prefix + "hotel_token", token.trim());
  } catch {
    throw new Error("Для входа разрешите сайту сохранять данные в браузере.");
  }
}

export function clearSession() {
  storage().removeItem(prefix + "hotel_token");
  storage().removeItem(prefix + "hotel_role");
}

