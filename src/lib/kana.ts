export function toKatakana(text: string): string {
	return text.replace(/[\u3041-\u3096]/g, (c) => String.fromCharCode(c.charCodeAt(0) + 0x60));
}

// Full-width, katakana-only, no spaces, composed.
export function normalizeKana(text: string): string {
	return toKatakana(text.normalize('NFKC')).replace(/\s+/g, '').normalize('NFC');
}

export function foldLatin(text: string): string {
	return text
		.normalize('NFD')
		.replace(/\p{Diacritic}/gu, '')
		.toLowerCase()
		.replace(/\s+/g, '');
}
