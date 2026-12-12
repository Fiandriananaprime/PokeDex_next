"use client";

import Image from "next/image";
import Link from "next/link";
import dynamic from "next/dynamic";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import type { CSSProperties } from "react";
import { readPokemonCache, type PokemonEntry } from "@/lib/pokemon";
import ElementText, { type ElementEffectType } from "../ElementText";
import { ThemeSelector, type Palette } from "../ThemeProvider";
import {
  createDefaultStatFilters,
  POKEMON_REGIONS,
  POKEMON_TYPES,
  STAT_RANGES,
  type PokemonRegion,
  type PokemonType,
  type StatFilterKey,
  type StatFilters,
  type StatRange,
} from "@/lib/pokemon-filters";
import styles from "./home.module.css";

const HeroPokeball = dynamic(() => import("../HeroPokeball"), {
  ssr: false,
  loading: () => <div className={styles.heroFallback} aria-hidden="true" />,
});

const PAGE_SIZE = 24;
type SortOrder = "none" | "asc" | "desc";
const PALETTE_EFFECTS: Record<Palette, ElementEffectType | undefined> = {
  classic: undefined,
  fire: "fire",
  water: "water",
  grass: "grass",
  electric: "electric",
  psychic: "psychic",
};

function isPalette(value: string | null): value is Palette {
  return (
    value === "classic" ||
    value === "fire" ||
    value === "water" ||
    value === "grass" ||
    value === "electric" ||
    value === "psychic"
  );
}

function getActivePaletteSnapshot(): Palette {
  const value = document
    .querySelector("[data-palette]")
    ?.getAttribute("data-palette") ?? null;

  if (!isPalette(value)) {
    throw new Error("HomePage must be rendered inside ThemeProvider.");
  }

  return value;
}

function subscribeToActivePalette(onChange: () => void) {
  const themeRoot = document.querySelector("[data-palette]");

  if (!themeRoot) {
    throw new Error("HomePage must be rendered inside ThemeProvider.");
  }

  const observer = new MutationObserver(onChange);
  observer.observe(themeRoot, {
    attributes: true,
    attributeFilter: ["data-palette"],
  });

  return () => observer.disconnect();
}

type RangeControlProps = {
  label: string;
  min: number;
  max: number;
  value: StatRange;
  onChange: (value: StatRange) => void;
};

function RangeControl({ label, min, max, value, onChange }: RangeControlProps) {
  const start = ((value[0] - min) / (max - min)) * 100;
  const end = ((value[1] - min) / (max - min)) * 100;

  return (
    <fieldset className={styles.statControl}>
      <legend>{label}</legend>
      <div className={styles.rangeLabels}>
        <span>{value[0]}</span>
        <span>{value[1]}</span>
      </div>
      <div
        className={styles.rangeTrack}
        style={{
          background: `linear-gradient(to right, #e4eaf0 ${start}%, #2a75bb ${start}%, #2a75bb ${end}%, #e4eaf0 ${end}%)`,
        }}
      >
        <input
          type="range"
          min={min}
          max={max}
          value={value[0]}
          aria-label={`${label} minimum`}
          onChange={(event) =>
            onChange([Math.min(Number(event.target.value), value[1]), value[1]])
          }
        />
        <input
          type="range"
          min={min}
          max={max}
          value={value[1]}
          aria-label={`${label} maximum`}
          onChange={(event) =>
            onChange([value[0], Math.max(Number(event.target.value), value[0])])
          }
        />
      </div>
    </fieldset>
  );
}

function ClearIcon() {
  return (
    <svg aria-hidden="true" fill="none" viewBox="0 0 16 16">
      <path
        d="m4 4 8 8m0-8-8 8"
        stroke="currentColor"
        strokeLinecap="round"
        strokeWidth="1.7"
      />
    </svg>
  );
}

