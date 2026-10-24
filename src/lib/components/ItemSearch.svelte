<script lang="ts">
	import { inventory } from '#lib/inventory.svelte.ts';
	import type { Item } from '#lib/items.ts';
	import { nextCharacter } from '#lib/narrow.ts';
	import { searchItems } from '#lib/search.ts';

	let { onselect }: { onselect: (item: Item) => void } = $props();

	type Answer = 'yes' | 'no' | 'skip';

	let query = $state('');
	let showNarrow = $state(true);
	let length = $state('');
	let history = $state<{ ch: string; answer: Answer }[]>([]);

	const LENGTHS = [1, 2, 3, 4, 5, 6, 7, 8];
	const ANSWER_LABEL: Record<Answer, string> = { yes: 'YES', no: 'NO', skip: 'NOT SURE' };

	const contains = $derived(history.filter((h) => h.answer === 'yes').map((h) => h.ch));
	const missing = $derived(history.filter((h) => h.answer === 'no').map((h) => h.ch));
	const answered = $derived(new Set(history.map((h) => h.ch)));

	const results = $derived(
		searchItems(query, {
			length: length ? Number(length) : null,
			contains,
			missing
		})
	);
	const pool = $derived(results.filter((item) => item.id < 196));
	const question = $derived(nextCharacter(pool, answered));

	function answer(value: Answer) {
		if (question) history = [...history, { ch: question, answer: value }];
	}

	function undo() {
		history = history.slice(0, -1);
	}

	function reset() {
		history = [];
		length = '';
	}
</script>

