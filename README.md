# ITEM BAG

An offline item lookup and storage tracker for Pokémon Gen I (Japanese Blue).
Type what you see on screen to find out what an item is, or type English to find its
name. Or answer "do you see this character?" questions to narrow the list. Track what
is in your bag and PC box.

- **Lookup**: narrow-down questions (length, then characters that split the list), live search by name, English, romaji, or TM/HM number. TMs and HMs only appear when you search for them.
- **Storage**: bag (20 slots) and PC box (50 slots), stacks up to 99, drag slots to reorder, send a stack to the other storage, set counts (saved automatically).
- **Themes**: auto (follows the system), light, or dark. The header button cycles between them.
- **Offline**: a service worker caches the app. Data is bundled and inventory is saved in localStorage.

## Development

```sh
pnpm install
pnpm dev
```

## Item data

`src/lib/data/items.json` is generated from:

- the item list in Bulbapedia's [List of items by index number in Generation I](https://bulbapedia.bulbagarden.net/wiki/List_of_items_by_index_number_in_Generation_I),
- the in-game Japanese names from the Japanese Blue disassembly [`data/items/names.asm`](https://github.com/Narishma-gb/pokeblue/blob/master/data/items/names.asm), where TM and HM names are built from the same prefixes the game uses, and
- romaji from [pokejisho](https://pokejisho.com/js/jisho-data.js).

Regenerate it with:

```sh
pnpm build:items
```

The script lists any Gen I items that are missing romaji. Notes:

- **Pokédex**, **Coin**, **Itemfinder**, and **Exp.All** romaji are entered by hand in `scripts/build-items.mjs` (`ROMAJI_OVERRIDES`).
- Badges are not included because Gen I stores them as trainer flags, not bag items.

## Build and deploy (Cloudflare Pages)

The app is a fully static SvelteKit build (`@sveltejs/adapter-static`, output in `build/`).

```sh
pnpm build
pnpm deploy   # wrangler pages deploy build --project-name kata-bag
```

For git-based deploys, create a Pages project with build command `pnpm build` and output directory `build`.

Note: the Japanese text uses system fonts (Hiragino, Yu Gothic, Noto Sans JP, and so on). On a device without a Japanese font, the text will still be correct but may look different.
