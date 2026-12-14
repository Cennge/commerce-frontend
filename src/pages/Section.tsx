import { useEffect, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { API_BASE, RestApiError, type RestPagination, type RestResponse } from "../api/rest";
import type { SectionType } from "../entities/product/types";
import ProductCard from "../entities/product/ProductCard";
import { useApp } from "../app/AppContext";

export default function Section() {
    const { slug } = useParams();
    const [params] = useSearchParams();
    const page = params.get("page") ?? "1";
    const { handleError } = useApp();
    const [section, setSection] = useState<SectionType | null>(null);
    const [pagination, setPagination] = useState<RestPagination | null>(null);
    const [notFound, setNotFound] = useState(false);

    useEffect(() => {
        setNotFound(false);
        fetch(`${API_BASE}/section/${encodeURIComponent(slug ?? "")}?page=${page}&pageSize=12`)
            .then(r => r.json() as Promise<RestResponse<SectionType | string>>)
            .then(rest => {
                if (!rest.status.isOk || typeof rest.data === "string") { setNotFound(true); return; }
                setSection(rest.data);
                setPagination(rest.meta.pagination ?? null);
            })
            .catch(() => handleError(new RestApiError(0, "Network Error")));
    }, [slug, page, handleError]);

    if (notFound) return <p>Розділ не знайдено. <Link to="/">До каталогу</Link></p>;
    if (!section) return <p>Завантаження...</p>;

    return (
        <>
            <nav className="crumbs"><Link to="/">Каталог</Link> › <span>{section.title}</span></nav>
            <h1>{section.title}</h1>
            {section.description && <p className="muted">{section.description}</p>}

            {section.children.length > 0 && (
                <div className="chips">
                    {section.children.map(c => <Link key={c.id} to={`/section/${c.slug}`}>{c.title}</Link>)}
                </div>
            )}

            {section.products.length === 0
                ? <p className="muted">У цьому розділі поки немає товарів.</p>
                : <div className="grid" data-testid="product-grid">
                    {section.products.map(p => <ProductCard key={p.id} product={p} />)}
                </div>}

            {pagination && pagination.totalPages > 1 && (
                <div className="pager">
                    {Array.from({ length: pagination.totalPages }, (_, i) => i + 1).map(n =>
                        n === pagination.page
                            ? <span key={n} aria-current="page">{n}</span>
                            : <Link key={n} to={`?page=${n}`}>{n}</Link>)}
                </div>
            )}
        </>
    );
}
