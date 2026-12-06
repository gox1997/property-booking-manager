import { AuthForm } from "@/components/auth/auth-form";

/** Only allow same-site relative paths, never //host or absolute URLs. */
function safeNext(value: string | string[] | undefined): string {
    return typeof value === "string" &&
        value.startsWith("/") &&
        !value.startsWith("//")
        ? value
        : "/dashboard";
}

export default async function LoginPage({
    searchParams,
}: {
    searchParams: Promise<{
        next?: string | string[];
        error?: string | string[];
    }>;
}) {
    const { next, error } = await searchParams;
    const oauthError =
        typeof error === "string" && error.trim()
            ? `Google sign-in failed (${error.trim().slice(0, 160)}). Please try again.`
            : undefined;

    return (
        <AuthForm
            mode="login"
            next={safeNext(next)}
            oauthError={oauthError}
        />
    );
}
