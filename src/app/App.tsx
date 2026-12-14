import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { Link, Route, Routes } from "react-router-dom";
import { Auth, type AuthUser } from "../api/auth";
import { RestApiError } from "../api/rest";
import CartDao from "../entities/cart/CartDao";
import type { CartType } from "../entities/cart/types";
import { AppContext } from "./AppContext";
import Home from "../pages/Home";
import Section from "../pages/Section";
import Product from "../pages/Product";
import Cart from "../pages/Cart";

export default function App() {
    const [user, setUser] = useState<AuthUser | null>(Auth.getUser());
    const [cart, setCart] = useState<CartType | null>(null);
    const [message, setMessage] = useState<{ text: string; kind: "ok" | "error" } | null>(null);
    const [loginOpen, setLoginOpen] = useState(false);
    const [loginError, setLoginError] = useState<string | null>(null);

    const toastTimer = useRef<number | undefined>(undefined);
    const toast = useCallback((text: string, kind: "ok" | "error" = "ok") => {
        setMessage({ text, kind });
        window.clearTimeout(toastTimer.current);      // таймер попереднього повідомлення не має гасити нове
        toastTimer.current = window.setTimeout(() => setMessage(null), 5000);
    }, []);

    /** Єдина реакція на RestApiError: 401 -> вікно входу, інше -> повідомлення з кодом і поясненням */
    const handleError = useCallback((err: unknown) => {
        if (err instanceof RestApiError) {
            if (err.isAuthError) setLoginOpen(true);
            toast(err.getUserMessage(), "error");
        } else {
            toast("Невідома помилка", "error");
        }
    }, [toast]);

    // кошик користувача підтягується після входу
    useEffect(() => {
        if (user) CartDao.load().then(r => setCart(r.cart)).catch(handleError);
        else setCart(null);
    }, [user, handleError]);

    const submitLogin = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const form = new FormData(e.currentTarget);
        try {
            setUser(await Auth.login(String(form.get("login")), String(form.get("password"))));
            setLoginOpen(false);
            setLoginError(null);
        } catch (err) {
            setLoginError(err instanceof RestApiError ? err.getUserMessage() : "Помилка входу");
        }
    };

    const ctx = useMemo(() => ({
        user, cart, setCart, toast, handleError, openLogin: () => setLoginOpen(true),
    }), [user, cart, toast, handleError]);

    return (
        <AppContext.Provider value={ctx}>
            <header className="header">
                <Link to="/" className="logo">Магазин</Link>
                <nav>
                    <Link to="/section/gaming-joystick">Джойстики</Link>
                    <Link to="/cart" data-testid="cart-link">Кошик{cart && cart.itemsCount > 0 ? ` (${cart.itemsCount})` : ""}</Link>
                    {user
                        ? <button className="link-btn" onClick={() => { Auth.logout(); setUser(null); }}>Вийти ({user.login})</button>
                        : <button className="link-btn" onClick={() => setLoginOpen(true)}>Увійти</button>}
                </nav>
            </header>

            <main className="main">
                <Routes>
                    <Route path="/" element={<Home />} />
                    <Route path="/section/:slug" element={<Section />} />
                    <Route path="/product/:slug" element={<Product />} />
                    <Route path="/cart" element={<Cart />} />
                    <Route path="*" element={<p>Сторінку не знайдено. <Link to="/">На головну</Link></p>} />
                </Routes>
            </main>

            {message && <div className={"toast toast-" + message.kind} role="status" data-testid="toast">{message.text}</div>}

            {loginOpen && (
                <div className="modal-back" onClick={() => setLoginOpen(false)}>
                    <form className="modal" onClick={e => e.stopPropagation()} onSubmit={submitLogin}>
                        <h2>Вхід</h2>
                        <input name="login" placeholder="Логін" autoFocus required />
                        <input name="password" type="password" placeholder="Пароль" required />
                        {loginError && <p className="error">{loginError}</p>}
                        <button className="btn" type="submit">Увійти</button>
                    </form>
                </div>
            )}
        </AppContext.Provider>
    );
}
