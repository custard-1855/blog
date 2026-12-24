import { getCollection } from 'astro:content';

// 種別の並び順。表の同じ年の中の順番と、タブの順番の両方に使う。
// ここに無い種別は、この後ろに出てきた順で並ぶ。
const TYPE_ORDER = ['開発', '執筆', 'テンプレート'];

const typeRank = (type) => {
  const i = TYPE_ORDER.indexOf(type);
  return i === -1 ? TYPE_ORDER.length : i;
};

// 表に出す時期。月があれば「2026.03」、無ければ「2026」。
const formatDate = ({ year, month }) =>
  month ? `${year}.${String(month).padStart(2, '0')}` : String(year);

// 成果物一覧（WORKS）を新しい順、同じ年月の中は種別順に整形して返す。
// 月の無いものは、その年のいちばん後ろに並ぶ。
// 年月も種別も同じものは works.json に書いた順のまま。
export async function getWorks() {
  const raw = await getCollection('works');
  return raw
    .sort(
      (a, b) =>
        b.data.year - a.data.year ||
        (b.data.month ?? 0) - (a.data.month ?? 0) ||
        typeRank(a.data.type) - typeRank(b.data.type),
    )
    .map((w) => ({
      id: w.id,
      year: w.data.year,
      date: formatDate(w.data),
      type: w.data.type,
      title: w.data.title,
      desc: w.data.desc,
      url: w.data.url,
    }));
}

// 実際に使われている種別だけをタブに出す。
export function getTypes(works) {
  return [...new Set(works.map((w) => w.type))].sort((a, b) => typeRank(a) - typeRank(b));
}
