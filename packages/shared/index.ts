export type Brand<K, T> = K & { readonly __brand: T };

export type UserId = Brand<string, "UserId">;
