<script lang="ts">
	import '../app.css';
	import { page } from '$app/state';
	import ThemeToggle from '#lib/components/ThemeToggle.svelte';
	import { theme } from '#lib/theme.svelte.ts';

	let { children } = $props();

	$effect(() => {
		document.documentElement.dataset.theme = theme.resolved;
	});
</script>

<svelte:head>
	<title>ITEM BAG</title>
</svelte:head>

<header class="top">
	<a class="logo" href="/">ITEM BAG</a>
	<nav>
		<a href="/" class:active={page.url.pathname === '/'}>LOOKUP</a>
		<a href="/storage" class:active={page.url.pathname.startsWith('/storage')}>STORAGE</a>
	</nav>
	<ThemeToggle />
</header>

<main>
	{@render children()}
</main>

<style>
	.top {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 12px;
		justify-content: space-between;
		padding: 12px 16px;
		background: var(--panel);
		border-bottom: 4px solid var(--border);
		position: sticky;
		top: 0;
		z-index: 5;
	}

	.logo {
		color: var(--ink);
		text-decoration: none;
		font-size: 14px;
		letter-spacing: 1px;
	}

	nav {
		display: flex;
		gap: 8px;
	}

	nav a {
		color: var(--ink);
		text-decoration: none;
		padding: 6px 10px;
		border: 3px solid transparent;
	}

	nav a:hover {
		border-color: var(--border);
	}

	nav a.active {
		background: var(--accent);
		color: var(--ink);
		border-color: var(--border);
		box-shadow: 3px 3px 0 var(--shadow);
	}

	main {
		max-width: 1100px;
		margin: 0 auto;
		padding: 16px;
	}
</style>