<div class="search">
	<input
		class="field jp-field"
		type="text"
		bind:value={query}
		lang="ja"
		placeholder="かな / ENGLISH"
		autocomplete="off"
		autocapitalize="off"
		spellcheck="false"
		aria-label="Search items by name or English"
	/>

	<div class="toolbar">
		<button class="btn" class:active={showNarrow} onclick={() => (showNarrow = !showNarrow)}>
			NARROW
		</button>
		<button class="btn" onclick={() => (query = '')} disabled={!query}>CLEAR</button>
	</div>

	<div class="body" class:split={showNarrow}>
		<div class="results-col">
			<p class="muted count">{results.length} ITEMS</p>

			<ul class="results">
				{#each results as item (item.id)}
					<li>
						<button class="row" onclick={() => onselect(item)}>
							<span class="kana jp">{item.japanese}</span>
							<span class="meta">
								<span class="line">{item.english}</span>
								<span class="line romaji">{item.romaji}</span>
							</span>
							<span class="tags">
								{#if inventory.totalIn('bag', item.id)}
									<span class="tag">BAG x{inventory.totalIn('bag', item.id)}</span>
								{/if}
								{#if inventory.totalIn('pc', item.id)}
									<span class="tag">PC x{inventory.totalIn('pc', item.id)}</span>
								{/if}
							</span>
						</button>
					</li>
				{/each}
			</ul>
		</div>

		{#if showNarrow}
			<section class="narrow" aria-label="Narrow down by character">
				<header class="narrow-head">
					<h3>NARROW DOWN</h3>
					<span class="muted">{pool.length} LEFT</span>
				</header>

				<div class="lengths" role="group" aria-label="Name length">
					<span class="muted">LENGTH</span>
					<button class="btn" class:active={!length} onclick={() => (length = '')}>ANY</button>
					{#each LENGTHS as n (n)}
						<button
							class="btn"
							class:active={length === String(n)}
							onclick={() => (length = String(n))}>{n}</button
						>
					{/each}
				</div>

				{#if pool.length === 0}
					<p class="result">NO ITEMS LEFT. UNDO AN ANSWER.</p>
				{:else if pool.length === 1}
					<p class="result">ONE ITEM LEFT.</p>
				{:else if question}
					<p class="prompt">DO YOU SEE THIS CHARACTER IN THE NAME?</p>
					<p class="glyph jp" aria-label={`Character ${question}`}>{question}</p>
					<div class="answers">
						<button class="btn primary" onclick={() => answer('yes')}>YES</button>
						<button class="btn" onclick={() => answer('no')}>NO</button>
						<button class="btn" onclick={() => answer('skip')}>NOT SURE</button>
					</div>
				{:else}
					<p class="result">NO MORE QUESTIONS. CHOOSE AN ITEM FROM THE LIST.</p>
				{/if}

				{#if history.length}
					<ul class="history">
						{#each history as h, i (i)}
							<li><span class="jp">{h.ch}</span> {ANSWER_LABEL[h.answer]}</li>
						{/each}
					</ul>
				{/if}

				<div class="actions">
					<button class="btn" onclick={undo} disabled={!history.length}>UNDO</button>
					<button class="btn" onclick={reset} disabled={!history.length && !length}>RESET</button>
				</div>
			</section>
		{/if}
	</div>
</div>

<style>
	.search {
		display: grid;
		gap: 8px;
		container-type: inline-size;
	}

	.body {
		display: grid;
		gap: 20px;
	}

	.results-col {
		display: grid;
		gap: 8px;
		align-content: start;
		min-width: 0;
		container-type: inline-size;
	}

	@container (min-width: 720px) {
		.body.split {
			grid-template-columns: minmax(0, 1fr) 340px;
			align-items: start;
			gap: 24px;
		}
	}

	.narrow {
		display: grid;
		gap: 12px;
		padding: 12px;
		background: var(--panel);
		border: 3px solid var(--border);
	}

	.narrow-head {
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: 8px;
	}

	.narrow-head h3 {
		margin: 0;
	}

	.lengths {
		display: flex;
		flex-wrap: wrap;
		gap: 6px;
		align-items: center;
	}

	.prompt,
	.result {
		margin: 0;
		text-align: center;
	}

	.glyph {
		font-size: 56px;
		line-height: 1.2;
		text-align: center;
		margin: 4px 0;
	}

	.answers,
	.actions {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
		justify-content: center;
	}

	.history {
		list-style: none;
		margin: 0;
		padding: 0;
		display: flex;
		flex-wrap: wrap;
		gap: 6px;
	}

	.history li {
		font-family: var(--font-ui);
		font-size: 12px;
		font-weight: 600;
		padding: 2px 6px;
		background: var(--accent);
		border: 2px solid var(--border);
	}

	.history .jp {
		font-size: 16px;
	}

	.count {
		margin: 4px 0 0;
	}

	.results {
		list-style: none;
		margin: 0;
		padding: 0;
		display: grid;
		gap: 6px;
		max-height: 60vh;
		overflow: auto;
	}

	.row {
		font: inherit;
		width: 100%;
		display: grid;
		grid-template-columns: 156px minmax(0, 1fr) auto;
		gap: 8px;
		align-items: center;
		text-align: left;
		color: var(--ink);
		background: var(--bg);
		border: 2px solid var(--border);
		padding: 8px 10px;
		cursor: pointer;
	}

	.row:hover {
		background: var(--select);
	}

	.kana {
		font-size: 18px;
		line-height: 1.2;
		white-space: nowrap;
	}

	.meta {
		display: grid;
		min-width: 0;
	}

	.line {
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.line.romaji {
		color: var(--ink-soft);
	}

	.tags {
		display: flex;
		flex-wrap: nowrap;
		gap: 4px;
		justify-content: flex-end;
		min-width: 0;
	}

	.tag {
		font-family: var(--font-ui);
		font-size: 11px;
		font-weight: 600;
		padding: 2px 6px;
		background: var(--accent);
		color: var(--ink);
		border: 2px solid var(--border);
		white-space: nowrap;
	}

	@container (max-width: 480px) {
		.row {
			grid-template-columns: 124px minmax(0, 1fr) auto;
			gap: 6px;
		}

		.kana {
			font-size: 15px;
		}

		.tag {
			font-size: 10px;
			padding: 1px 4px;
		}
	}
</style>
