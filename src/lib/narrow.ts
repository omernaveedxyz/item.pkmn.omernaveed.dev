import type { Item } from './items';

// The unanswered character that splits the items most evenly, so the answer
// eliminates as many items as possible.
export function nextCharacter(pool: Item[], answered: Set<string>): string | null {
	const counts = new Map<string, number>();
	for (const item of pool) {
		for (const ch of new Set(item.japanese)) counts.set(ch, (counts.get(ch) ?? 0) + 1);
	}

	let best: string | null = null;
	let bestGap = Infinity;
	for (const [ch, yes] of counts) {
		if (answered.has(ch) || yes === pool.length) continue;
		const gap = Math.abs(pool.length - 2 * yes);
		if (gap < bestGap) {
			best = ch;
			bestGap = gap;
		}
	}
	return best;
}
