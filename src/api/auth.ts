import { API_BASE, RestApiError, type RestResponse } from "./rest";

const TOKEN_KEY = "token-231";
const USER_KEY = "user-231";

export interface AuthUser {
    id: string;
    name: string;
    login: string;
}

export const Auth = {
    getToken: (): string | null => window.localStorage.getItem(TOKEN_KEY),

    getUser: (): AuthUser | null => {
        try {
            return JSON.parse(window.localStorage.getItem(USER_KEY) ?? "null");
        } catch {
            return null;
        }
    },

    logout: (): void => {
        window.localStorage.removeItem(TOKEN_KEY);
        window.localStorage.removeItem(USER_KEY);
    },

    /** GET /user з Authorization: Basic base64(login:password) -> токен */
    async login(login: string, password: string): Promise<AuthUser> {
        let response: Response;
        try {
            response = await fetch(`${API_BASE}/user`, {
                headers: { Authorization: "Basic " + btoa(unescape(encodeURIComponent(`${login}:${password}`))) },
            });
        } catch {
            throw new RestApiError(0, "Network Error");
        }
        const rest = (await response.json()) as RestResponse<{ token: string; user: AuthUser } | string>;
        if (!rest.status.isOk || typeof rest.data === "string") {
            throw new RestApiError(rest.status.code, rest.status.message,
                typeof rest.data === "string" ? rest.data : undefined);
        }
        window.localStorage.setItem(TOKEN_KEY, rest.data.token);
        window.localStorage.setItem(USER_KEY, JSON.stringify(rest.data.user));
        return rest.data.user;
    },
};
