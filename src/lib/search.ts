import { ITEMS, type Item } from './items';
import { foldLatin, normalizeKana } from './kana';

export interface SearchOptions {
	length?: number | null;
	contains?: string[];
	missing?: string[];
}

const HAS_KANA = /[\u3040-\u30FF]/;

// Item names mix hiragana and katakana, so match on the katakana form.
const kanaOf = (item: Item) => normalizeKana(item.japanese);

// HM01 and up are TMs and HMs, which are only found by typing their name or number.
const isMachine = (item: Item) => item.id >= 196;

// 0 = prefix match, 1 = substring match, null = no match.
function score(text: string, query: string): number | null {
	if (text.startsWith(query)) return 0;
	if (text.includes(query)) return 1;
	return null;
}

function rank(items: Item[], scoreOf: (item: Item) => number | null): Item[] {
	const scored: [number, Item][] = [];
	for (const item of items) {
		const s = scoreOf(item);
		if (s !== null) scored.push([s, item]);
	}
	return scored.sort((a, b) => a[0] - b[0] || a[1].id - b[1].id).map(([, item]) => item);
}

function matchText(query: string): Item[] {
	if (!query.trim()) return ITEMS;

	const kana = normalizeKana(query);

	if (HAS_KANA.test(kana)) {
		return rank(ITEMS, (item) => score(kanaOf(item), kana));
	}

	const q = foldLatin(query);
	return rank(ITEMS, (item) => {
		const english = score(foldLatin(item.english), q);
		if (english !== null) return english;
		const romaji = score(foldLatin(item.romaji), q);
		return romaji === null ? null : romaji + 2;
	});
}

export function searchItems(query: string, options: SearchOptions): Item[] {
	const { length, contains = [], missing = [] } = options;
	const matches = query.trim() ? matchText(query) : ITEMS.filter((item) => !isMachine(item));
	return matches.filter((item) => {
		if (length && [...kanaOf(item)].length !== length) return false;
		if (isMachine(item)) return true;
		const chars = [...item.japanese];
		return contains.every((c) => chars.includes(c)) && !missing.some((c) => chars.includes(c));
	});
}
