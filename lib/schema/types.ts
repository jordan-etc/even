export type JsonLdValue = string | number | boolean | JsonLdNode | JsonLdValue[] | undefined;
export interface JsonLdNode { [key: string]: JsonLdValue }
