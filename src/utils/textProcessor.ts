// 贅詞過濾工具

// 語氣詞清單
const FILLER_WORDS_SINGLE = [
  '嗯', '啊', '喔', '唉', '哦', '噢', '欸', '哈', '呃', '嗯嗯',
  '哎', '呀', '喲', '哩', '囉', '咧',
];

// 填充詞清單
const FILLER_PHRASES = [
  '那個', '就是說', '然後就', '我的意思是說', '我的意思是',
  '那個什麼', '也就是說', '換句話說', '就像是', '就是',
  '然後', '那就', '那麼',
];

// 重複詞 regex（例：對對對、好好好、是是是）
const REPEATED_CHAR_REGEX = /(.)\1{2,}/g;

// 重複短語（例：「對對對」、「好好好好好」）
const REPEATED_PHRASE_REGEX = /(.{1,3})\1{2,}/g;

/**
 * 過濾贅詞與填充詞
 */
export function filterFillerWords(text: string): string {
  if (!text) return text;

  let result = text;

  // 1. 移除重複字符（對對對 → 對）
  result = result.replace(REPEATED_CHAR_REGEX, '$1');

  // 2. 移除重複短語（就是就是就是 → 就是）
  result = result.replace(REPEATED_PHRASE_REGEX, '$1');

  // 3. 移除填充詞片語（較長的優先）
  const sortedPhrases = [...FILLER_PHRASES].sort((a, b) => b.length - a.length);
  for (const phrase of sortedPhrases) {
    const phraseRegex = new RegExp(phrase, 'g');
    result = result.replace(phraseRegex, '');
  }

  // 4. 移除單字語氣詞（邊界處理）
  for (const word of FILLER_WORDS_SINGLE) {
    const wordRegex = new RegExp(word, 'g');
    result = result.replace(wordRegex, '');
  }

  // 5. 清理多餘空格與標點
  result = result.replace(/\s+/g, ' ').trim();

  // 6. 清理開頭/結尾的標點符號
  result = result.replace(/^[，、。！？\s]+|[，、\s]+$/g, '');

  return result;
}

/**
 * 計算被過濾掉的字數
 */
export function countFiltered(original: string, filtered: string): number {
  return Math.max(0, original.length - filtered.length);
}

export type { };
