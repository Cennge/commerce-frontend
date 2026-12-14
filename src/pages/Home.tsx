import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { API_BASE, imageUrl, RestApiError, type RestResponse } from "../api/rest";
import type { SectionType } from "../entities/product/types";
import { useApp } from "../app/AppContext";

export default function Home() {
    const { handleError } = useApp();
    const [sections, setSections] = useState<SectionType[]>([]);

    useEffect(() => {
        fetch(`${API_BASE}/section?pageSize=50`)
            .then(r => r.json() as Promise<RestResponse<SectionType[]>>)
            .then(rest => setSections(rest.data))
            .catch(() => handleError(new RestApiError(0, "Network Error")));
    }, [handleError]);

    return (
        <>
            <h1>Каталог</h1>
            <div className="grid">
                {sections.map(s => (
                    <Link key={s.id} to={`/section/${s.slug}`} className="section-tile">
                        {imageUrl(s.imageUrl) && <img src={imageUrl(s.imageUrl)!} alt="" loading="lazy" />}
                        <strong>{s.title}</strong>
                        {s.description && <small>{s.description}</small>}
                    </Link>
                ))}
            </div>
        </>
    );
}
