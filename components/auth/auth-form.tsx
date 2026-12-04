"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { House } from "lucide-react";
import { signIn, signUp } from "@/actions/auth";
import { Button } from "@/components/ui/button";

type Props = { mode: "login" | "register"; next: string };

export function AuthForm({ mode, next }: Props) {
    const router = useRouter();
    const [error, setError] = useState<string | null>(null);
    const [info, setInfo] = useState<string | null>(null);
    const [pending, startTransition] = useTransition();
    const isLogin = mode === "login";

    function onSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        const formData = new FormData(e.currentTarget);
        setError(null);
        setInfo(null);
        startTransition(async () => {
            const result = isLogin
                ? await signIn(formData)
                : await signUp(formData);
            if (!result.success) {
                setError(
                    result.error ?? "Something went wrong. Please try again.",
                );
                return;
            }
            if ("needsConfirmation" in result && result.needsConfirmation) {
                setInfo(
                    "Check your email to confirm your account, then sign in.",
                );
                return;
            }
            router.replace(isLogin ? next : "/dashboard");
            router.refresh();
        });
    }

    return (
        <main className="flex min-h-screen items-center justify-center px-5 py-10">
            <div className="panel w-full max-w-sm p-7">
                <div className="flex items-center gap-2.5 text-xl font-bold tracking-[-.05em]">
                    <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                        <House size={18} strokeWidth={2.4} />
                    </span>
                    havenly<span className="text-primary">.</span>
                </div>
                <h1 className="mt-6 text-2xl font-semibold tracking-[-.04em]">
                    {isLogin ? "Welcome back" : "Create your account"}
                </h1>
                <p className="mt-1.5 text-[13px] text-muted-foreground">
                    {isLogin
                        ? "Sign in to manage your properties."
                        : "Start managing your properties."}
                </p>
                <form onSubmit={onSubmit} className="mt-6 flex flex-col gap-4">
                    <label className="flex flex-col gap-1.5">
                        <span className="label">Email</span>
                        <input
                            className="field"
                            name="email"
                            type="email"
                            autoComplete="email"
                            required
                        />
                    </label>
                    <label className="flex flex-col gap-1.5">
                        <span className="label">Password</span>
                        <input
                            className="field"
                            name="password"
                            type="password"
                            autoComplete={
                                isLogin ? "current-password" : "new-password"
                            }
                            minLength={isLogin ? undefined : 8}
                            required
                        />
                    </label>
                    {!isLogin && (
                        <label className="flex flex-col gap-1.5">
                            <span className="label">Confirm password</span>
                            <input
                                className="field"
                                name="confirm_password"
                                type="password"
                                autoComplete="new-password"
                                required
                            />
                        </label>
                    )}
                    {error && (
                        <p role="alert" className="text-sm text-destructive">
                            {error}
                        </p>
                    )}
                    {info && (
                        <p role="status" className="text-sm text-primary">
                            {info}
                        </p>
                    )}
                    <Button type="submit" className="h-10" disabled={pending}>
                        {pending
                            ? "Please wait…"
                            : isLogin
                              ? "Sign in"
                              : "Create account"}
                    </Button>
                </form>
                <p className="mt-5 text-center text-[13px] text-muted-foreground">
                    {isLogin ? (
                        <>
                            No account yet?{" "}
                            <Link
                                href="/register"
                                className="font-semibold text-primary"
                            >
                                Create one
                            </Link>
                        </>
                    ) : (
                        <>
                            Already registered?{" "}
                            <Link
                                href="/login"
                                className="font-semibold text-primary"
                            >
                                Sign in
                            </Link>
                        </>
                    )}
                </p>
            </div>
        </main>
    );
}
