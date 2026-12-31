type Nullable<T> = T | null | undefined
declare function KtSingleton<T>(): T & (abstract new() => any);
export declare function catalogJson(): string;
export declare function mapJson(): string;
export declare function routeOf(x1: number, y1: number, x2: number, y2: number): Float64Array;
export declare function noiseAt(x: number, y: number, size: number, s: number): number;
export declare function precoTurbinar(arma: string, nivel: number): string;
export declare class LocalWorld {
    constructor(id: string, name: string, nowMs: number, seed: number);
    loadNumber(k: string, v: number): void;
    loadText(k: string, v: string): void;
    start(): void;
    command(cmd: string): void;
    tick(dt: number, nowMs: number): void;
    snapshot(dt: number): string;
    act(action: string, arg: string, arg2: string): string;
    profileJson(): string;
    save(): string;
}
export declare namespace LocalWorld {
    /** @deprecated $metadata$ is used for internal purposes, please don't use it in your code, because it can be removed at any moment */
    namespace $metadata$ {
        const constructor: abstract new () => LocalWorld;
    }
}