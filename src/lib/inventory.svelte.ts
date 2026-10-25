import { ITEMS_BY_ID } from './items';

export const BAG_SIZE = 20;
export const PC_SIZE = 50;
export const MAX_COUNT = 99;

export type Location = 'bag' | 'pc';

export interface Slot {
	itemId: number;
	count: number;
}

export interface SlotRef {
	loc: Location;
	index: number;
}

export type Storage = (Slot | null)[];

const KEY = 'kata.inventory.v1';

const clampCount = (n: number) => Math.min(MAX_COUNT, Math.max(1, Math.floor(n)));

function empty(size: number): Storage {
	return Array.from({ length: size }, () => null);
}

// Keeps one entry per item. Duplicate entries merge into the first one, capped at MAX_COUNT.
function clean(value: unknown, size: number): Storage {
	const out = empty(size);
	if (!Array.isArray(value)) return out;
	value.slice(0, size).forEach((slot, i) => {
		if (!slot || !ITEMS_BY_ID.has(slot.itemId) || slot.count <= 0) return;
		const count = clampCount(slot.count);
		const stack = out.find((s): s is Slot => s?.itemId === slot.itemId);
		if (stack) stack.count = Math.min(MAX_COUNT, stack.count + count);
		else out[i] = { itemId: slot.itemId, count };
	});
	return out;
}

class Inventory {
	bag = $state<Storage>(empty(BAG_SIZE));
	pc = $state<Storage>(empty(PC_SIZE));
	dragging = $state<SlotRef | null>(null);

	constructor() {
		if (typeof localStorage === 'undefined') return;
		try {
			const raw = JSON.parse(localStorage.getItem(KEY) ?? 'null');
			if (raw) {
				this.bag = clean(raw.bag, BAG_SIZE);
				this.pc = clean(raw.pc, PC_SIZE);
			}
		} catch {
			// Corrupt save data: start with empty storage.
		}
	}

	get(loc: Location): Storage {
		return loc === 'bag' ? this.bag : this.pc;
	}

	locationsOf(itemId: number): (SlotRef & { count: number })[] {
		const out: (SlotRef & { count: number })[] = [];
		for (const loc of ['bag', 'pc'] as const) {
			this.get(loc).forEach((slot, index) => {
				if (slot?.itemId === itemId) out.push({ loc, index, count: slot.count });
			});
		}
		return out;
	}

	totalIn(loc: Location, itemId: number): number {
		return this.get(loc).reduce((n, slot) => (slot?.itemId === itemId ? n + slot.count : n), 0);
	}

	// Grows the item's single stack first, then opens one new slot. Returns the amount that did not fit.
	add(loc: Location, itemId: number, count = 1): number {
		const storage = this.get(loc);
		const stack = storage.find((slot): slot is Slot => slot?.itemId === itemId);
		let left = count;
		if (stack) {
			const n = Math.min(left, MAX_COUNT - stack.count);
			stack.count += n;
			left -= n;
		} else {
			const index = storage.indexOf(null);
			if (index !== -1) {
				const n = Math.min(left, MAX_COUNT);
				storage[index] = { itemId, count: n };
				left -= n;
			}
		}
		this.save();
		return left;
	}

	put(ref: SlotRef, itemId: number, count: number): boolean {
		const storage = this.get(ref.loc);
		if (storage[ref.index] || storage.some((slot) => slot?.itemId === itemId)) return false;
		storage[ref.index] = { itemId, count: clampCount(count) };
		this.save();
		return true;
	}

	setCount(ref: SlotRef, count: number) {
		const storage = this.get(ref.loc);
		const slot = storage[ref.index];
		if (!slot) return;
		storage[ref.index] = count <= 0 ? null : { ...slot, count: clampCount(count) };
		this.save();
	}

	clear(ref: SlotRef) {
		this.get(ref.loc)[ref.index] = null;
		this.save();
	}

	// Moves a whole stack to the other storage. Returns how many were left behind.
	transfer(from: SlotRef, to: Location): number {
		const slot = this.get(from.loc)[from.index];
		if (!slot || from.loc === to) return slot?.count ?? 0;
		const left = this.add(to, slot.itemId, slot.count);
		if (left === 0) this.clear(from);
		else this.setCount(from, left);
		return left;
	}

	// Swaps two slots, within a storage or across bag and PC. Empty slots move too.
	// Across storages, a stack whose item already has an entry in the target merges into that entry.
	// Any leftover stays in the source slot. Other cross-storage swaps that would leave two entries
	// of one item in a storage are refused.
	move(from: SlotRef, to: SlotRef) {
		if (from.loc === to.loc && from.index === to.index) return;
		const source = this.get(from.loc);
		const target = this.get(to.loc);
		const moving = source[from.index];
		const displaced = target[to.index];
		if (from.loc !== to.loc && moving) {
			const existing = target.find((slot): slot is Slot => slot?.itemId === moving.itemId);
			if (existing) {
				const n = Math.min(moving.count, MAX_COUNT - existing.count);
				existing.count += n;
				if (n === moving.count) source[from.index] = null;
				else moving.count -= n;
				this.save();
				return;
			}
		}
		if (
			from.loc !== to.loc &&
			displaced &&
			source.some((slot, i) => i !== from.index && slot?.itemId === displaced.itemId)
		) {
			return;
		}
		[source[from.index], target[to.index]] = [target[to.index], source[from.index]];
		this.save();
	}

	private save() {
		if (typeof localStorage === 'undefined') return;
		localStorage.setItem(KEY, JSON.stringify({ bag: this.bag, pc: this.pc }));
	}
}

export const inventory = new Inventory();
