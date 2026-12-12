export const POKEMON_REGIONS = [
  { name: "Kanto", min: 1, max: 151 },
  { name: "Johto", min: 152, max: 251 },
  { name: "Hoenn", min: 252, max: 386 },
  { name: "Sinnoh", min: 387, max: 493 },
  { name: "Unova", min: 494, max: 649 },
  { name: "Kalos", min: 650, max: 721 },
  { name: "Alola", min: 722, max: 809 },
  { name: "Galar", min: 810, max: 905 },
  { name: "Paldea", min: 906, max: 1025 },
] as const;

export const POKEMON_TYPES = [
  { name: "normal", color: "#A8A878", emoji: "⚪" },
  { name: "fire", color: "#F08030", emoji: "🔥" },
  { name: "water", color: "#6890F0", emoji: "💧" },
  { name: "grass", color: "#78C850", emoji: "🌿" },
  { name: "electric", color: "#F8D030", emoji: "⚡" },
  { name: "ice", color: "#98D8D8", emoji: "❄️" },
  { name: "fighting", color: "#C03028", emoji: "🥊" },
  { name: "poison", color: "#A040A0", emoji: "☠️" },
  { name: "ground", color: "#E0C068", emoji: "🏜️" },
  { name: "flying", color: "#A890F0", emoji: "🪽" },
  { name: "psychic", color: "#F85888", emoji: "🔮" },
  { name: "bug", color: "#A8B820", emoji: "🐛" },
  { name: "rock", color: "#B8A038", emoji: "🪨" },
  { name: "ghost", color: "#705898", emoji: "👻" },
  { name: "dragon", color: "#7038F8", emoji: "🐉" },
  { name: "dark", color: "#705848", emoji: "🌑" },
  { name: "steel", color: "#B8B8D0", emoji: "⚙️" },
  { name: "fairy", color: "#EE99AC", emoji: "✨" },
] as const;

export const STAT_RANGES = [
  { key: "hp", label: "HP", min: 0, max: 255, index: 0 },
  { key: "attack", label: "Attack", min: 0, max: 190, index: 1 },
  { key: "defense", label: "Defense", min: 0, max: 250, index: 2 },
  { key: "speed", label: "Speed", min: 0, max: 200, index: 5 },
] as const;

export type PokemonType = (typeof POKEMON_TYPES)[number]["name"];
export type PokemonRegion = (typeof POKEMON_REGIONS)[number]["name"];
export type StatFilterKey = (typeof STAT_RANGES)[number]["key"];
export type StatRange = [number, number];
export type StatFilters = Record<StatFilterKey, StatRange>;

export function createDefaultStatFilters(): StatFilters {
  return {
    hp: [0, 255],
    attack: [0, 190],
    defense: [0, 250],
    speed: [0, 200],
  };
}
