import { AuthForm } from "@/components/auth/auth-form";
import { safeNext } from "@/lib/helpers/safe-next";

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
            ? error === "oauth_start_failed"
                ? "Google sign-in could not be started. Please try again."
                : "Sign-in could not be completed. Please try again."
            : undefined;

    return (
        <AuthForm
            mode="login"
            next={safeNext(next)}
            oauthError={oauthError}
        />
    );
}
