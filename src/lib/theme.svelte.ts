import { browser } from '$app/env';

export type ThemeMode = 'auto' | 'light' | 'dark';

const KEY = 'kata.theme';
const ORDER: ThemeMode[] = ['auto', 'light', 'dark'];

class Theme {
	mode = $state<ThemeMode>('auto');
	prefersDark = $state(false);
	resolved = $derived(this.mode === 'auto' ? (this.prefersDark ? 'dark' : 'light') : this.mode);

	constructor() {
		if (!browser) return;
		const saved = localStorage.getItem(KEY);
		if (saved === 'auto' || saved === 'light' || saved === 'dark') this.mode = saved;

		const query = matchMedia('(prefers-color-scheme: dark)');
		this.prefersDark = query.matches;
		query.addEventListener('change', (e) => (this.prefersDark = e.matches));
	}

	cycle() {
		this.mode = ORDER[(ORDER.indexOf(this.mode) + 1) % ORDER.length];
		if (browser) localStorage.setItem(KEY, this.mode);
	}
}

export const theme = new Theme();
