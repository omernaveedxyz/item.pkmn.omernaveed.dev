<script lang="ts">
	import type { Snippet } from 'svelte';

	let {
		title,
		wide = false,
		onclose,
		children
	}: { title: string; wide?: boolean; onclose: () => void; children: Snippet } = $props();
</script>

<svelte:window onkeydown={(e) => e.key === 'Escape' && onclose()} />

<div class="backdrop" role="presentation" onclick={onclose}>
	<div
		class="frame modal"
		class:wide
		role="dialog"
		aria-modal="true"
		aria-label={title}
		tabindex="-1"
		onclick={(e) => e.stopPropagation()}
		onkeydown={(e) => e.stopPropagation()}
	>
		<header class="modal-head">
			<h2>{title}</h2>
			<button class="btn" onclick={onclose} aria-label="Close">X</button>
		</header>
		{@render children()}
	</div>
</div>

<style>
	.backdrop {
		position: fixed;
		inset: 0;
		background: rgb(0 0 0 / 0.6);
		display: grid;
		place-items: center;
		padding: 16px;
		z-index: 10;
	}

	.modal {
		width: min(480px, 100%);
		max-height: calc(100vh - 32px);
		overflow: auto;
	}

	.modal.wide {
		width: min(1000px, 100%);
	}

	.modal-head {
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: 8px;
		margin-bottom: 12px;
	}

	.modal-head h2 {
		margin: 0;
	}
</style>
