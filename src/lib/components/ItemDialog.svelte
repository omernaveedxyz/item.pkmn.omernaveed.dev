<script lang="ts">
	import { inventory, MAX_COUNT, type Location } from '#lib/inventory.svelte.ts';
	import type { Item } from '#lib/items.ts';
	import Modal from './Modal.svelte';

	let { item, onclose }: { item: Item; onclose: () => void } = $props();

	let count = $state(1);
	let message = $state('');

	const amount = $derived(Math.min(MAX_COUNT, Math.max(1, Math.floor(Number(count)) || 1)));
	const locations = $derived(inventory.locationsOf(item.id));

	const label = (loc: Location) => (loc === 'bag' ? 'BAG' : 'PC BOX');

	function add(loc: Location) {
		const left = inventory.add(loc, item.id, amount);
		const added = amount - left;
		message =
			left === 0
				? `ADDED ${added} TO ${label(loc)}.`
				: `${label(loc)} FULL. ADDED ${added}, ${left} LEFT.`;
	}
</script>

<Modal title={item.english} {onclose}>
	<div class="detail">
		<p class="kana-big jp">{item.japanese}</p>
		<p class="muted">{item.romaji}</p>
	</div>

	<div class="add">
		<label class="qty">
			COUNT
			<input class="field small" type="number" min="1" max={MAX_COUNT} bind:value={count} />
		</label>
		<div class="actions">
			<button class="btn primary" onclick={() => add('bag')}>+ BAG</button>
			<button class="btn primary" onclick={() => add('pc')}>+ PC BOX</button>
		</div>
	</div>

	{#if message}
		<p class="msg" role="status">{message}</p>
	{/if}

	<h3>WHERE</h3>
	{#if locations.length === 0}
		<p class="muted">NOT IN BAG OR PC BOX.</p>
	{:else}
		<ul class="where">
			{#each locations as where}
				<li>{label(where.loc)} SLOT {where.index + 1} x{where.count}</li>
			{/each}
		</ul>
	{/if}
</Modal>

<style>
	.kana-big {
		font-size: 28px;
		margin: 4px 0 8px;
	}

	.add {
		display: flex;
		flex-wrap: wrap;
		gap: 12px;
		align-items: center;
		justify-content: space-between;
		margin: 14px 0;
	}

	.qty {
		display: flex;
		gap: 8px;
		align-items: center;
	}

	.actions {
		display: flex;
		gap: 8px;
	}

	.msg {
		color: var(--ink-soft);
	}

	.where {
		margin: 0;
		padding-left: 16px;
	}
</style>
