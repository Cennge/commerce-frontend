import { createContext, useContext } from "react";
import type { CartType } from "../entities/cart/types";
import type { AuthUser } from "../api/auth";

export interface AppContextType {
    user: AuthUser | null;
    cart: CartType | null;
    setCart: (cart: CartType | null) => void;
    /** Показати повідомлення користувачу */
    toast: (message: string, kind?: "ok" | "error") => void;
    /** Єдина реакція інтерфейсу на помилку RestResponse / мережі */
    handleError: (err: unknown) => void;
    openLogin: () => void;
}

export const AppContext = createContext<AppContextType>(null!);
export const useApp = () => useContext(AppContext);
