// Builds src/lib/data/items.json. Japanese item names are the in-game strings
// from the Japanese Blue disassembly (Narishma-gb/pokeblue). Romaji comes from
// the pokejisho dataset. Only items that exist in Generation I are kept.
// Run with: pnpm build:items

import { writeFile, mkdir } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROMAJI_SOURCE = 'https://pokejisho.com/js/jisho-data.js';
const NAMES_SOURCE = 'https://raw.githubusercontent.com/Narishma-gb/pokeblue/master/data/items/names.asm';
const OUT = join(dirname(fileURLToPath(import.meta.url)), '..', 'src/lib/data/items.json');

// Bulbapedia "List of items by index number in Generation I" (English names).
const GEN1 = [
	[1, 'Master Ball'], [2, 'Ultra Ball'], [3, 'Great Ball'], [4, 'Poké Ball'],
	[5, 'Town Map'], [6, 'Bicycle'], [8, 'Safari Ball'], [9, 'Pokédex'],
	[10, 'Moon Stone'], [11, 'Antidote'], [12, 'Burn Heal'], [13, 'Ice Heal'],
	[14, 'Awakening'], [15, 'Parlyz Heal'], [16, 'Full Restore'], [17, 'Max Potion'],
	[18, 'Hyper Potion'], [19, 'Super Potion'], [20, 'Potion'], [29, 'Escape Rope'],
	[30, 'Repel'], [31, 'Old Amber'], [32, 'Fire Stone'], [33, 'Thunderstone'],
	[34, 'Water Stone'], [35, 'HP Up'], [36, 'Protein'], [37, 'Iron'],
	[38, 'Carbos'], [39, 'Calcium'], [40, 'Rare Candy'], [41, 'Dome Fossil'],
	[42, 'Helix Fossil'], [43, 'Secret Key'], [45, 'Bike Voucher'], [46, 'X Accuracy'],
	[47, 'Leaf Stone'], [48, 'Card Key'], [49, 'Nugget'], [50, 'PP Up'],
	[51, 'Poké Doll'], [52, 'Full Heal'], [53, 'Revive'], [54, 'Max Revive'],
	[55, 'Guard Spec.'], [56, 'Super Repel'], [57, 'Max Repel'], [58, 'Dire Hit'],
	[59, 'Coin'], [60, 'Fresh Water'], [61, 'Soda Pop'], [62, 'Lemonade'],
	[63, 'S.S. Ticket'], [64, 'Gold Teeth'], [65, 'X Attack'], [66, 'X Defend'],
	[67, 'X Speed'], [68, 'X Special'], [69, 'Coin Case'], [70, "Oak's Parcel"],
	[71, 'Itemfinder'], [72, 'Silph Scope'], [73, 'Poké Flute'], [74, 'Lift Key'],
	[75, 'Exp.All'], [76, 'Old Rod'], [77, 'Good Rod'], [78, 'Super Rod'],
	[80, 'Ether'], [81, 'Max Ether'], [82, 'Elixer'],
	[83, 'Max Elixer'],
	...[1, 2, 3, 4, 5].map((n) => [195 + n, `HM${String(n).padStart(2, '0')}`]),
	...Array.from({ length: 55 }, (_, i) => [200 + i + 1, `TM${String(i + 1).padStart(2, '0')}`])
];

// Bulbapedia name -> pokejisho english name, where they differ.
const ALIASES = {
	'Elixer': 'Elixir',
	'Max Elixer': 'Max Elixir',
	'Parlyz Heal': 'Paralyze Heal',
	'Thunderstone': 'Thunder Stone',
	'X Defend': 'X Defense',
	'X Special': 'X Sp. Atk'
};

// Romaji the pokejisho dataset does not provide.
const ROMAJI_OVERRIDES = {
	9: 'pokemonzukan',
	59: 'koin',
	71: 'daujingu mashin',
	75: 'gakushuu souchi'
};

// Item names are stored as a list of `li "..."` entries. Index 1 is the first
// entry, and the list ends at `assert_list_length`.
function parseGameNames(source) {
	const names = [];
	for (const line of source.split('\n')) {
		if (line.includes('assert_list_length')) break;
		const match = line.match(/^\tli "(.*?)"/);
		if (match) names.push(match[1]);
	}
	return names;
}

// TM and HM names are built in the game from a prefix and two full-width digits.
const fullWidth = (n) =>
	String(n).padStart(2, '0').replace(/\d/g, (d) => String.fromCharCode(0xff10 + Number(d)));
const machineName = (id) =>
	id <= 200 ? `ひでんマシン${fullWidth(id - 195)}` : `わざマシン${fullWidth(id - 200)}`;

const norm = (s) =>
	s
		.normalize('NFD')
		.replace(/\p{Diacritic}/gu, '')
		.toLowerCase()
		.replace(/[^a-z0-9]/g, '');

const [romajiRes, namesRes] = await Promise.all([fetch(ROMAJI_SOURCE), fetch(NAMES_SOURCE)]);
if (!romajiRes.ok) throw new Error(`Failed to fetch ${ROMAJI_SOURCE}: ${romajiRes.status}`);
if (!namesRes.ok) throw new Error(`Failed to fetch ${NAMES_SOURCE}: ${namesRes.status}`);

const games = parseGameNames(await namesRes.text());
if (games.length !== 83) throw new Error(`Expected 83 item names in ${NAMES_SOURCE}, found ${games.length}`);

const jisho = new Function(`${await romajiRes.text()}\nreturn jisho;`)();
const byName = new Map();
for (const e of jisho.filter((e) => e.type === 'item')) {
	const key = norm(e.english);
	if (!byName.has(key)) byName.set(key, e);
}

const missingRomaji = [];
const out = GEN1.map(([id, name]) => {
	const japanese = id >= 196 ? machineName(id) : games[id - 1];
	const target = ALIASES[name] ?? name;
	const hit = byName.get(norm(target));
	const romaji = ROMAJI_OVERRIDES[id] ?? hit?.romaji;
	if (!romaji) missingRomaji.push(`${String(id).padStart(3, '0')} ${name}`);
	return { id, english: name, japanese, romaji: romaji ?? '' };
});

await mkdir(dirname(OUT), { recursive: true });
await writeFile(OUT, JSON.stringify(out, null, '\t') + '\n');

console.log(`Wrote ${out.length} items to ${OUT}`);
if (missingRomaji.length) {
	console.warn(`Missing romaji (${missingRomaji.length}):`);
	for (const m of missingRomaji) console.warn(`  ${m}`);
	process.exitCode = 1;
}
