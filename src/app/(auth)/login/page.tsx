"use client";
import { useState, Suspense } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";

export function LoginForm() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [hasError, setHasError] = useState<string | null>(null);

  async function onSubmit(formData: FormData) {
    setHasError(null);
    setIsLoading(true);
    const email = String(formData.get("email") ?? "");
    const password = String(formData.get("password") ?? "");
    const res = await signIn("credentials", { email, password, redirect: false });
    setIsLoading(false);
    if (!res || res.error) { setHasError("Неверные учетные данные"); return; }
    router.push("/");
  }

  return (
    <form action={onSubmit} className="mx-auto max-w-sm space-y-4 p-6">
      <h1 className="text-xl font-semibold">Вход</h1>
      <input name="email" type="email" required placeholder="Email" className="w-full rounded border p-2" />
      <input name="password" type="password" required placeholder="Пароль" className="w-full rounded border p-2" />
      {hasError ? <p className="text-sm text-red-600">{hasError}</p> : null}
      <button disabled={isLoading} className="w-full rounded bg-black px-4 py-2 text-white disabled:opacity-50">
        {isLoading ? "Загрузка..." : "Войти"}
      </button>
    </form>
  );
}

export default function Page() {
  return (
    <Suspense fallback={<div className="p-6">Loading…</div>}>
      <LoginForm />
    </Suspense>
  );
}


