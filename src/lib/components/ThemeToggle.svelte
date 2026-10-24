<script lang="ts">
	import { theme, type ThemeMode } from '#lib/theme.svelte.ts';

	const LABELS: Record<ThemeMode, string> = {
		auto: 'AUTO',
		light: 'LIGHT',
		dark: 'DARK'
	};
	const ICONS: Record<ThemeMode, string> = {
		auto: '◐',
		light: '☀',
		dark: '☾'
	};
</script>

<button
	class="btn"
	onclick={() => theme.cycle()}
	aria-label={`Theme: ${LABELS[theme.mode]}. Activate to change.`}
	title="Theme: auto (follows system), light, dark"
>
	{ICONS[theme.mode]} {LABELS[theme.mode]}
</button>
