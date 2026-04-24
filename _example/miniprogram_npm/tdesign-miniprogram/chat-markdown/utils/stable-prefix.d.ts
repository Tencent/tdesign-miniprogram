export declare function findStableCut(markdown: string): number;
export interface StableLexResult<T> {
    prefix: T[];
    tail: T[];
}
export default class StablePrefixLexer<T = any> {
    private cache;
    reset(): void;
    lexSplit(markdown: string, key: string, lex: (source: string) => T[]): StableLexResult<T> | null;
}
