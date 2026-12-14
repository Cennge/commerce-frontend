import type { ProductType, ProductVersionType } from "../product/types";

export interface CartItemType {
    id: string;
    productId: string;
    productVersionId: string | null;
    quantity: number;
    price: number;
    total: number;
    title?: string;
    imageUrl?: string | null;
    product?: ProductType | null;
    productVersion?: ProductVersionType | null;
}

export interface CartType {
    id: string;
    state: "open" | "ordered" | "dropped" | string;
    items: CartItemType[];
    total: number;
    itemsCount: number;
}

/** Результат GET /cart: кошик (або null) та ознаки початку оформлення (?buy) */
export interface CartLoadResult {
    cart: CartType | null;
    checkoutStarted: boolean;
    checkoutReady: boolean;
    confirmUrl: string | null;
}
