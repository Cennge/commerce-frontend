# Commerce frontend

Фронтенд інтернет-магазину (React + TypeScript + Vite) для REST-бекенда `java-webapp`
(Jakarta Servlet, Tomcat, MySQL): https://github.com/Cennge/java-webapp-jsp

## Домашні завдання

1. **Картки товарів** (`/section/gaming-joystick`): якщо у товару лише одна версія, лишається кнопка
   «Придбати»; якщо версій декілька, виводиться їх кількість («3 версії»), кнопки немає.
   Код: `src/entities/product/ProductCard.tsx`.
2. **`CartDao` через `#requestApi`**: усі методи, пов'язані з обміном даними з бекендом, працюють через
   один приватний метод `static async #requestApi()`. Він додає токен, розбирає `RestResponse` і будь-яку
   помилку (HTTP-статус, `status.isOk = false`, обрив мережі) перетворює на `RestApiError`; інтерфейс
   реагує на неї єдиним `handleError` (повідомлення з кодом і поясненням, 401 відкриває вікно входу).
   Код: `src/entities/cart/CartDao.ts`, `src/api/rest.ts`, `src/app/App.tsx`.

Також реалізовано перехід `/cart?buy` (початок оформлення, відповідає `GET /cart?buy` бекенда:
`meta.parameters.checkoutStarted / checkoutReady`).

## Запуск

```
npm install
npm run dev        # http://localhost:5173
```

Бекенд очікується на `http://localhost:8080/java-webapp` (змінюється через `VITE_API_BASE`).
Тестовий користувач: `buyer2` / `Secret123`.

## Скриншоти

`screenshots/`: `01` картки (3 версії без кнопки / одна версія з кнопкою), `02` помилка 401,
`03` товар додано, `04` `/cart?buy`, `05` помилка `RestResponse` (404), `06` `/cart?buy` з порожнім кошиком,
`07` мережева помилка, `08` оформлення замовлення.
