/** Базова адреса бекенда (змінюється через VITE_API_BASE) */
export const API_BASE: string = import.meta.env.VITE_API_BASE ?? "http://localhost:8080/java-webapp";

/** Стандартна обгортка відповіді бекенда: RestResponse { status, meta, data } */
export interface RestStatus {
    isOk: boolean;
    code: number;
    message: string;
}

export interface RestPagination {
    page: number;
    pageSize: number;
    totalPages: number;
    totalItems: number;
}

export interface RestMeta {
    serviceName?: string;
    links?: Record<string, string> | null;
    parameters?: Record<string, unknown> | null;
    pagination?: RestPagination | null;
}

export interface RestResponse<T> {
    status: RestStatus;
    meta: RestMeta;
    data: T;
}

/**
 * Помилка, що прийшла від бекенда (status.isOk = false або HTTP-помилка)
 * або виникла в мережі (code = 0). Інтерфейс реагує на неї через getUserMessage().
 */
export class RestApiError extends Error {
    readonly code: number;
    readonly statusMessage: string;
    readonly detail?: string;

    constructor(code: number, statusMessage: string, detail?: string) {
        super(detail ? `${statusMessage}: ${detail}` : statusMessage);
        this.name = "RestApiError";
        this.code = code;
        this.statusMessage = statusMessage;
        this.detail = detail;
    }

    /** 401/44x - потрібна автентифікація */
    get isAuthError(): boolean {
        return this.code === 401 || (this.code >= 440 && this.code <= 449);
    }

    getUserMessage(): string {
        if (this.code === 0) return "Немає зв'язку з сервером. Перевірте, чи запущено бекенд.";
        if (this.isAuthError) return "Потрібно увійти в обліковий запис.";
        const text = this.detail ? `${this.statusMessage} — ${this.detail}` : this.statusMessage;
        return `[${this.code}] ${text}`;
    }
}

/** URL зображення: бекенд віддає або повне посилання, або ім'я файлу зі сховища */
export function imageUrl(value?: string | null): string | null {
    if (!value) return null;
    return /^https?:\/\//.test(value) ? value : `${API_BASE}/storage/${value}`;
}
