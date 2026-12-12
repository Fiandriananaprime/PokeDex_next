import { calculateMmr } from "./pokemon";

export interface PokemonDetailStat {
  name: string;
  value: number;
  effort: number;
  max: number;
}

export interface EvolutionEntry {
  id: number;
  name: string;
  animatedSpriteUrl: string;
  evolvesTo: EvolutionEntry[];
  requirements: string[];
}

export interface PokemonAbility {
  name: string;
  isHidden: boolean;
  effect: string;
}

export interface PokemonMoveDetail {
  method: string;
  versionGroup: string;
  level: number;
}

export interface PokemonMove {
  name: string;
  details: PokemonMoveDetail[];
}

export interface PokemonTypeMatchup {
  name: string;
  multiplier: number;
}

export interface PokemonHeldItem {
  name: string;
  localizedName: string;
  image: string | null;
  versions: { name: string; rarity: number }[];
}

export interface PokemonEncounter {
  area: string;
  versions: {
    name: string;
    chance: number;
    details: {
      method: string;
      minLevel: number;
      maxLevel: number;
      chance: number;
      conditions: string[];
    }[];
  }[];
}

export interface PokemonDetail {
  id: number;
  name: string;
  localizedName: string;
  genus: string;
  height: number;
  weight: number;
  baseExperience: number | null;
  order: number;
  isDefault: boolean;
  types: string[];
  abilities: PokemonAbility[];
  stats: PokemonDetailStat[];
  mmr: number;
  normalImage: string;
  shinyImage: string | null;
  cries: { latest: string | null; legacy: string | null };
  description: string;
  flavorEntries: { version: string; language: string; text: string }[];
  evolution: EvolutionEntry;
  evolvesFrom: string | null;
  isBaby: boolean;
  isLegendary: boolean;
  isMythical: boolean;
  hasGenderDifferences: boolean;
  formsSwitchable: boolean;
  genderRate: number;
  captureRate: number;
  baseHappiness: number;
  hatchCounter: number;
  growthRate: string;
  eggGroups: string[];
  habitat: string | null;
  color: string;
  shape: string | null;
  generation: string;
  pokedexNumbers: { pokedex: string; entryNumber: number }[];
  varieties: { name: string; isDefault: boolean }[];
  forms: string[];
  typeMatchups: PokemonTypeMatchup[];
  moves: PokemonMove[];
  heldItems: PokemonHeldItem[];
  gameIndices: { name: string; number: number }[];
  encounters: PokemonEncounter[];
  sprites: { label: string; url: string }[];
}

