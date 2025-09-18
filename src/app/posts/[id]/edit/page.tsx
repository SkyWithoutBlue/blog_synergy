"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { POST_VISIBILITY } from "@/lib/visibility";

export default function EditPostPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [hasError, setHasError] = useState<string | null>(null);
  const [form, setForm] = useState({ title: "", content: "", visibility: POST_VISIBILITY.public, tags: [] as string[] });

  useEffect(() => {
    async function load() {
      const res = await fetch(`/api/posts/${id}`);
      if (res.ok) {
        const data = await res.json();
        setForm({
          title: data.title,
          content: data.content,
          visibility: data.visibility,
          tags: data.tags.map((t: any) => t.tag.name),
        });
      }
    }
    load();
  }, [id]);

  async function onSubmit(formData: FormData) {
    setHasError(null);
    setIsLoading(true);
    const res = await fetch(`/api/posts/${id}`, {
      method: "PATCH",
      body: JSON.stringify({
        title: String(formData.get("title") ?? ""),
        content: String(formData.get("content") ?? ""),
        visibility: String(formData.get("visibility") ?? POST_VISIBILITY.public),
        tags: String(formData.get("tags") ?? "").split(",").map(s => s.trim()).filter(Boolean),
      }),
    });
    setIsLoading(false);
    if (!res.ok) { setHasError("Не удалось сохранить пост"); return; }
    router.push(`/posts/${id}`);
  }

  async function onDelete() {
    setIsLoading(true);
    const res = await fetch(`/api/posts/${id}`, { method: "DELETE" });
    setIsLoading(false);
    if (res.ok) router.push("/");
  }

  return (
    <form action={onSubmit} className="mx-auto max-w-2xl space-y-4 p-6">
      <h1 className="text-xl font-semibold">Редактировать пост</h1>
      <input name="title" defaultValue={form.title} required className="w-full rounded border p-2" />
      <textarea name="content" defaultValue={form.content} required rows={8} className="w-full rounded border p-2" />
      <select name="visibility" defaultValue={form.visibility} className="w-full rounded border p-2">
        <option value={POST_VISIBILITY.public}>Публичный</option>
        <option value={POST_VISIBILITY.followers}>Только подписчики</option>
        <option value={POST_VISIBILITY.by_request}>По запросу</option>
      </select>
      <input name="tags" defaultValue={form.tags.join(", ")} className="w-full rounded border p-2" />
      {hasError ? <p className="text-sm text-red-600">{hasError}</p> : null}
      <div className="flex gap-3">
        <button disabled={isLoading} className="rounded bg-black px-4 py-2 text-white disabled:opacity-50">Сохранить</button>
        <button type="button" onClick={onDelete} className="rounded bg-red-600 px-4 py-2 text-white">Удалить</button>
      </div>
    </form>
  );
}