export default function HomePage() {
  const router = useRouter();
  const collectionRef = useRef<HTMLElement>(null);
  const palette = useSyncExternalStore(
    subscribeToActivePalette,
    getActivePaletteSnapshot,
    () => "classic" as const,
  );
  const [pokemon, setPokemon] = useState<PokemonEntry[] | null>(null);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [error, setError] = useState<string | null>(null);
  const [sort, setSort] = useState<SortOrder>("none");
  const [selectedRegions, setSelectedRegions] = useState<PokemonRegion[]>(
    () => POKEMON_REGIONS.map((region) => region.name),
  );
  const [selectedTypes, setSelectedTypes] = useState<PokemonType[]>(
    () => POKEMON_TYPES.map((type) => type.name),
  );
  const [statFilters, setStatFilters] =
    useState<StatFilters>(createDefaultStatFilters);

  useEffect(() => {
    let active = true;

    const openArchive = async () => {
      await Promise.resolve();

      try {
        const cachedPokemon = readPokemonCache();

        if (!active) {
          return;
        }

        if (!cachedPokemon) {
          router.replace("/");
          return;
        }

        setPokemon(cachedPokemon);
      } catch (caught) {
        if (active) {
          setError(
            caught instanceof Error
              ? caught.message
              : "The saved Pokédex could not be opened.",
          );
        }
      }
    };

    void openArchive();

    return () => {
      active = false;
    };
  }, [router]);

  const filteredPokemon = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    return (pokemon ?? [])
      .filter((entry) => {
        if (!entry.name.toLowerCase().includes(normalizedSearch)) {
          return false;
        }

        const region = POKEMON_REGIONS.find(
          (item) => entry.id >= item.min && entry.id <= item.max,
        );

        if (!region || !selectedRegions.includes(region.name)) {
          return false;
        }

        if (
          !selectedTypes.some((selectedType) =>
            entry.types.some(
              (type) => type.toLowerCase() === selectedType.toLowerCase(),
            ),
          )
        ) {
          return false;
        }

        return STAT_RANGES.every(({ key, index }) => {
          const value = entry.stat[index];
          const [minimum, maximum] = statFilters[key];
          return value >= minimum && value <= maximum;
        });
      })
      .sort((first, second) => {
        if (sort === "asc") {
          return first.mmr - second.mmr;
        }

        if (sort === "desc") {
          return second.mmr - first.mmr;
        }

        return 0;
      });
  }, [pokemon, search, selectedRegions, selectedTypes, sort, statFilters]);

  const totalPages = Math.max(1, Math.ceil(filteredPokemon.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const visiblePokemon = filteredPokemon.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );

  const changePage = (nextPage: number) => {
    setPage(nextPage);
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    collectionRef.current?.scrollIntoView({
      behavior: reduceMotion ? "auto" : "smooth",
      block: "start",
    });
  };

  const updateSearch = (value: string) => {
    setSearch(value);
    setPage(1);
  };

  const toggleRegion = (region: PokemonRegion) => {
    setSelectedRegions((current) =>
      current.includes(region)
        ? current.filter((item) => item !== region)
        : [...current, region],
    );
    setPage(1);
  };

  const resetRegionFilter = () => {
    setSelectedRegions(POKEMON_REGIONS.map((region) => region.name));
    setPage(1);
  };

  const clearRegionFilter = () => {
    setSelectedRegions([]);
    setPage(1);
  };

  const toggleType = (type: PokemonType) => {
    setSelectedTypes((current) =>
      current.includes(type)
        ? current.filter((item) => item !== type)
        : [...current, type],
    );
    setPage(1);
  };

  const resetTypeFilter = () => {
    setSelectedTypes(POKEMON_TYPES.map((type) => type.name));
    setPage(1);
  };

  const clearTypeFilter = () => {
    setSelectedTypes([]);
    setPage(1);
  };

  const updateStatFilter = (key: StatFilterKey, range: StatRange) => {
    setStatFilters((current) => ({ ...current, [key]: range }));
    setPage(1);
  };

  const resetFilters = () => {
    setSearch("");
    setSelectedRegions(POKEMON_REGIONS.map((region) => region.name));
    setSelectedTypes(POKEMON_TYPES.map((type) => type.name));
    setStatFilters(createDefaultStatFilters());
    setSort("none");
    setPage(1);
  };

  const defaultStatFilters = createDefaultStatFilters();
  const customStatFilters = STAT_RANGES.filter(({ key }) => {
    const [minimum, maximum] = statFilters[key];
    const [defaultMinimum, defaultMaximum] = defaultStatFilters[key];
    return minimum !== defaultMinimum || maximum !== defaultMaximum;
  });
  const hasRegionFilter = selectedRegions.length !== POKEMON_REGIONS.length;
  const hasTypeFilter = selectedTypes.length !== POKEMON_TYPES.length;
  const activeFilterCount =
    Number(hasRegionFilter) +
    Number(hasTypeFilter) +
    customStatFilters.length +
    (sort === "none" ? 0 : 1) +
    (search.trim() ? 1 : 0);

  if (error) {
    return (
      <main className={styles.statePage}>
        <section className={styles.stateCard} role="alert">
          <span className={styles.stateMark} aria-hidden="true">
            !
          </span>
          <h1>Could not open your Pokédex</h1>
          <p>{error}</p>
          <button type="button" onClick={() => router.replace("/")}>
            Reload the archive
          </button>
        </section>
      </main>
    );
  }

  if (!pokemon) {
    return (
      <main className={styles.statePage}>
        <p className={styles.loadingText} role="status">
          Opening your Pokédex…
        </p>
      </main>
    );
  }

  return (
    <main className={styles.page} id="main-content">
      <header className={styles.topbar}>
        <Link className={styles.wordmark} href="/Home" aria-label="Pokédex home">
          <span className={styles.wordmarkBall} aria-hidden="true" />
          Pokédex
        </Link>
        <div className={styles.headerActions}>
          <ThemeSelector />
          <span className={styles.archiveLabel}>NATIONAL ARCHIVE</span>
        </div>
      </header>

      <section className={styles.hero} aria-labelledby="home-title">
        <div className={styles.heroCopy}>
          <p className={styles.kicker}>THE WORLD OF POKÉMON, AT A GLANCE</p>
          <h1 id="home-title">
            <ElementText
              type={PALETTE_EFFECTS[palette]}
              text="EVERY POKÉMON"
              className={styles.heroText}
              textClassName={styles.heroTextContent}
              intensity={0.9}
            />
            <br />
            <span className={styles.heroAccent}>One place.</span>
          </h1>
          <p className={styles.intro}>
            Explore stats and types from the complete National Pokédex.
          </p>
        </div>
        <div className={styles.heroOrb}>
          <HeroPokeball />
        </div>
      </section>

      <section
        ref={collectionRef}
        className={styles.collection}
        aria-labelledby="collection-title"
      >
        <div className={styles.collectionHeader}>
          <div>
            <p className={styles.kicker}>YOUR FIELD GUIDE</p>
            <h2 id="collection-title">Pokémon index</h2>
          </div>
          <span className={styles.totalCount} aria-live="polite" aria-atomic="true">
            {filteredPokemon.length.toLocaleString("en-US")}{" "}
            <span>{search ? "results" : "entries"}</span>
          </span>
        </div>

        <label className={styles.searchBox}>
          <svg
            aria-hidden="true"
            className={styles.searchIcon}
            fill="none"
            viewBox="0 0 24 24"
          >
            <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="1.8" />
            <path
              d="m16 16 4 4"
              stroke="currentColor"
              strokeLinecap="round"
              strokeWidth="1.8"
            />
          </svg>
          <span className={styles.visuallyHidden}>Search Pokémon by name</span>
          <input
            type="search"
            autoComplete="off"
            enterKeyHint="search"
            value={search}
            onChange={(event) => updateSearch(event.target.value)}
            placeholder="Search by name…"
          />
        </label>

        <div className={styles.filters} aria-labelledby="filters-title">
          <div className={styles.filterHeader}>
            <div>
              <p className={styles.kicker}>REFINE YOUR SEARCH</p>
              <h3 id="filters-title">Filters &amp; sorting</h3>
            </div>
            <div className={styles.filterActions}>
              <span className={styles.activeCount} aria-live="polite">
                {activeFilterCount === 0
                  ? "No filters or sort active"
                  : `${activeFilterCount} active ${activeFilterCount === 1 ? "setting" : "settings"}`}
              </span>
              <button
                type="button"
                className={styles.resetButton}
                disabled={activeFilterCount === 0}
                onClick={resetFilters}
              >
                Clear all
              </button>
            </div>
          </div>

          {activeFilterCount > 0 && (
            <div
              className={styles.activeFilters}
              role="group"
              aria-label="Active filters"
            >
              {search.trim() && (
                <button
                  className={styles.activeFilterChip}
                  type="button"
                  onClick={() => updateSearch("")}
                  aria-label={`Remove name filter ${search}`}
                >
                  Name: {search}
                  <ClearIcon />
                </button>
              )}
              {hasRegionFilter && (
                <button
                  className={styles.activeFilterChip}
                  type="button"
                  onClick={resetRegionFilter}
                  aria-label="Clear region filters"
                >
                  Regions {selectedRegions.length}/{POKEMON_REGIONS.length}
                  <ClearIcon />
                </button>
              )}
              {hasTypeFilter && (
                <button
                  className={styles.activeFilterChip}
                  type="button"
                  onClick={resetTypeFilter}
                  aria-label="Clear type filters"
                >
                  Types {selectedTypes.length}/{POKEMON_TYPES.length}
                  <ClearIcon />
                </button>
              )}
              {customStatFilters.map(({ key, label }) => (
                <button
                  className={styles.activeFilterChip}
                  type="button"
                  key={key}
                  onClick={() => updateStatFilter(key, defaultStatFilters[key])}
                  aria-label={`Reset ${label} range`}
                >
                  {label} {statFilters[key][0]}–{statFilters[key][1]}
                  <ClearIcon />
                </button>
              ))}
              {sort !== "none" && (
                <button
                  className={styles.activeFilterChip}
                  type="button"
                  onClick={() => {
                    setSort("none");
                    setPage(1);
                  }}
                  aria-label="Clear MMR sort"
                >
                  MMR {sort === "asc" ? "lowest first" : "highest first"}
                  <ClearIcon />
                </button>
              )}
            </div>
          )}

          <div className={styles.sortRow}>
            <span className={styles.filterLabel}>Sort by MMR</span>
            <div className={styles.sortButtons} role="group" aria-label="Sort by MMR">
              <button
                type="button"
                aria-pressed={sort === "asc"}
                onClick={() => {
                  setSort(sort === "asc" ? "none" : "asc");
                  setPage(1);
                }}
              >
                Lowest first
              </button>
              <button
                type="button"
                aria-pressed={sort === "desc"}
                onClick={() => {
                  setSort(sort === "desc" ? "none" : "desc");
                  setPage(1);
                }}
              >
                Highest first
              </button>
            </div>
          </div>

          <details className={styles.filterDisclosure}>
            <summary className={styles.disclosureSummary}>
              <span>Regions</span>
              <span className={styles.disclosureValue}>
                {selectedRegions.length === POKEMON_REGIONS.length
                  ? "All regions"
                  : `${selectedRegions.length} of ${POKEMON_REGIONS.length} selected`}
              </span>
            </summary>
            <div className={styles.disclosureContent}>
              <div className={styles.selectionTools}>
                <button type="button" onClick={resetRegionFilter}>
                  Select all
                </button>
                <button type="button" onClick={clearRegionFilter}>
                  Deselect all
                </button>
              </div>
              <div className={styles.regionOptions} role="group" aria-label="Filter by region">
                {POKEMON_REGIONS.map((region) => {
                  const active = selectedRegions.includes(region.name);

                  return (
                    <button
                      className={styles.regionButton}
                      type="button"
                      key={region.name}
                      aria-pressed={active}
                      onClick={() => toggleRegion(region.name)}
                    >
                      {region.name}
                    </button>
                  );
                })}
              </div>
            </div>
          </details>

          <details className={styles.filterDisclosure}>
            <summary className={styles.disclosureSummary}>
              <span>Types</span>
              <span className={styles.disclosureValue}>
                {selectedTypes.length === POKEMON_TYPES.length
                  ? "All types"
                  : `${selectedTypes.length} of ${POKEMON_TYPES.length} selected`}
              </span>
            </summary>
            <div className={styles.disclosureContent}>
              <div className={styles.selectionTools}>
                <button
                  type="button"
                  onClick={resetTypeFilter}>
                  Select all
                </button>
                <button type="button" onClick={clearTypeFilter}>
                  Deselect all
                </button>
              </div>
              <div className={styles.typeOptions} role="group" aria-label="Filter by type">
                {POKEMON_TYPES.map((type) => {
                  const active = selectedTypes.includes(type.name);
                  const typeStyle = {
                    "--filter-color": type.color,
                  } as CSSProperties & { "--filter-color": string };

                  return (
                    <button
                      className={styles.typeButton}
                      type="button"
                      key={type.name}
                      style={typeStyle}
                      aria-pressed={active}
                      onClick={() => toggleType(type.name)}
                    >
                      <span className={styles.typeEmoji} aria-hidden="true">
                        {type.emoji}
                      </span>
                      {type.name}
                    </button>
                  );
                })}
              </div>
            </div>
          </details>

          <details className={styles.filterDisclosure}>
            <summary className={styles.disclosureSummary}>
              <span>Base stats</span>
              <span className={styles.disclosureValue}>
                {customStatFilters.length === 0
                  ? "Any value"
                  : `${customStatFilters.length} ranges set`}
              </span>
            </summary>
            <div className={styles.disclosureContent}>
              <div className={styles.statsGrid}>
                {STAT_RANGES.map(({ key, label, min, max }) => (
                  <RangeControl
                    key={key}
                    label={label}
                    min={min}
                    max={max}
                    value={statFilters[key]}
                    onChange={(range) => updateStatFilter(key, range)}
                  />
                ))}
              </div>
            </div>
          </details>
        </div>

        {visiblePokemon.length > 0 ? (
          <div className={styles.grid}>
            {visiblePokemon.map((entry) => (
              <Link
                className={styles.cardLink}
                href={`/pokemon/${encodeURIComponent(entry.name)}`}
                key={entry.id}
                aria-label={`View ${entry.name} details`}
              >
                <article className={styles.card}>
                  <div className={styles.cardTop}>
                    <span className={styles.number}>
                      #{String(entry.id).padStart(4, "0")}
                    </span>
                    <span className={styles.score}>MMR {entry.mmr}</span>
                  </div>
                  <div className={styles.spriteStage}>
                    <span className={styles.spriteHalo} aria-hidden="true" />
                    <Image
                      className={styles.sprite}
                      src={`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${entry.id}.png`}
                      alt=""
                      width={112}
                      height={112}
                      unoptimized
                    />
                  </div>
                  <h3>{entry.name}</h3>
                  <div className={styles.types}>
                    {entry.types.map((type) => {
                      const typeInfo = POKEMON_TYPES.find(
                        (candidate) =>
                          candidate.name === type.toLowerCase(),
                      );
                      const typeStyle = typeInfo
                        ? ({
                            "--type-color": typeInfo.color,
                          } as CSSProperties & { "--type-color": string })
                        : undefined;

                      return (
                        <span
                          className={styles.typeBadge}
                          key={type}
                          style={typeStyle}
                        >
                          {typeInfo && (
                            <span
                              className={styles.typeBadgeEmoji}
                              aria-hidden="true"
                            >
                              {typeInfo.emoji}
                            </span>
                          )}
                          {type}
                        </span>
                      );
                    })}
                  </div>
                </article>
              </Link>
            ))}
          </div>
        ) : (
          <div className={styles.emptyState}>
            <span aria-hidden="true">?</span>
            <h3>No Pokémon found</h3>
            <p>Try another name or reset the filters.</p>
            <button type="button" onClick={resetFilters}>
              Reset filters
            </button>
          </div>
        )}

        {totalPages > 1 && (
          <nav className={styles.pagination} aria-label="Pokémon pages">
          <button
            type="button"
            onClick={() => changePage(Math.max(1, currentPage - 1))}
            disabled={currentPage === 1}
          >
            Previous
          </button>
          <span aria-live="polite">
            Page <strong>{currentPage}</strong> of {totalPages}
          </span>
          <button
            type="button"
            onClick={() => changePage(Math.min(totalPages, currentPage + 1))}
            disabled={currentPage === totalPages}
          >
            Next
          </button>
          </nav>
        )}
      </section>
      <footer className={styles.footer}>
        <span>Made for curious trainers.</span>
        <div className={styles.attributions}>
          <a href="https://pokeapi.co/" target="_blank" rel="noreferrer">
            Data by PokéAPI
          </a>
          <a
            href="https://sketchfab.com/3d-models/pokeball-animated-a1f5d0bac5b74b73adc7d7d1eddc64d3"
            target="_blank"
            rel="noreferrer"
          >
            Poké Ball model by Ahsan Faraz · CC BY 4.0
          </a>
        </div>
      </footer>
    </main>
  );
}
