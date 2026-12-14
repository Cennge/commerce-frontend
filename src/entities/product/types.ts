export interface ProductVersionType {
    id: string;
    productId: string;
    titleAddon: string | null;
    slugAddon: string | null;
    imageUrl: string | null;
    price: number;
    stock: number;
}

export interface ProductType {
    id: string;
    sectionId: string;
    title: string;
    description: string | null;
    slug: string;
    imageUrl: string | null;
    price: number;
    stock: number;
    versions: ProductVersionType[];
}

export interface SectionType {
    id: string;
    parentId: string | null;
    title: string;
    description: string | null;
    slug: string;
    imageUrl: string | null;
    products: ProductType[];
    children: SectionType[];
}
