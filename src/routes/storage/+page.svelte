<script lang="ts">
	import ItemSearch from '#lib/components/ItemSearch.svelte';
	import Modal from '#lib/components/Modal.svelte';
	import SlotDialog from '#lib/components/SlotDialog.svelte';
	import StorageGrid from '#lib/components/StorageGrid.svelte';
	import { inventory, type SlotRef } from '#lib/inventory.svelte.ts';
	import type { Item } from '#lib/items.ts';

	let open = $state<SlotRef | null>(null);
	let picking = $state<SlotRef | null>(null);

	function onslot(ref: SlotRef) {
		if (inventory.get(ref.loc)[ref.index]) open = ref;
		else picking = ref;
	}

	function pick(item: Item) {
		if (!picking) return;
		const existing = inventory.locationsOf(item.id).find((where) => where.loc === picking?.loc);
		if (existing) {
			open = { loc: existing.loc, index: existing.index };
		} else {
			inventory.put(picking, item.id, 1);
			open = picking;
		}
		picking = null;
	}
</script>

<svelte:head>
	<title>Storage · ITEM BAG</title>
</svelte:head>

<div class="storage">
	<StorageGrid
		title="BAG"
		loc="bag"
		slots={inventory.bag}
		onslot={(index) => onslot({ loc: 'bag', index })}
	/>
	<StorageGrid
		title="PC BOX"
		loc="pc"
		slots={inventory.pc}
		onslot={(index) => onslot({ loc: 'pc', index })}
	/>
</div>

{#if open}
	<SlotDialog ref={open} onclose={() => (open = null)} />
{/if}

{#if picking}
	<Modal title="PICK ITEM" wide onclose={() => (picking = null)}>
		<p class="muted">Tap an item to put it in slot {picking.index + 1}.</p>
		<ItemSearch onselect={pick} />
	</Modal>
{/if}

<style>
	.storage {
		display: grid;
		gap: 20px;
	}
</style>
