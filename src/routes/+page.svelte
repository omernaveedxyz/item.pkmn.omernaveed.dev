<script lang="ts">
	import ItemDialog from '#lib/components/ItemDialog.svelte';
	import ItemSearch from '#lib/components/ItemSearch.svelte';
	import type { Item } from '#lib/items.ts';

	let selected = $state<Item | null>(null);
</script>

<svelte:head>
	<title>Lookup · ITEM BAG</title>
</svelte:head>

<section class="frame">
	<h1>LOOKUP</h1>
	<p class="muted">Type what you see, or answer the questions to narrow the list. Tap an item for details.</p>
	<ItemSearch onselect={(item) => (selected = item)} />
</section>

{#if selected}
	<ItemDialog item={selected} onclose={() => (selected = null)} />
{/if}
