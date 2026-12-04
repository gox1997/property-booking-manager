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
    searchParams: Promise<{ next?: string | string[] }>;
}) {
    const { next } = await searchParams;
    return <AuthForm mode="login" next={safeNext(next)} />;
}
