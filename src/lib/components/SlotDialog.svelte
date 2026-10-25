<script lang="ts">
	import { inventory, MAX_COUNT, type Location, type SlotRef } from '#lib/inventory.svelte.ts';
	import { ITEMS_BY_ID } from '#lib/items.ts';
	import Modal from './Modal.svelte';

	let { ref, onclose }: { ref: SlotRef; onclose: () => void } = $props();

	const slot = $derived(inventory.get(ref.loc)[ref.index]);
	const item = $derived(slot ? ITEMS_BY_ID.get(slot.itemId) : undefined);
	const other: Location = $derived(ref.loc === 'bag' ? 'pc' : 'bag');
	const label = (loc: Location) => (loc === 'bag' ? 'BAG' : 'PC BOX');

	let count = $state('1');
	let message = $state('');

	$effect(() => {
		count = String(slot?.count ?? 1);
	});

	function change(value: string) {
		count = value;
		const raw = value.trim();
		const amount = Number(raw);
		if (raw === '' || !Number.isInteger(amount) || amount < 0 || amount > MAX_COUNT) {
			message = `ENTER 0-${MAX_COUNT}.`;
			return;
		}
		message = '';
		inventory.setCount(ref, amount);
		if (amount === 0) onclose();
	}

	function step(delta: number) {
		const next = Math.min(MAX_COUNT, Math.max(0, (slot?.count ?? 0) + delta));
		change(String(next));
	}

	function send() {
		const left = inventory.transfer(ref, other);
		message =
			left === 0
				? `SENT TO ${label(other)}.`
				: `${label(other)} FULL. ${left} LEFT HERE.`;
		if (left === 0) onclose();
	}

	function clear() {
		inventory.clear(ref);
		onclose();
	}
</script>

<Modal title={`${label(ref.loc)} SLOT ${ref.index + 1}`} {onclose}>
	{#if item}
		<div class="detail">
			<p class="kana-big jp">{item.japanese}</p>
			<p class="muted">{item.english}</p>
		</div>

		<div class="qty">
			<span>COUNT</span>
			<button class="btn" aria-label="Decrease count" onclick={() => step(-1)}>-</button>
			<input
				class="field small"
				type="number"
				min="0"
				max={MAX_COUNT}
				value={count}
				oninput={(e) => change(e.currentTarget.value)}
			/>
			<button class="btn" aria-label="Increase count" onclick={() => step(1)}>+</button>
		</div>

		<div class="actions">
			<button class="btn" onclick={send}>SEND TO {label(other)}</button>
			<button class="btn" onclick={clear}>CLEAR</button>
		</div>

		{#if message}
			<p class="msg" role="status">{message}</p>
		{/if}
	{:else}
		<p class="muted">THIS SLOT IS EMPTY.</p>
	{/if}
</Modal>

<style>
	.kana-big {
		font-size: 28px;
		margin: 4px 0 8px;
	}

	.qty {
		display: flex;
		gap: 8px;
		align-items: center;
		margin: 12px 0;
	}

	.actions {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
	}

	.msg {
		color: var(--ink-soft);
	}
</style>
