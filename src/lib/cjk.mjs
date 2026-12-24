// 和文の途中に入った改行・空白を取り除く。
//
// Markdown は段落内の改行を半角スペースとして描画するので、和文を 1 文ごとに
// 改行して書くと「と続く。 左の目次」のように句点の後が空いてしまう。
// YAML の折りたたみ記法（>-）で書いたリード文も同じ理由で空く。
// 和文どうしのあいだと、全角の約物の前後にある区切りだけを消し、
// 「和文 English」のような和欧のあいだの空きはそのまま残す。

const CJK = String.raw`\p{sc=Han}\p{sc=Hiragana}\p{sc=Katakana}\u3000-\u303F\u30FB\u30FC\uFF00-\uFFEF\u2014\u2015\u2026\u2500`;
const CLOSE = '、。，．！？：；）」』】〕〉》';
const OPEN = '（「『【〔〈《';

const CJK_RE = new RegExp(`[${CJK}]`, 'u');

/** 1 文字が和文（かな・漢字・全角約物）かどうか */
export const isCjk = (ch) => !!ch && CJK_RE.test(ch);

/** 全角の閉じ約物（、。」など）かどうか。この直後の区切りは常に要らない */
export const isClosePunct = (ch) => !!ch && CLOSE.includes(ch);
/** 全角の開き約物（「（など）かどうか。この直前の区切りは常に要らない */
export const isOpenPunct = (ch) => !!ch && OPEN.includes(ch);

const rules = (sep) => [
  new RegExp(`(?<=[${CJK}])${sep}(?=[${CJK}])`, 'gu'), // 和文 | 和文
  new RegExp(`(?<=[${CLOSE}])${sep}`, 'gu'),           // 。| 何か
  new RegExp(`${sep}(?=[${OPEN}])`, 'gu'),             // 何か |「
];
const NEWLINE = rules('\\n');
const SPACE = rules(' ');

/** 本文用: 和文の途中の改行を消す */
export const joinCjkLines = (s) => NEWLINE.reduce((acc, re) => acc.replace(re, ''), s);

/** front matter 用: 和文の途中の半角スペース 1 つを消す */
export const joinCjkSpaces = (s) => SPACE.reduce((acc, re) => acc.replace(re, ''), s);
