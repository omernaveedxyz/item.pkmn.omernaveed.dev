import data from './data/items.json';

export interface Item {
	id: number;
	english: string;
	japanese: string;
	romaji: string;
}

export const ITEMS: Item[] = data;

export const ITEMS_BY_ID = new Map(ITEMS.map((item) => [item.id, item]));
