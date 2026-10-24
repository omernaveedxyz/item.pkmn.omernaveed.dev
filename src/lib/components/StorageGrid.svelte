<script lang="ts">
	import { ITEMS_BY_ID } from '#lib/items.ts';
	import { inventory, type Location, type Storage } from '#lib/inventory.svelte.ts';

	let {
		title,
		loc,
		slots,
		onslot
	}: {
		title: string;
		loc: Location;
		slots: Storage;
		onslot: (index: number) => void;
	} = $props();

	const used = $derived(slots.filter(Boolean).length);

	let dropAt = $state<number | null>(null);

	function endDrag() {
		inventory.dragging = null;
		dropAt = null;
	}
</script>

<section class="frame">
	<header class="head">
		<h2>{title}</h2>
		<span class="muted">{used}/{slots.length}</span>
	</header>

	<div class="grid">
		{#each slots as slot, i (i)}
			{@const item = slot ? ITEMS_BY_ID.get(slot.itemId) : undefined}
			<button
				class="slot"
				class:empty={!slot}
				class:dragging={inventory.dragging?.loc === loc && inventory.dragging?.index === i}
				class:over={dropAt === i &&
					!(inventory.dragging?.loc === loc && inventory.dragging?.index === i)}
				draggable={slot ? 'true' : 'false'}
				onclick={() => onslot(i)}
				ondragstart={(e) => {
					inventory.dragging = { loc, index: i };
					e.dataTransfer?.setData('text/plain', String(i));
					if (e.dataTransfer) e.dataTransfer.effectAllowed = 'move';
				}}
				ondragover={(e) => {
					if (!inventory.dragging) return;
					e.preventDefault();
					dropAt = i;
				}}
				ondragleave={() => {
					if (dropAt === i) dropAt = null;
				}}
				ondrop={(e) => {
					e.preventDefault();
					if (inventory.dragging) inventory.move(inventory.dragging, { loc, index: i });
					endDrag();
				}}
				ondragend={endDrag}
				aria-label={slot && item ? `${item.english} x${slot.count}` : `Empty slot ${i + 1}`}
			>
				{#if slot && item}
					<span class="label">
						<span class="english">{item.english}</span>
						<span class="name jp">{item.japanese}</span>
					</span>
					<span class="count">x{slot.count}</span>
				{:else}
					<span class="plus">+</span>
				{/if}
			</button>
		{/each}
	</div>
</section>

<style>
	.head {
		display: flex;
		align-items: center;
		gap: 10px;
		margin-bottom: 12px;
		flex-wrap: wrap;
	}

	.head h2 {
		margin: 0;
		flex: 1;
	}

	.head .muted {
		margin-right: 0;
	}

	.grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(112px, 1fr));
		gap: 6px;
	}

	.slot {
		font: inherit;
		min-height: 84px;
		display: flex;
		flex-direction: column;
		justify-content: space-between;
		align-items: stretch;
		gap: 4px;
		padding: 6px;
		color: var(--ink);
		background: var(--bg);
		border: 2px solid var(--border);
		box-shadow: 2px 2px 0 var(--shadow);
		cursor: pointer;
		text-align: left;
	}

	.slot:hover {
		background: var(--select);
	}

	.slot[draggable='true'] {
		cursor: grab;
	}

	.slot.dragging {
		opacity: 0.4;
	}

	.slot.over {
		border-style: dashed;
		background: var(--select);
	}

	.slot.empty {
		color: var(--ink-soft);
		border-style: dashed;
		justify-content: center;
		align-items: center;
		box-shadow: none;
	}

	.label {
		flex: 1;
		display: grid;
		align-content: center;
		justify-items: center;
		gap: 2px;
		min-width: 0;
		text-align: center;
	}

	.name {
		font-size: 9px;
		line-height: 1.3;
		color: var(--ink-soft);
		overflow-wrap: anywhere;
	}

	.english {
		font-family: var(--font-ui);
		font-size: 14px;
		font-weight: 700;
		line-height: 1.2;
		color: var(--ink);
		overflow-wrap: anywhere;
	}

	.count {
		font-family: var(--font-ui);
		font-size: 11px;
		font-weight: 600;
		align-self: flex-end;
		background: var(--accent);
		color: var(--ink);
		padding: 1px 6px;
		border: 2px solid var(--border);
	}

	.plus {
		font-size: 16px;
	}
</style>
