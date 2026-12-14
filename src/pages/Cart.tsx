import { useCallback, useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { imageUrl } from "../api/rest";
import { Auth } from "../api/auth";
import CartDao from "../entities/cart/CartDao";
import type { CartLoadResult, CartType } from "../entities/cart/types";
import { useApp } from "../app/AppContext";
import { money, plural } from "../shared";

/** Останні 5 замовлень/скасувань; порожні скасовані кошики не показуємо */
async function loadHistory(): Promise<CartType[]> {
    return (await CartDao.history()).filter(h => h.itemsCount > 0).slice(0, 5);
}

/**
 * /cart - кошик. Перехід /cart?buy означає початок оформлення (ніби натиснуто
 * «Придбати»): бекенд повертає meta.parameters.checkoutStarted / checkoutReady.
 */
export default function Cart() {
    const [params] = useSearchParams();
    const buy = params.has("buy");
    const { user, cart, setCart, toast, handleError } = useApp();
    const [info, setInfo] = useState<CartLoadResult | null>(null);
    const [history, setHistory] = useState<CartType[]>([]);
    const [ordered, setOrdered] = useState<CartType | null>(null);
    const [loading, setLoading] = useState(true);

    const load = useCallback(async () => {
        setLoading(true);
        try {
            const res = await CartDao.load(buy);
            setInfo(res);
            setCart(res.cart);
            setHistory(await loadHistory());
        } catch (err) {
            handleError(err);
        } finally {
            setLoading(false);
        }
    }, [buy, user, setCart, handleError]);

    useEffect(() => { setOrdered(null); void load(); }, [load]);

    const run = async (action: () => Promise<CartType | null>) => {
        try {
            setCart(await action());
        } catch (err) {
            handleError(err);
        }
    };

    const checkout = async () => {
        try {
            const order = await CartDao.checkout();
            setOrdered(order);
            setCart(null);
            setHistory(await loadHistory());
            toast("Замовлення оформлено");
        } catch (err) {
            handleError(err);
        }
    };

    if (!Auth.getToken()) {
        return <><h1>Кошик</h1><p className="muted">Увійдіть в обліковий запис, щоб побачити кошик.</p></>;
    }
    if (loading && !cart) return <p>Завантаження...</p>;

    const items = cart?.items ?? [];
    return (
        <>
            <h1>Кошик</h1>

            {info?.checkoutStarted && !ordered && (
                <div className={"banner " + (info.checkoutReady ? "banner-ok" : "banner-warn")} data-testid="checkout-banner">
                    {info.checkoutReady
                        ? "Оформлення розпочато. Перевірте позиції та підтвердіть замовлення."
                        : "Оформлення розпочато, але кошик порожній: додайте товари з каталогу."}
                </div>
            )}

            {ordered && (
                <div className="banner banner-ok" data-testid="ordered">
                    Замовлення оформлено на суму {money(ordered.total)} ({ordered.itemsCount} {plural(ordered.itemsCount, "товар", "товари", "товарів")}).
                </div>
            )}

            {items.length === 0 ? (
                <p className="muted">Кошик порожній. <Link to="/">До каталогу</Link></p>
            ) : (
                <>
                    <div className="cart-list">
                        {items.map(it => (
                            <div key={it.id} className="cart-row" data-testid="cart-row">
                                {imageUrl(it.imageUrl) && <img src={imageUrl(it.imageUrl)!} alt="" />}
                                <span className="cart-title">
                                    {it.product?.title ?? it.title}
                                    {it.productVersion?.titleAddon && <em> {it.productVersion.titleAddon}</em>}
                                </span>
                                <span className="qty">
                                    <button className="btn btn-sm" onClick={() => run(() => CartDao.changeQuantity(it.id, -1))}
                                            disabled={it.quantity <= 1}>−</button>
                                    <b>{it.quantity}</b>
                                    <button className="btn btn-sm" onClick={() => run(() => CartDao.changeQuantity(it.id, 1))}>+</button>
                                </span>
                                <span className="price">{money(it.total)}</span>
                                <button className="btn btn-sm btn-muted" title="Видалити" onClick={() => run(() => CartDao.removeItem(it.id))}>✕</button>
                            </div>
                        ))}
                    </div>
                    <div className="cart-total">
                        <span>Разом: <b>{money(cart?.total ?? 0)}</b></span>
                        <button className="btn" onClick={checkout} data-testid="checkout">Оформити замовлення</button>
                    </div>
                </>
            )}

            {history.length > 0 && (
                <>
                    <h2>Історія замовлень</h2>
                    <ul className="history">
                        {history.map(h => (
                            <li key={h.id}>
                                <code>{h.id.slice(0, 8)}</code> — {h.state === "ordered" ? "оформлено" : "скасовано"},
                                {" "}{h.itemsCount} {plural(h.itemsCount, "товар", "товари", "товарів")}, {money(h.total)}
                            </li>
                        ))}
                    </ul>
                </>
            )}
        </>
    );
}
