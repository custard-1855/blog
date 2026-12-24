import { getCollection } from 'astro:content';

const fmt = new Intl.DateTimeFormat('ja-JP', { dateStyle: 'long' });

// 一覧や記事ページに出してよい記事かどうか。
// 下書き（draft: true）は、手元の `npm run dev` でだけ見える。
// `npm run build` で作る公開用の出力には入らない。
export const isListed = ({ data }) => import.meta.env.DEV || !data.draft;

// 公開済みの記事を新しい順に整形して返す（開発時は下書きも含む）。
// TOP（最新数件）と WRITING 一覧（全件＋ジャンルタブ）の両方から使う。
export async function getPublishedPosts() {
  const base = import.meta.env.BASE_URL;
  const raw = await getCollection('posts', isListed);

  return raw
    .sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf())
    .map((p) => ({
      id: p.id,
      title: p.data.title,
      genre: p.data.genre,
      draft: p.data.draft,
      standfirst: p.data.standfirst,
      dateLabel: fmt.format(p.data.date),
      // 年別の一覧と見出しに使う。日付だけの front matter は UTC の 0 時になるので UTC で読む
      year: p.data.date.getUTCFullYear(),
      month: p.data.date.getUTCMonth() + 1,
      href: [base, 'posts', p.id, ''].join('/').replace(/\/{2,}/g, '/'),
    }));
}

// 実際に使われているジャンルだけをタブに出す。
// 新しいジャンルを追加しても、ここを直す必要はない。
export function getGenres(posts) {
  return [...new Set(posts.map((p) => p.genre))];
}

// 記事のある年を新しい順に返す。[{ year, count }, ...]
export function getYears(posts) {
  const counts = new Map();
  for (const p of posts) counts.set(p.year, (counts.get(p.year) ?? 0) + 1);
  return [...counts]
    .map(([year, count]) => ({ year, count }))
    .sort((a, b) => b.year - a.year);
}

// 新しい順に並んだ記事を、年（key = 'year'）か月（'month'）の続きごとにまとめる。
// [{ key, posts }, ...] を返す。
export function groupPosts(posts, key) {
  const groups = [];
  for (const p of posts) {
    const last = groups[groups.length - 1];
    if (last && last.key === p[key]) last.posts.push(p);
    else groups.push({ key: p[key], posts: [p] });
  }
  return groups;
}
