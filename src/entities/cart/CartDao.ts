import { API_BASE, RestApiError, type RestResponse } from "../../api/rest";
import { Auth } from "../../api/auth";
import type { CartLoadResult, CartType } from "./types";

/**
 * Д.З. Перевести усі методи CartDao, пов'язані з обміном даними з бекендом,
 * на роботу з #requestApi. Реалізувати реакцію на помилки, що приходять по RestResponse.
 *
 * Уся робота з мережею зосереджена в одному приватному методі #requestApi:
 * він додає токен, розбирає RestResponse і перетворює будь-яку помилку
 * (HTTP-статус, status.isOk = false, обрив мережі) на RestApiError.
 * Публічні методи лише формують запит, а реагує на помилку інтерфейс
 * (див. App.tsx: toast із RestApiError.getUserMessage(), 401 -> вікно входу).
 */
export default class CartDao {
    static async #requestApi<T>(query: string = "", init: RequestInit = {}, path: string = ""): Promise<RestResponse<T>> {
        const headers = new Headers(init.headers);
        const token = Auth.getToken();
        if (token) headers.set("Authorization", "Bearer " + token);

        let response: Response;
        try {
            response = await fetch(`${API_BASE}/cart${path}${query}`, { ...init, headers });
        } catch {
            throw new RestApiError(0, "Network Error");           // бекенд недоступний
        }

        let rest: RestResponse<T> | null = null;
        try {
            rest = (await response.json()) as RestResponse<T>;
        } catch {
            /* тіло не є JSON */
        }

        if (!rest?.status) {                                      // відповідь не за стандартом RestResponse
            throw new RestApiError(response.status, response.statusText || "Bad Response");
        }
        if (!rest.status.isOk || !response.ok) {                  // помилка, описана в RestResponse
            throw new RestApiError(rest.status.code, rest.status.message,
                typeof rest.data === "string" ? rest.data : undefined);
        }
        return rest;
    }

    /** Відкритий кошик. З buy = true: GET /cart?buy - перехід до кошика з початком оформлення */
    static async load(buy: boolean = false): Promise<CartLoadResult> {
        const rest = await CartDao.#requestApi<CartType | null>(buy ? "?buy" : "");
        const params = rest.meta.parameters ?? {};
        return {
            cart: rest.data ?? null,
            checkoutStarted: params["checkoutStarted"] === true,
            checkoutReady: params["checkoutReady"] === true,
            confirmUrl: rest.meta.links?.["confirm"] ?? null,
        };
    }

    /** POST /cart?pvid=... - додати товар (id версії або id товару без версій) */
    static async addItem(pvid: string): Promise<CartType> {
        return (await CartDao.#requestApi<CartType>(`?pvid=${encodeURIComponent(pvid)}`, { method: "POST" })).data;
    }

    /** PATCH /cart?ciid=...&delta=+1|-1 - змінити кількість */
    static async changeQuantity(ciid: string, delta: 1 | -1): Promise<CartType> {
        const d = delta > 0 ? "%2B1" : "-1";
        return (await CartDao.#requestApi<CartType>(`?ciid=${encodeURIComponent(ciid)}&delta=${d}`, { method: "PATCH" })).data;
    }

    /** DELETE /cart?ciid=... - видалити позицію */
    static async removeItem(ciid: string): Promise<CartType | null> {
        return (await CartDao.#requestApi<CartType | null>(`?ciid=${encodeURIComponent(ciid)}`, { method: "DELETE" })).data;
    }

    /** POST /cart/checkout - оформити замовлення */
    static async checkout(): Promise<CartType> {
        return (await CartDao.#requestApi<CartType>("", { method: "POST" }, "/checkout")).data;
    }

    /** GET /cart/history - закриті кошики (замовлені та скасовані) */
    static async history(): Promise<CartType[]> {
        return (await CartDao.#requestApi<CartType[]>("", {}, "/history")).data ?? [];
    }
}
