import { visit } from 'unist-util-visit';

import { isCjk, isClosePunct, isOpenPunct, joinCjkLines } from '../lib/cjk.mjs';

/**
 * 和文の途中の改行が半角スペースとして描画されるのを防ぐ。
 *
 *   と続く。
 *   左の目次にも同じ番号が出る。
 *
 * は、そのままだと「と続く。 左の目次にも」と句点の後が空く。
 * 判定は src/lib/cjk.mjs に置いてあり、リード文（front matter）も同じ規則で整える。
 *
 * 文字列ノードの端にある改行は、隣が **強調** やリンクで、その端の文字も
 * 和文のとき（または全角の約物のとき）だけ消す。隣がインラインコードや数式のときは残す。
 * この体裁ではコードの前後に空きを入れて書くので、改行がその空きの役をしている。
 */
const KEEP_SPACE = new Set(['inlineCode', 'inlineMath', 'footnoteReference', 'image', 'html', 'break']);

export function remarkJoinCjkLines() {
  return (tree) => {
    visit(tree, 'text', (node, index, parent) => {
      let value = joinCjkLines(node.value);

      if (parent && index != null) {
        const prev = parent.children[index - 1];
        const next = parent.children[index + 1];
        if (value.startsWith('\n') && joinable(prev)) {
          const before = edge(prev, -1);
          if (isClosePunct(before) || (isCjk(before) && isCjk(value[1]))) value = value.slice(1);
        }
        if (value.endsWith('\n') && joinable(next)) {
          const after = edge(next, 0);
          if (isOpenPunct(after) || (isCjk(after) && isCjk(value.at(-2)))) value = value.slice(0, -1);
        }
      }

      node.value = value;
    });
  };
}

const joinable = (node) => !!node && !KEEP_SPACE.has(node.type);

// ノードの中身を文字列にしたときの、先頭（0）か末尾（-1）の 1 文字
function edge(node, at) {
  if (typeof node.value === 'string') return node.value.at(at);
  const child = node.children?.at(at);
  return child ? edge(child, at) : undefined;
}