const API_URL = "https://pokeapi.co/api/v2";
const STAT_MAXIMUMS: Record<string, number> = {
  hp: 255,
  attack: 190,
  defense: 250,
  "special-attack": 194,
  "special-defense": 250,
  speed: 200,
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function readName(value: unknown, context: string): string {
  if (!isRecord(value) || typeof value.name !== "string") {
    throw new Error(`PokéAPI returned invalid ${context}.`);
  }

  return value.name;
}

function displayName(value: string): string {
  return value.replace(/-/g, " ");
}

async function fetchJson(url: string, signal: AbortSignal): Promise<unknown> {
  let response: Response;

  try {
    response = await fetch(url, { signal });
  } catch (error) {
    if (signal.aborted) {
      throw error;
    }

    throw new Error("Could not reach PokéAPI. Check your connection.");
  }

  if (!response.ok) {
    if (response.status === 404) {
      throw new Error("This Pokémon could not be found.");
    }

    throw new Error(`PokéAPI returned an error (HTTP ${response.status}).`);
  }

  return response.json();
}

function parseEvolutionRequirements(value: unknown): string[] {
  if (!Array.isArray(value)) {
    return [];
  }

  const parsed = value.flatMap((entry) => {
    if (!isRecord(entry)) {
      return [];
    }

    const requirements: string[] = [];
    const trigger = isRecord(entry.trigger) ? entry.trigger.name : null;
    const triggerLabels: Record<string, string> = {
      "level-up": "Level up",
      trade: "Trade",
      "use-item": "Use an item",
      shed: "Shed",
      "spin": "Spin",
      "tower-of-darkness": "Tower of Darkness",
      "tower-of-waters": "Tower of Waters",
      "three-critical-hits": "Three critical hits",
      "take-damage": "Take damage",
      "other": "Special condition",
      "agile-style-move": "Agile style",
      "strong-style-move": "Strong style",
      "recoil-damage": "Recoil damage",
    };

    if (typeof trigger === "string") {
      requirements.push(triggerLabels[trigger] ?? displayName(trigger));
    }

    if (typeof entry.min_level === "number") {
      requirements.push(`Level ${entry.min_level} or higher`);
    }
    if (isRecord(entry.item) && typeof entry.item.name === "string") {
      requirements.push(`Item: ${displayName(entry.item.name)}`);
    }
    if (isRecord(entry.held_item) && typeof entry.held_item.name === "string") {
      requirements.push(`Held item: ${displayName(entry.held_item.name)}`);
    }
    if (isRecord(entry.known_move) && typeof entry.known_move.name === "string") {
      requirements.push(`Move: ${displayName(entry.known_move.name)}`);
    }
    if (
      isRecord(entry.known_move_type) &&
      typeof entry.known_move_type.name === "string"
    ) {
      requirements.push(`Move of type ${displayName(entry.known_move_type.name)}`);
    }
    if (isRecord(entry.location) && typeof entry.location.name === "string") {
      requirements.push(`Location: ${displayName(entry.location.name)}`);
    }
    if (typeof entry.min_happiness === "number") {
      requirements.push(`Happiness ≥ ${entry.min_happiness}`);
    }
    if (typeof entry.min_beauty === "number") {
      requirements.push(`Beauty ≥ ${entry.min_beauty}`);
    }
    if (typeof entry.min_affection === "number") {
      requirements.push(`Affection ≥ ${entry.min_affection}`);
    }
    if (typeof entry.time_of_day === "string" && entry.time_of_day) {
      requirements.push(`Time: ${entry.time_of_day === "day" ? "day" : "night"}`);
    }
    if (typeof entry.gender === "number") {
      requirements.push(entry.gender === 1 ? "Female" : "Male");
    }
    if (typeof entry.needs_overworld_rain === "boolean" && entry.needs_overworld_rain) {
      requirements.push("During rain");
    }
    if (
      typeof entry.relative_physical_stats === "number" &&
      entry.relative_physical_stats !== 0
    ) {
      requirements.push(
        entry.relative_physical_stats > 0
          ? "Attack higher than Defense"
          : "Defense higher than Attack",
      );
    }
    if (typeof entry.turn_upside_down === "boolean" && entry.turn_upside_down) {
      requirements.push("Console turned upside down");
    }
    if (isRecord(entry.trade_species) && typeof entry.trade_species.name === "string") {
      requirements.push(`Trade for ${displayName(entry.trade_species.name)}`);
    }

    return [requirements.join(" · ")].filter(Boolean);
  });

  return Array.from(new Set(parsed));
}

function parseEvolution(value: unknown): EvolutionEntry {
  if (!isRecord(value) || !isRecord(value.species)) {
    throw new Error("PokéAPI returned invalid evolution data.");
  }

  const { name, url } = value.species;
  const evolvesTo = value.evolves_to;

  if (
    typeof name !== "string" ||
    typeof url !== "string" ||
    !Array.isArray(evolvesTo)
  ) {
    throw new Error("PokéAPI returned incomplete evolution data.");
  }

  const idMatch = url.match(/\/(\d+)\/?$/);

  if (!idMatch) {
    throw new Error("PokéAPI returned an invalid species URL.");
  }

  const id = Number(idMatch[1]);

  return {
    id,
    name,
    animatedSpriteUrl: `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/versions/generation-v/black-white/animated/${id}.gif`,
    evolvesTo: evolvesTo.map(parseEvolution),
    requirements: parseEvolutionRequirements(value.evolution_details),
  };
}

function parseLocalizedName(value: unknown, field: string, language: string): string | null {
  if (!Array.isArray(value)) {
    return null;
  }

  const entry = value.find(
    (item) =>
      isRecord(item) &&
      isRecord(item.language) &&
      item.language.name === language &&
      typeof item[field] === "string",
  );

  return isRecord(entry) && typeof entry[field] === "string"
    ? entry[field]
    : null;
}

function cleanFlavorText(value: string): string {
  return value.replace(/[\n\f\r]+/g, " ").replace(/\s+/g, " ").trim();
}

function parseFlavorEntries(value: unknown): PokemonDetail["flavorEntries"] {
  if (!Array.isArray(value)) {
    throw new Error("PokéAPI returned invalid Pokédex entries.");
  }

  const entries = value.flatMap((entry) => {
    if (
      !isRecord(entry) ||
      typeof entry.flavor_text !== "string" ||
      !isRecord(entry.language) ||
      typeof entry.language.name !== "string" ||
      !isRecord(entry.version) ||
      typeof entry.version.name !== "string"
    ) {
      return [];
    }

    return [{
      version: displayName(entry.version.name),
      language: entry.language.name,
      text: cleanFlavorText(entry.flavor_text),
    }];
  });
  const englishEntries = entries.filter((entry) => entry.language === "en");
  const selectedEntries = englishEntries.length
    ? englishEntries
    : entries.filter((entry) => entry.language === "fr");
  const seen = new Set<string>();

  return selectedEntries.filter((entry) => {
    const key = `${entry.version}:${entry.text}`;

    if (seen.has(key)) {
      return false;
    }

    seen.add(key);
    return true;
  });
}

function parseAbilities(value: unknown, details: unknown[]): PokemonAbility[] {
  if (!Array.isArray(value)) {
    throw new Error("PokéAPI returned invalid abilities.");
  }

  return value.map((entry) => {
    if (
      !isRecord(entry) ||
      !isRecord(entry.ability) ||
      typeof entry.ability.name !== "string" ||
      typeof entry.is_hidden !== "boolean"
    ) {
      throw new Error("PokéAPI returned an incomplete ability.");
    }

    const abilityName = entry.ability.name;
    const data = details.find((item) => isRecord(item) && item.name === abilityName);
    const effects = isRecord(data) && Array.isArray(data.effect_entries)
      ? data.effect_entries
      : [];
    const effect = effects.find(
      (item) => isRecord(item) && isRecord(item.language) && item.language.name === "en",
    ) ?? effects.find(
      (item) => isRecord(item) && isRecord(item.language) && item.language.name === "fr",
    );

    return {
      name: displayName(entry.ability.name),
      isHidden: entry.is_hidden,
      effect: isRecord(effect) && typeof effect.short_effect === "string"
        ? effect.short_effect
        : "No description available.",
    };
  });
}

function parseMoves(value: unknown): PokemonMove[] {
  if (!Array.isArray(value)) {
    throw new Error("PokéAPI returned an invalid move list.");
  }

  return value.map((entry) => {
    if (
      !isRecord(entry) ||
      !isRecord(entry.move) ||
      typeof entry.move.name !== "string" ||
      !Array.isArray(entry.version_group_details)
    ) {
      throw new Error("PokéAPI returned an incomplete move.");
    }

    const details = entry.version_group_details.flatMap((detail) => {
      if (
        !isRecord(detail) ||
        !isRecord(detail.move_learn_method) ||
        typeof detail.move_learn_method.name !== "string" ||
        !isRecord(detail.version_group) ||
        typeof detail.version_group.name !== "string" ||
        typeof detail.level_learned_at !== "number"
      ) {
        return [];
      }

      return [{
        method: displayName(detail.move_learn_method.name),
        versionGroup: displayName(detail.version_group.name),
        level: detail.level_learned_at,
      }];
    });

    return { name: displayName(entry.move.name), details };
  });
}

function parseTypeMatchups(types: unknown[], typeDetails: unknown[]): PokemonTypeMatchup[] {
  const typeNames = types.map((item) => {
    if (!isRecord(item) || !isRecord(item.type)) {
      throw new Error("PokéAPI returned an invalid type.");
    }

    return readName(item.type, "type");
  });
  const factors = new Map<string, number>();

  for (const typeName of typeNames) {
    const typeData = typeDetails.find((item) => isRecord(item) && item.name === typeName);

    if (!isRecord(typeData) || !isRecord(typeData.damage_relations)) {
      throw new Error("PokéAPI returned invalid type relations.");
    }

    const relations = typeData.damage_relations;
    const relationGroups = [
      { key: "double_damage_from", factor: 2 },
      { key: "half_damage_from", factor: 0.5 },
      { key: "no_damage_from", factor: 0 },
    ];

    for (const relation of relationGroups) {
      const entries = relations[relation.key];

      if (!Array.isArray(entries)) {
        throw new Error("PokéAPI returned incomplete type relations.");
      }

      for (const entry of entries) {
        const name = readName(entry, "damage type");
        factors.set(name, (factors.get(name) ?? 1) * relation.factor);
      }
    }
  }

  return Array.from(factors, ([name, multiplier]) => ({ name, multiplier }))
    .sort((a, b) => a.name.localeCompare(b.name));
}

function parseHeldItems(value: unknown, details: unknown[]): PokemonHeldItem[] {
  if (!Array.isArray(value)) {
    throw new Error("PokéAPI returned invalid held items.");
  }

  return value.map((entry) => {
    if (
      !isRecord(entry) ||
      !isRecord(entry.item) ||
      typeof entry.item.name !== "string"
    ) {
      throw new Error("PokéAPI returned an incomplete held item.");
    }

    const itemName = entry.item.name;
    const itemData = details.find(
      (item) => isRecord(item) && item.name === itemName,
    );
    const image =
      isRecord(itemData) &&
      isRecord(itemData.sprites) &&
      typeof itemData.sprites.default === "string"
        ? itemData.sprites.default
        : null;
    const versions = Array.isArray(entry.version_details)
      ? entry.version_details.flatMap((detail) => {
          if (
            !isRecord(detail) ||
            !isRecord(detail.version) ||
            typeof detail.version.name !== "string" ||
            typeof detail.rarity !== "number"
          ) {
            return [];
          }

          return [{ name: displayName(detail.version.name), rarity: detail.rarity }];
        })
      : [];

    return {
      name: displayName(itemName),
      localizedName:
        parseLocalizedName(isRecord(itemData) ? itemData.names : null, "name", "en") ??
        displayName(itemName),
      image,
      versions,
    };
  });
}

function parseEncounters(value: unknown): PokemonEncounter[] {
  if (!Array.isArray(value)) {
    throw new Error("PokéAPI returned invalid encounter locations.");
  }

  return value.flatMap((entry) => {
    if (
      !isRecord(entry) ||
      !isRecord(entry.location_area) ||
      typeof entry.location_area.name !== "string" ||
      !Array.isArray(entry.version_details)
    ) {
      return [];
    }

    const versions = entry.version_details.flatMap((detail) => {
      if (
        !isRecord(detail) ||
        !isRecord(detail.version) ||
        typeof detail.version.name !== "string" ||
        !Array.isArray(detail.encounter_details)
      ) {
        return [];
      }

      const encounterDetails = detail.encounter_details.flatMap((encounter) => {
        if (
          !isRecord(encounter) ||
          !isRecord(encounter.method) ||
          typeof encounter.method.name !== "string" ||
          typeof encounter.min_level !== "number" ||
          typeof encounter.max_level !== "number" ||
          typeof encounter.chance !== "number"
        ) {
          return [];
        }

        const conditions = Array.isArray(encounter.condition_values)
          ? encounter.condition_values.flatMap((condition) =>
              isRecord(condition) && typeof condition.name === "string"
                ? [displayName(condition.name)]
                : [],
            )
          : [];

        return [{
          method: displayName(encounter.method.name),
          minLevel: encounter.min_level,
          maxLevel: encounter.max_level,
          chance: encounter.chance,
          conditions,
        }];
      });

      return [{
        name: displayName(detail.version.name),
        chance: typeof detail.max_chance === "number" ? detail.max_chance : 0,
        details: encounterDetails,
      }];
    });

    return [{ area: displayName(entry.location_area.name), versions }];
  });
}

function parseSpriteGallery(value: unknown): PokemonDetail["sprites"] {
  const sprites: PokemonDetail["sprites"] = [];
  const seen = new Set<string>();

  function visit(current: unknown, path: string): void {
    if (typeof current === "string" && current.startsWith("https://")) {
      if (!seen.has(current)) {
        seen.add(current);
        sprites.push({
          label: path.replace(/^sprites\.?/, "").replace(/\./g, " · ").replace(/_/g, " "),
          url: current,
        });
      }
      return;
    }

    if (Array.isArray(current)) {
      current.forEach((item, index) => visit(item, `${path}.${index + 1}`));
      return;
    }

    if (isRecord(current)) {
      Object.entries(current).forEach(([key, item]) =>
        visit(item, path ? `${path}.${key}` : key),
      );
    }
  }

  visit(value, "sprites");
  return sprites;
}

function parseEvolutionChain(value: unknown): EvolutionEntry {
  if (!isRecord(value) || !value.chain) {
    throw new Error("PokéAPI returned an invalid evolution chain.");
  }

  return parseEvolution(value.chain);
}

export async function fetchPokemonDetail(
  name: string,
  signal: AbortSignal,
): Promise<PokemonDetail> {
  const rawPokemon = await fetchJson(
    `${API_URL}/pokemon/${encodeURIComponent(name.toLowerCase())}`,
    signal,
  );

  if (!isRecord(rawPokemon)) {
    throw new Error("PokéAPI returned invalid Pokémon data.");
  }

  const rawStats = rawPokemon.stats;
  const rawTypes = rawPokemon.types;
  const rawAbilities = rawPokemon.abilities;
  const rawSprites = rawPokemon.sprites;
  const species = rawPokemon.species;
  const rawMoves = rawPokemon.moves;
  const rawForms = rawPokemon.forms;
  const rawGames = rawPokemon.game_indices;
  const rawHeldItems = rawPokemon.held_items;
  const encountersUrl = rawPokemon.location_area_encounters;
  const cries = rawPokemon.cries;

  if (
    typeof rawPokemon.id !== "number" ||
    typeof rawPokemon.name !== "string" ||
    typeof rawPokemon.height !== "number" ||
    typeof rawPokemon.weight !== "number" ||
    typeof rawPokemon.order !== "number" ||
    typeof rawPokemon.is_default !== "boolean" ||
    !isRecord(species) ||
    typeof species.url !== "string" ||
    !Array.isArray(rawStats) ||
    !Array.isArray(rawTypes) ||
    !Array.isArray(rawAbilities) ||
    !Array.isArray(rawMoves) ||
    !Array.isArray(rawForms) ||
    !Array.isArray(rawGames) ||
    !Array.isArray(rawHeldItems) ||
    !isRecord(rawSprites) ||
    !isRecord(cries) ||
    typeof encountersUrl !== "string"
  ) {
    throw new Error("PokéAPI returned incomplete Pokémon data.");
  }

  const stats = rawStats.map((item) => {
    if (
      !isRecord(item) ||
      typeof item.base_stat !== "number" ||
      typeof item.effort !== "number" ||
      !isRecord(item.stat) ||
      typeof item.stat.name !== "string" ||
      !(item.stat.name in STAT_MAXIMUMS)
    ) {
      throw new Error("PokéAPI returned invalid stats.");
    }

    return {
      name: item.stat.name,
      value: item.base_stat,
      effort: item.effort,
      max: STAT_MAXIMUMS[item.stat.name],
    };
  });

  const types = rawTypes.map((item) => {
    if (!isRecord(item) || !isRecord(item.type) || typeof item.type.name !== "string") {
      throw new Error("PokéAPI returned invalid types.");
    }

    return item.type.name;
  });

  if (stats.length !== 6 || types.length === 0) {
    throw new Error("PokéAPI returned incomplete stats or types.");
  }

  const normalImage =
    isRecord(rawSprites.other) &&
    isRecord(rawSprites.other["official-artwork"]) &&
    typeof rawSprites.other["official-artwork"].front_default === "string"
      ? rawSprites.other["official-artwork"].front_default
      : typeof rawSprites.front_default === "string"
        ? rawSprites.front_default
        : null;
  const shinyImage =
    isRecord(rawSprites.other) &&
    isRecord(rawSprites.other["official-artwork"]) &&
    typeof rawSprites.other["official-artwork"].front_shiny === "string"
      ? rawSprites.other["official-artwork"].front_shiny
      : typeof rawSprites.front_shiny === "string"
        ? rawSprites.front_shiny
        : null;

  if (!normalImage) {
    throw new Error("PokéAPI has no image for this Pokémon.");
  }

  const typeUrls = rawTypes.map((item) => {
    if (!isRecord(item) || !isRecord(item.type) || typeof item.type.url !== "string") {
      throw new Error("PokéAPI returned an invalid type URL.");
    }
    return item.type.url;
  });
  const abilityUrls = rawAbilities.map((item) => {
    if (!isRecord(item) || !isRecord(item.ability) || typeof item.ability.url !== "string") {
      throw new Error("PokéAPI returned an invalid ability URL.");
    }
    return item.ability.url;
  });
  const heldItemUrls = rawHeldItems.map((entry) => {
    if (
      !isRecord(entry) ||
      !isRecord(entry.item) ||
      typeof entry.item.url !== "string"
    ) {
      throw new Error("PokéAPI returned an invalid item URL.");
    }

    return entry.item.url;
  });

  const [speciesData, typeDetails, abilityDetails, rawEncounters, heldItemDetails] = await Promise.all([
    fetchJson(species.url, signal),
    Promise.all(typeUrls.map((url) => fetchJson(url, signal))),
    Promise.all(abilityUrls.map((url) => fetchJson(url, signal))),
    fetchJson(encountersUrl, signal),
    Promise.all(heldItemUrls.map((url) => fetchJson(url, signal))),
  ]);

  if (!isRecord(speciesData) || !isRecord(speciesData.evolution_chain)) {
    throw new Error("PokéAPI returned invalid species data.");
  }

  const evolutionUrl = speciesData.evolution_chain.url;
  if (typeof evolutionUrl !== "string") {
    throw new Error("PokéAPI returned an invalid evolution URL.");
  }

  const rawEvolution = await fetchJson(evolutionUrl, signal);
  const flavorEntries = parseFlavorEntries(speciesData.flavor_text_entries);
  const defaultName = typeof speciesData.name === "string"
    ? displayName(speciesData.name)
    : displayName(rawPokemon.name);
  const pokedexNumbers = Array.isArray(speciesData.pokedex_numbers)
    ? speciesData.pokedex_numbers.flatMap((entry) => {
        if (
          !isRecord(entry) ||
          !isRecord(entry.pokedex) ||
          typeof entry.pokedex.name !== "string" ||
          typeof entry.entry_number !== "number"
        ) {
          return [];
        }

        return [{
          pokedex: displayName(entry.pokedex.name),
          entryNumber: entry.entry_number,
        }];
      })
    : [];
  const varieties = Array.isArray(speciesData.varieties)
    ? speciesData.varieties.flatMap((entry) => {
        if (
          !isRecord(entry) ||
          !isRecord(entry.pokemon) ||
          typeof entry.pokemon.name !== "string" ||
          typeof entry.is_default !== "boolean"
        ) {
          return [];
        }

        return [{ name: entry.pokemon.name, isDefault: entry.is_default }];
      })
    : [];
  const forms = rawForms.flatMap((entry) =>
    isRecord(entry) && typeof entry.name === "string"
      ? [displayName(entry.name)]
      : [],
  );
  const gameIndices = rawGames.flatMap((entry) => {
    if (
      !isRecord(entry) ||
      !isRecord(entry.version) ||
      typeof entry.version.name !== "string" ||
      typeof entry.game_index !== "number"
    ) {
      return [];
    }

    return [{ name: displayName(entry.version.name), number: entry.game_index }];
  });
  return {
    id: rawPokemon.id,
    name: rawPokemon.name,
    localizedName: parseLocalizedName(speciesData.names, "name", "en") ?? defaultName,
    genus: parseLocalizedName(speciesData.genera, "genus", "en") ?? "Pokémon",
    height: rawPokemon.height,
    weight: rawPokemon.weight,
    baseExperience:
      typeof rawPokemon.base_experience === "number" ? rawPokemon.base_experience : null,
    order: rawPokemon.order,
    isDefault: rawPokemon.is_default,
    types,
    abilities: parseAbilities(rawAbilities, abilityDetails),
    stats,
    mmr: calculateMmr(stats.map((stat) => stat.value)),
    normalImage,
    shinyImage,
    cries: {
      latest: typeof cries.latest === "string" ? cries.latest : null,
      legacy: typeof cries.legacy === "string" ? cries.legacy : null,
    },
    description: flavorEntries[0]?.text ?? "No Pokédex entry available.",
    flavorEntries,
    evolution: parseEvolutionChain(rawEvolution),
    evolvesFrom:
      isRecord(speciesData.evolves_from_species) &&
      typeof speciesData.evolves_from_species.name === "string"
        ? displayName(speciesData.evolves_from_species.name)
        : null,
    isBaby: speciesData.is_baby === true,
    isLegendary: speciesData.is_legendary === true,
    isMythical: speciesData.is_mythical === true,
    hasGenderDifferences: speciesData.has_gender_differences === true,
    formsSwitchable: speciesData.forms_switchable === true,
    genderRate: typeof speciesData.gender_rate === "number" ? speciesData.gender_rate : -1,
    captureRate: typeof speciesData.capture_rate === "number" ? speciesData.capture_rate : 0,
    baseHappiness: typeof speciesData.base_happiness === "number" ? speciesData.base_happiness : 0,
    hatchCounter: typeof speciesData.hatch_counter === "number" ? speciesData.hatch_counter : 0,
    growthRate: isRecord(speciesData.growth_rate) && typeof speciesData.growth_rate.name === "string"
      ? displayName(speciesData.growth_rate.name)
      : "unknown",
    eggGroups: Array.isArray(speciesData.egg_groups)
      ? speciesData.egg_groups.flatMap((entry) =>
          isRecord(entry) && typeof entry.name === "string"
            ? [displayName(entry.name)]
            : [],
        )
      : [],
    habitat: isRecord(speciesData.habitat) && typeof speciesData.habitat.name === "string"
      ? displayName(speciesData.habitat.name)
      : null,
    color: isRecord(speciesData.color) && typeof speciesData.color.name === "string"
      ? displayName(speciesData.color.name)
      : "unknown",
    shape: isRecord(speciesData.shape) && typeof speciesData.shape.name === "string"
      ? displayName(speciesData.shape.name)
      : null,
    generation: isRecord(speciesData.generation) && typeof speciesData.generation.name === "string"
      ? displayName(speciesData.generation.name)
      : "unknown",
    pokedexNumbers,
    varieties,
    forms,
    typeMatchups: parseTypeMatchups(rawTypes, typeDetails),
    moves: parseMoves(rawMoves),
    heldItems: parseHeldItems(rawHeldItems, heldItemDetails),
    gameIndices,
    encounters: parseEncounters(rawEncounters),
    sprites: parseSpriteGallery(rawSprites),
  };
}
