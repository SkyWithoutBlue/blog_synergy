"use client";
import { useState, Suspense } from "react";
import { useRouter } from "next/navigation";

export function RegisterForm() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [hasError, setHasError] = useState<string | null>(null);

  async function onSubmit(formData: FormData) {
    setHasError(null);
    setIsLoading(true);
    const payload = {
      email: String(formData.get("email") ?? ""),
      password: String(formData.get("password") ?? ""),
      name: String(formData.get("name") ?? ""),
    };
    const res = await fetch("/api/register", { method: "POST", body: JSON.stringify(payload) });
    setIsLoading(false);
    if (!res.ok) { setHasError("Не удалось зарегистрировать"); return; }
    router.push("/login");
  }

  return (
    <form action={onSubmit} className="mx-auto max-w-sm space-y-4 p-6">
      <h1 className="text-xl font-semibold">Регистрация</h1>
      <input name="name" type="text" placeholder="Имя" className="w-full rounded border p-2" />
      <input name="email" type="email" required placeholder="Email" className="w-full rounded border p-2" />
      <input name="password" type="password" required placeholder="Пароль (мин 6)" className="w-full rounded border p-2" />
      {hasError ? <p className="text-sm text-red-600">{hasError}</p> : null}
      <button disabled={isLoading} className="w-full rounded bg-black px-4 py-2 text-white disabled:opacity-50">
        {isLoading ? "Загрузка..." : "Создать"}
      </button>
    </form>
  );
}

export default function Page() {
  return (
    <Suspense fallback={<div className="p-6">Loading…</div>}>
      <RegisterForm />
    </Suspense>
  );
}


