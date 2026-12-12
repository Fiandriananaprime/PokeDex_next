export interface PokemonEntry {
  id: number;
  name: string;
  stat: number[];
  types: string[];
  mmr: number;
  isRoot: boolean;
  speciesUrl: string;
}

export const POKEMON_CACHE_KEY = "pokemon-ranking";
const POKEMON_API_URL = "https://pokeapi.co/api/v2/pokemon?limit=1025";
const BATCH_SIZE = 50;

type PokemonResource = {
  url: string;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isPokemonEntry(value: unknown): value is PokemonEntry {
  return (
    isRecord(value) &&
    typeof value.id === "number" &&
    Number.isInteger(value.id) &&
    typeof value.name === "string" &&
    Array.isArray(value.stat) &&
    value.stat.every((stat) => typeof stat === "number") &&
    Array.isArray(value.types) &&
    value.types.every((type) => typeof type === "string") &&
    typeof value.mmr === "number" &&
    typeof value.isRoot === "boolean" &&
    typeof value.speciesUrl === "string"
  );
}

export function readPokemonCache(): PokemonEntry[] | null {
  const cached = window.localStorage.getItem(POKEMON_CACHE_KEY);

  if (!cached) {
    return null;
  }

  try {
    const parsed: unknown = JSON.parse(cached);

    if (
      Array.isArray(parsed) &&
      parsed.length > 0 &&
      parsed.every(isPokemonEntry)
    ) {
      return parsed;
    }
  } catch {
    window.localStorage.removeItem(POKEMON_CACHE_KEY);
    return null;
  }

  window.localStorage.removeItem(POKEMON_CACHE_KEY);
  return null;
}

export function savePokemonCache(pokemon: PokemonEntry[]): void {
  try {
    window.localStorage.setItem(POKEMON_CACHE_KEY, JSON.stringify(pokemon));
  } catch {
    throw new Error(
      "Pokémon data loaded, but could not be saved in this browser. Check available storage and try again.",
    );
  }
}

export function calculateMmr(stats: number[]): number {
  const [hp, attack, defense, specialAttack, specialDefense, speed] = stats;

  return Number(
    (
      hp * 1.25 +
      attack * 1.45 +
      defense * 1.15 +
      specialAttack * 1.45 +
      specialDefense * 1.15 +
      speed * 1.6
    ).toFixed(2),
  );
}

function parsePokemonResource(value: unknown): PokemonResource {
  if (!isRecord(value) || typeof value.url !== "string") {
    throw new Error("PokéAPI returned an invalid Pokémon list.");
  }

  return { url: value.url };
}

function parsePokemon(value: unknown): PokemonEntry {
  if (!isRecord(value)) {
    throw new Error("PokéAPI returned invalid Pokémon data.");
  }

  const stats = value.stats;
  const types = value.types;
  const species = value.species;

  if (
    typeof value.id !== "number" ||
    !Number.isInteger(value.id) ||
    typeof value.name !== "string" ||
    !Array.isArray(stats) ||
    !Array.isArray(types) ||
    !isRecord(species) ||
    typeof species.url !== "string"
  ) {
    throw new Error("PokéAPI returned incomplete Pokémon data.");
  }

  const statValues = stats.map((item) => {
    if (!isRecord(item) || typeof item.base_stat !== "number") {
      throw new Error("PokéAPI returned invalid Pokémon stats.");
    }

    return item.base_stat;
  });

  const typeNames = types.map((item) => {
    if (
      !isRecord(item) ||
      !isRecord(item.type) ||
      typeof item.type.name !== "string"
    ) {
      throw new Error("PokéAPI returned invalid Pokémon types.");
    }

    return item.type.name;
  });

  if (statValues.length < 6 || typeNames.length === 0) {
    throw new Error("PokéAPI returned incomplete Pokémon stats or types.");
  }

  return {
    id: value.id,
    name: value.name,
    stat: statValues,
    types: typeNames,
    mmr: calculateMmr(statValues),
    isRoot: false,
    speciesUrl: species.url,
  };
}

async function fetchPokemon(url: string, signal: AbortSignal): Promise<PokemonEntry> {
  const response = await fetch(url, { signal });

  if (!response.ok) {
    throw new Error(`PokéAPI could not load a Pokémon (HTTP ${response.status}).`);
  }

  return parsePokemon(await response.json());
}

export async function fetchPokemonRanking(
  signal: AbortSignal,
  onProgress: (completed: number, total: number) => void,
): Promise<PokemonEntry[]> {
  const response = await fetch(POKEMON_API_URL, { signal });

  if (!response.ok) {
    throw new Error(`PokéAPI could not load the Pokémon list (HTTP ${response.status}).`);
  }

  const payload: unknown = await response.json();

  if (!isRecord(payload) || !Array.isArray(payload.results)) {
    throw new Error("PokéAPI returned an invalid Pokémon list.");
  }

  const resources = payload.results.map(parsePokemonResource);

  if (resources.length === 0) {
    throw new Error("PokéAPI returned an empty Pokémon list.");
  }

  const pokemon: PokemonEntry[] = [];
  let completed = 0;

  for (let index = 0; index < resources.length; index += BATCH_SIZE) {
    const batch = resources.slice(index, index + BATCH_SIZE);
    const batchResults = await Promise.all(
      batch.map(async ({ url }) => {
        const entry = await fetchPokemon(url, signal);
        completed += 1;
        onProgress(completed, resources.length);
        return entry;
      }),
    );

    pokemon.push(...batchResults);
  }

  return pokemon;
}
