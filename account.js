export function hasSession() {
  return Boolean(getToken());
}

export function getToken() {
  try {
    return localStorage.getItem("hotel_token");
  } catch {
    return null;
  }
}

export function getRole() {
  return (hasSession() && localStorage.getItem("hotel_role")) || "manager";
}

export function isAdmin() {
  return getRole() === "admin";
}

export function saveSession(token, role = "manager") {
  if (typeof token !== "string" || !token.trim()) throw new Error("Сервер не вернул токен авторизации");
  try {
    localStorage.setItem("hotel_role", role);
    localStorage.setItem("hotel_token", token.trim());
  } catch {
    throw new Error("Для входа разрешите сайту сохранять данные в браузере.");
  }
}

export function clearSession() {
  localStorage.removeItem("hotel_token");
  localStorage.removeItem("hotel_role");
}

