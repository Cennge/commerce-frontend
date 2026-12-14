import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { API_BASE, imageUrl, RestApiError, type RestResponse } from "../api/rest";
import type { ProductType } from "../entities/product/types";
import CartDao from "../entities/cart/CartDao";
import { useApp } from "../app/AppContext";
import { money } from "../shared";

export default function Product() {
    const { slug } = useParams();
    const { setCart, toast, handleError } = useApp();
    const [product, setProduct] = useState<ProductType | null>(null);
    const [notFound, setNotFound] = useState(false);

    useEffect(() => {
        fetch(`${API_BASE}/product/${encodeURIComponent(slug ?? "")}`)
            .then(r => r.json() as Promise<RestResponse<ProductType | string>>)
            .then(rest => {
                if (!rest.status.isOk || typeof rest.data === "string") setNotFound(true);
                else setProduct(rest.data);
            })
            .catch(() => handleError(new RestApiError(0, "Network Error")));
    }, [slug, handleError]);

    if (notFound) return <p>Товар не знайдено. <Link to="/">До каталогу</Link></p>;
    if (!product) return <p>Завантаження...</p>;

    const buy = async (id: string, label: string) => {
        try {
            setCart(await CartDao.addItem(id));
            toast(`Додано до кошика: ${label}`);
        } catch (err) {
            handleError(err);
        }
    };

    // товар без версій купується як є
    const rows = product.versions.length > 0
        ? product.versions.map(v => ({
            id: v.id, label: `${product.title} ${v.titleAddon ?? ""}`.trim(), price: v.price, stock: v.stock,
            image: v.imageUrl ?? product.imageUrl }))
        : [{ id: product.id, label: product.title, price: product.price, stock: product.stock, image: product.imageUrl }];

    return (
        <>
            <h1>{product.title}</h1>
            {product.description && <p className="muted">{product.description}</p>}
            <div className="versions">
                {rows.map(r => (
                    <div key={r.id} className="version-row">
                        {imageUrl(r.image) && <img src={imageUrl(r.image)!} alt="" />}
                        <span className="version-title">{r.label}</span>
                        <span className="price">{money(r.price)}</span>
                        <button className="btn" disabled={r.stock === 0} onClick={() => buy(r.id, r.label)}>
                            {r.stock === 0 ? "Немає в наявності" : "Придбати"}
                        </button>
                    </div>
                ))}
            </div>
        </>
    );
}
