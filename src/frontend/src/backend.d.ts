import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface Category {
    id: bigint;
    name: string;
    slug: string;
}
export interface Article {
    id: bigint;
    categories: Array<string>;
    coverImageUrl: string;
    title: string;
    isPublished: boolean;
    body: string;
    createdAt: bigint;
    slug: string;
    tags: Array<string>;
    author: string;
    summary: string;
    updatedAt: bigint;
}
export interface backendInterface {
    createArticle(title: string, slug: string, summary: string, body: string, categories: Array<string>, tags: Array<string>, coverImageUrl: string, author: string, isPublished: boolean, createdAt: bigint): Promise<Article>;
    createCategory(name: string, slug: string): Promise<Category>;
    deleteArticle(id: bigint): Promise<void>;
    deleteCategory(id: bigint): Promise<void>;
    getAllArticles(): Promise<Array<Article>>;
    getAllCategories(): Promise<Array<Category>>;
    getArticleById(id: bigint): Promise<Article | null>;
    getArticleBySlug(slug: string): Promise<Article | null>;
    getArticlesByCategory(category: string): Promise<Array<Article>>;
    getArticlesByTag(tag: string): Promise<Array<Article>>;
    getCategoryById(id: bigint): Promise<Category | null>;
    getPublishedArticles(): Promise<Array<Article>>;
    initializeSampleData(): Promise<void>;
    searchArticles(searchTerm: string): Promise<Array<Article>>;
    togglePublishArticle(id: bigint): Promise<Article>;
    updateArticle(id: bigint, title: string, slug: string, summary: string, body: string, categories: Array<string>, tags: Array<string>, coverImageUrl: string, author: string, isPublished: boolean, updatedAt: bigint): Promise<Article>;
    updateCategory(id: bigint, name: string, slug: string): Promise<Category>;
}
