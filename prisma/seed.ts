import { PrismaClient } from "@/generated/prisma";
import { hash } from "bcrypt";

const prisma = new PrismaClient();

interface SeedUser { email: string; name: string; password: string }

const users: SeedUser[] = [
  { email: "alice@example.com", name: "Alice", password: "password" },
  { email: "bob@example.com", name: "Bob", password: "password" },
  { email: "charlie@example.com", name: "Charlie", password: "password" },
];

async function main() {
  for (const u of users) {
    const passwordHash = await hash(u.password, 10);
    await prisma.user.upsert({
      where: { email: u.email },
      update: {},
      create: { email: u.email, name: u.name, passwordHash },
    });
  }

  const tags = ["Next.js", "TypeScript", "Tailwind", "Design", "Tips"].map(name => ({ name, slug: name.toLowerCase() }));
  await Promise.all(tags.map(t => prisma.tag.upsert({ where: { slug: t.slug }, update: {}, create: t })));

  const alice = await prisma.user.findUniqueOrThrow({ where: { email: users[0].email } });
  const bob = await prisma.user.findUniqueOrThrow({ where: { email: users[1].email } });
  const charlie = await prisma.user.findUniqueOrThrow({ where: { email: users[2].email } });

  await prisma.follow.upsert({ where: { followerId_followingId: { followerId: alice.id, followingId: bob.id } }, update: {}, create: { followerId: alice.id, followingId: bob.id } });

  const allTags = await prisma.tag.findMany();
  function pickTagIds(n: number) {
    return allTags.sort(() => 0.5 - Math.random()).slice(0, n).map(t => t.id);
  }

  const postsData = [
    { authorId: bob.id, title: "Почему я люблю Next.js", content: "Server Components, App Router и отличная DX.", visibility: "public" },
    { authorId: bob.id, title: "Мои дизайн-паттерны", content: "Композиция, коллбеки и понятные интерфейсы.", visibility: "followers" },
    { authorId: charlie.id, title: "Секретные советы по продуктивности", content: "Напишите мне, если нужен доступ.", visibility: "by_request" },
    { authorId: alice.id, title: "Tailwind 4: быстрый старт", content: "Новая система тем и слои утилит.", visibility: "public" },
    { authorId: alice.id, title: "TypeScript: полезные приёмы", content: "Discriminated unions и утилиты.", visibility: "public" },
    { authorId: charlie.id, title: "RSC на практике", content: "Меньше клиентского JS — больше скорости.", visibility: "public" },
    // Diverse topics
    { authorId: alice.id, title: "Путешествие в Исландию", content: "Маршрут по водопадам и ледникам, советы по аренде авто.", visibility: "public" },
    { authorId: bob.id, title: "Кофе дома: V60 vs Aeropress", content: "Рецепты, помол, температуры и лайфхаки.", visibility: "public" },
    { authorId: charlie.id, title: "Фитнес: прогресс без перетренированности", content: "Периодизация, сон и питание.", visibility: "public" },
    { authorId: alice.id, title: "Фотография на смартфон", content: "Композиция, свет и обработка.", visibility: "public" },
  ];

  for (const p of postsData) {
    const post = await prisma.post.create({ data: { ...p } });
    const tagIds = pickTagIds(2);
    for (const tagId of tagIds) await prisma.postTag.create({ data: { postId: post.id, tagId } });
    await prisma.comment.create({ data: { postId: post.id, authorId: alice.id, content: "Отличный пост!" } });
    await prisma.comment.create({ data: { postId: post.id, authorId: bob.id, content: "Согласен, беру на заметку." } });
    await prisma.comment.create({ data: { postId: post.id, authorId: charlie.id, content: "Добавлю свои идеи в следующем посте." } });
  }
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });


