"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { POST_VISIBILITY } from "@/lib/visibility";

export default function NewPostPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [hasError, setHasError] = useState<string | null>(null);

  async function onSubmit(formData: FormData) {
    setHasError(null);
    setIsLoading(true);
    const res = await fetch("/api/posts", {
      method: "POST",
      body: JSON.stringify({
        title: String(formData.get("title") ?? ""),
        content: String(formData.get("content") ?? ""),
        visibility: String(formData.get("visibility") ?? POST_VISIBILITY.public),
        tags: String(formData.get("tags") ?? "").split(",").map(s => s.trim()).filter(Boolean),
      }),
    });
    setIsLoading(false);
    if (!res.ok) { setHasError("Не удалось создать пост"); return; }
    const json = await res.json();
    router.push(`/posts/${json.id}`);
  }

  return (
    <form action={onSubmit} className="mx-auto max-w-2xl space-y-4 p-6">
      <h1 className="text-xl font-semibold">Новый пост</h1>
      <input name="title" required placeholder="Заголовок" className="w-full rounded border p-2" />
      <textarea name="content" required placeholder="Текст" rows={8} className="w-full rounded border p-2" />
      <select name="visibility" className="w-full rounded border p-2">
        <option value={POST_VISIBILITY.public}>Публичный</option>
        <option value={POST_VISIBILITY.followers}>Только подписчики</option>
        <option value={POST_VISIBILITY.by_request}>По запросу</option>
      </select>
      <input name="tags" placeholder="Теги (через запятую)" className="w-full rounded border p-2" />
      {hasError ? <p className="text-sm text-red-600">{hasError}</p> : null}
      <button disabled={isLoading} className="rounded bg-black px-4 py-2 text-white disabled:opacity-50">{isLoading ? "Сохранение..." : "Создать"}</button>
    </form>
  );
}


