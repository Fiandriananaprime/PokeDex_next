"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { CSSProperties } from "react";
import { POKEMON_TYPES } from "@/lib/pokemon-filters";
import { ThemeSelector } from "@/app/ThemeProvider";
import { fetchPokemonDetail, type PokemonDetail as PokemonDetailData } from "@/lib/pokemon-detail";
import DetailTabs from "./DetailTabs";
import AccountNav from "@/components/AccountNav";
import FavoriteButton from "@/components/FavoriteButton";
import styles from "./detail.module.css";

type Props = {
  name: string;
};

function getRegion(id: number): string {
  if (id <= 151) return "kanto";
  if (id <= 251) return "johto";
  if (id <= 386) return "hoenn";
  if (id <= 493) return "sinnoh";
  if (id <= 649) return "unova";
  if (id <= 721) return "kalos";
  if (id <= 809) return "alola";
  if (id <= 898) return "galar";
  if (id <= 905) return "hisui";
  return "paldea";
}

function getTypeColor(type: string): string {
  return POKEMON_TYPES.find((item) => item.name === type)?.color ?? "#2A75BB";
}

function DetailLoading() {
  return (
    <main className={styles.loadingPage}>
      <span className={styles.loadingBall} aria-hidden="true" />
      <p role="status">Loading Pokédex data…</p>
    </main>
  );
}

export default function PokemonDetail({ name }: Props) {
  const [pokemon, setPokemon] = useState<PokemonDetailData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isShiny, setIsShiny] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    fetchPokemonDetail(name, controller.signal)
      .then((detail) => {
        if (active) {
          setPokemon(detail);
        }
      })
      .catch((caught: unknown) => {
        if (!active || controller.signal.aborted) {
          return;
        }

        setError(
          caught instanceof Error
            ? caught.message
            : "This Pokémon could not be loaded.",
        );
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [name]);

  if (error) {
    return (
      <main className={styles.errorPage}>
        <section className={styles.errorCard} role="alert">
          <span className={styles.errorMark} aria-hidden="true">
            !
          </span>
          <p className={styles.eyebrow}>POKÉDEX ENTRY</p>
          <h1>This Pokémon could not be loaded.</h1>
          <p>{error}</p>
          <Link className={styles.backButton} href="/Home">
            Back to the Pokédex
          </Link>
        </section>
      </main>
    );
  }

  if (!pokemon) {
    return <DetailLoading />;
  }

  const primaryColor = getTypeColor(pokemon.types[0]);
  const profileStyle = {
    "--type-color": primaryColor,
    backgroundImage: `linear-gradient(180deg, color-mix(in srgb, var(--palette-accent-soft-strong), transparent 15%), color-mix(in srgb, var(--palette-surface), transparent 8%)), url('/regions/${getRegion(pokemon.id)}.jpg')`,
  } as CSSProperties & { "--type-color": string };
  const image = isShiny && pokemon.shinyImage
    ? pokemon.shinyImage
    : pokemon.normalImage;

  return (
    <main className={styles.page} id="main-content">
      <div className={styles.container}>
        <header className={styles.topbar}>
          <Link className={styles.backLink} href="/Home">
            <svg aria-hidden="true" fill="none" viewBox="0 0 20 20">
              <path
                d="M12.5 4.5 7 10l5.5 5.5M7.5 10H17"
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="1.8"
              />
            </svg>
            Pokédex
          </Link>
          <div className={styles.topbarActions}>
            <ThemeSelector />
            <AccountNav />
          </div>
        </header>

        <div className={styles.detailGrid}>
          <section className={styles.profileCard} style={profileStyle}>
            <div className={styles.profileTop}>
              <span className={styles.archiveTag}>{pokemon.genus}</span>
              <FavoriteButton pokemonId={pokemon.id} />
              <span className={styles.pokemonNumber}>
                # {String(pokemon.id).padStart(4, "0")}
              </span>
            </div>

            {pokemon.shinyImage && (
              <button
                className={styles.shinyButton}
                type="button"
                aria-pressed={isShiny}
                onClick={() => setIsShiny((current) => !current)}
              >
                {isShiny ? "Show normal form" : "Show shiny form"}
              </button>
            )}

            <div className={styles.artworkStage}>
              <span className={styles.artworkHalo} aria-hidden="true" />
              <Image
                className={styles.artwork}
                src={image}
                alt={`${isShiny ? "Shiny form of " : ""}${pokemon.localizedName}`}
                width={420}
                height={420}
                priority
                unoptimized
              />
            </div>

            <div className={styles.profileDetails}>
              <p className={styles.regionLabel}>
                {getRegion(pokemon.id)} · {pokemon.generation}
              </p>
              <h1>{pokemon.localizedName}</h1>
              <p className={styles.scientificName}>{pokemon.name}</p>
              <div className={styles.typeBadges} aria-label="Types">
                {pokemon.types.map((type) => {
                  const typeStyle = {
                    "--type-color": getTypeColor(type),
                  } as CSSProperties & { "--type-color": string };

                  return (
                    <span className={styles.typeBadge} key={type} style={typeStyle}>
                      {type.replace(/-/g, " ")}
                    </span>
                  );
                })}
              </div>
              <div className={styles.measurements}>
                <div>
                  <span>Height</span>
                  <strong>{(pokemon.height / 10).toFixed(1)} m</strong>
                </div>
                <div>
                  <span>Weight</span>
                  <strong>{(pokemon.weight / 10).toFixed(1)} kg</strong>
                </div>
                <div>
                  <span>Base exp.</span>
                  <strong>{pokemon.baseExperience ?? "—"}</strong>
                </div>
              </div>
              <div className={styles.traitBadges}>
                {!pokemon.isDefault && <span>Alternate form</span>}
                {pokemon.isBaby && <span>Baby</span>}
                {pokemon.isLegendary && <span>Legendary</span>}
                {pokemon.isMythical && <span>Mythical</span>}
                {pokemon.evolvesFrom && (
                  <span>Evolves from {pokemon.evolvesFrom}</span>
                )}
              </div>
              {pokemon.cries.latest && (
                <div className={styles.cryPlayer}>
                  <span>CRY</span>
                  <audio controls preload="none" aria-label={`Cry of ${pokemon.localizedName}`}>
                    <source src={pokemon.cries.latest} type="audio/ogg" />
                    {pokemon.cries.legacy && (
                      <source src={pokemon.cries.legacy} type="audio/ogg" />
                    )}
                    Your browser does not support audio.
                  </audio>
                </div>
              )}
            </div>
          </section>

          <DetailTabs pokemon={pokemon} />
        </div>
      </div>
    </main>
  );
}
