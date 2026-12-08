const FALLBACK_PATH = "/dashboard";
const BASE_ORIGIN = "https://promanage.invalid";

export function safeNext(value: unknown): string {
    if (
        typeof value !== "string" ||
        !value.startsWith("/") ||
        value.startsWith("//") ||
        value.includes("\\") ||
        /[\u0000-\u001f\u007f]/.test(value)
    ) {
        return FALLBACK_PATH;
    }

    try {
        const parsed = new URL(value, BASE_ORIGIN);
        if (
            parsed.origin !== BASE_ORIGIN ||
            parsed.pathname.startsWith("//") ||
            /%2f|%5c/i.test(parsed.pathname)
        ) {
            return FALLBACK_PATH;
        }
        return `${parsed.pathname}${parsed.search}${parsed.hash}`;
    } catch {
        return FALLBACK_PATH;
    }
}
