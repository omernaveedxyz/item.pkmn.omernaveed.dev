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

function clean(value: unknown, size: number): Storage {
	const out = empty(size);
	if (!Array.isArray(value)) return out;
	value.slice(0, size).forEach((slot, i) => {
		if (slot && ITEMS_BY_ID.has(slot.itemId) && slot.count > 0) {
			out[i] = { itemId: slot.itemId, count: clampCount(slot.count) };
		}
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

	// Fills existing stacks first, then empty slots. Returns the amount that did not fit.
	add(loc: Location, itemId: number, count = 1): number {
		const storage = this.get(loc);
		let left = count;
		for (const slot of storage) {
			if (left <= 0) break;
			if (slot?.itemId === itemId && slot.count < MAX_COUNT) {
				const n = Math.min(left, MAX_COUNT - slot.count);
				slot.count += n;
				left -= n;
			}
		}
		for (let i = 0; i < storage.length && left > 0; i++) {
			if (!storage[i]) {
				const n = Math.min(left, MAX_COUNT);
				storage[i] = { itemId, count: n };
				left -= n;
			}
		}
		this.save();
		return left;
	}

	put(ref: SlotRef, itemId: number, count: number): boolean {
		const storage = this.get(ref.loc);
		if (storage[ref.index]) return false;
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
	move(from: SlotRef, to: SlotRef) {
		if (from.loc === to.loc && from.index === to.index) return;
		const source = this.get(from.loc);
		const target = this.get(to.loc);
		[source[from.index], target[to.index]] = [target[to.index], source[from.index]];
		this.save();
	}

	private save() {
		if (typeof localStorage === 'undefined') return;
		localStorage.setItem(KEY, JSON.stringify({ bag: this.bag, pc: this.pc }));
	}
}

export const inventory = new Inventory();
