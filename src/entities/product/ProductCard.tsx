import { Link, useNavigate } from "react-router-dom";
import { useApp } from "../../app/AppContext";
import CartDao from "../cart/CartDao";
import { imageUrl } from "../../api/rest";
import { money, plural } from "../../shared";
import type { ProductType } from "./types";

/**
 * Д.З. Оновити картки товарів (/section/gaming-joystick):
 * якщо у товара лише одна версія, то залишити кнопку "придбати";
 * якщо версій декілька, то виводити їх кількість, кнопку не виводити.
 */
export default function ProductCard({ product }: { product: ProductType }) {
    const { cart, setCart, toast, handleError } = useApp();
    const navigate = useNavigate();

    const versionsCount = product.versions.length;
    const hasManyVersions = versionsCount > 1;
    // id для кошика: єдина версія або (якщо версій немає) сам товар
    const buyId = versionsCount === 1 ? product.versions[0].id : product.id;
    const stock = versionsCount === 1 ? product.versions[0].stock : product.stock;
    const price = versionsCount === 1 ? product.versions[0].price : product.price;
    const image = imageUrl(product.versions[0]?.imageUrl ?? product.imageUrl);
    const inCart = cart?.items.some(i => i.productId === product.id) ?? false;

    const buy = async () => {
        try {
            setCart(await CartDao.addItem(buyId));
            toast(`Додано до кошика: ${product.title}`);
        } catch (err) {
            handleError(err);
        }
    };

    return (
        <article className="card" data-testid="product-card">
            <Link to={`/product/${product.slug}`} className="card-link">
                {image ? <img src={image} alt="" loading="lazy" /> : <div className="card-noimg">без фото</div>}
                <h3>{product.title}</h3>
            </Link>
            <div className="card-footer">
                {hasManyVersions ? (
                    // кілька версій: лише їх кількість, без кнопки
                    <Link to={`/product/${product.slug}`} className="versions-count" data-testid="versions-count">
                        {versionsCount} {plural(versionsCount, "версія", "версії", "версій")}
                    </Link>
                ) : stock === 0 ? (
                    <button className="btn btn-muted" disabled>Немає в наявності</button>
                ) : inCart ? (
                    <button className="btn btn-ok" onClick={() => navigate("/cart?buy")}>Оформити</button>
                ) : (
                    <button className="btn" onClick={buy} data-testid="buy">Придбати</button>
                )}
                <span className="price">{hasManyVersions ? "від " : ""}{money(
                    hasManyVersions ? Math.min(...product.versions.map(v => v.price)) : price)}</span>
            </div>
        </article>
    );
}
