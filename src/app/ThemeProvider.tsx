"use client";

import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import styles from "./theme.module.css";

const PALETTES = [
  {
    value: "classic",
    label: "Classic Pokédex",
    emoji: "🔴",
    detail: "Red and blue",
  },
  { value: "fire", label: "Fire", emoji: "🔥", detail: "Bold and warm" },
  { value: "water", label: "Water", emoji: "💧", detail: "Cool and calm" },
  { value: "grass", label: "Grass", emoji: "🌿", detail: "Fresh and lively" },
  {
    value: "electric",
    label: "Electric",
    emoji: "⚡",
    detail: "Bright and energetic",
  },
  { value: "psychic", label: "Psychic", emoji: "🔮", detail: "Dreamy and mystical" },
] as const;

export type Palette = (typeof PALETTES)[number]["value"];

type ThemeContextValue = {
  palette: Palette;
  selectPalette: (palette: Palette) => void;
  persistenceWarning: string | null;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);
const STORAGE_KEY = "pokedex-palette";
const PALETTE_CHANGE_EVENT = "pokedex-palette-change";
let inMemoryPalette: Palette = "classic";
let hasReportedStorageReadError = false;

function isPalette(value: string | null): value is Palette {
  return PALETTES.some((palette) => palette.value === value);
}

function getPaletteSnapshot(): Palette {
  try {
    const savedPalette = window.localStorage.getItem(STORAGE_KEY);

    return isPalette(savedPalette) ? savedPalette : inMemoryPalette;
  } catch (error) {
    if (!hasReportedStorageReadError) {
      console.error("Could not read the saved Pokédex palette.", error);
      hasReportedStorageReadError = true;
    }

    return inMemoryPalette;
  }
}

function subscribeToPalette(listener: () => void) {
  window.addEventListener("storage", listener);
  window.addEventListener(PALETTE_CHANGE_EVENT, listener);

  return () => {
    window.removeEventListener("storage", listener);
    window.removeEventListener(PALETTE_CHANGE_EVENT, listener);
  };
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const palette = useSyncExternalStore(
    subscribeToPalette,
    getPaletteSnapshot,
    () => "classic" as const,
  );
  const [persistenceWarning, setPersistenceWarning] = useState<string | null>(
    null,
  );

  function selectPalette(nextPalette: Palette) {
    inMemoryPalette = nextPalette;

    try {
      window.localStorage.setItem(STORAGE_KEY, nextPalette);
      setPersistenceWarning(null);
    } catch (error) {
      console.error("Could not save the selected Pokédex palette.", error);
      setPersistenceWarning("Your palette won't be saved after you close the page.");
    }

    window.dispatchEvent(new Event(PALETTE_CHANGE_EVENT));
  }

  return (
    <ThemeContext.Provider
      value={{ palette, selectPalette, persistenceWarning }}
    >
      <div className={styles.themeRoot} data-palette={palette}>
        {children}
      </div>
    </ThemeContext.Provider>
  );
}

export function ThemeSelector() {
  const theme = useContext(ThemeContext);
  const [isOpen, setIsOpen] = useState(false);
  const pickerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const closeOnOutsideClick = (event: PointerEvent) => {
      if (
        pickerRef.current &&
        event.target instanceof Node &&
        !pickerRef.current.contains(event.target)
      ) {
        setIsOpen(false);
      }
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
        triggerRef.current?.focus();
      }
    };

    document.addEventListener("pointerdown", closeOnOutsideClick);
    document.addEventListener("keydown", closeOnEscape);

    return () => {
      document.removeEventListener("pointerdown", closeOnOutsideClick);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [isOpen]);

  if (!theme) {
    throw new Error("ThemeSelector must be rendered inside ThemeProvider.");
  }

  const activePalette =
    PALETTES.find((palette) => palette.value === theme.palette) ?? PALETTES[0];

  return (
    <div className={styles.picker} ref={pickerRef}>
      <button
        className={styles.trigger}
        type="button"
        ref={triggerRef}
        aria-label={`Choose the ${activePalette.label} palette`}
        aria-expanded={isOpen}
        aria-controls="pokedex-palette-options"
        onClick={() => setIsOpen((open) => !open)}
      >
        <span className={styles.triggerEmoji} aria-hidden="true">
          {activePalette.emoji}
        </span>
        <span className={styles.triggerCopy}>
          <span className={styles.label}>THEME</span>
          <strong>{activePalette.label}</strong>
        </span>
        <span className={styles.chevron} aria-hidden="true" />
      </button>
      <div
        className={styles.paletteMenu}
        id="pokedex-palette-options"
        hidden={!isOpen}
      >
        <div className={styles.menuIntro}>
          <span className={styles.menuEyebrow}>POKÉMON COLOR STUDIO</span>
          <div className={styles.menuHeading}>
            <div className={styles.menuCopy}>
              <strong>Choose your palette</strong>
              <span>Give your Pokédex a new look</span>
            </div>
            <div
              className={styles.activePalette}
              data-palette={theme.palette}
              aria-hidden="true"
            >
              <span className={styles.activeEmoji}>{activePalette.emoji}</span>
              <span className={styles.activeCopy}>
                <small>ACTIVE LOOK</small>
                <strong>{activePalette.label}</strong>
              </span>
            </div>
          </div>
        </div>
        <div
          className={styles.paletteGrid}
          role="group"
          aria-label="Pokémon color palettes"
        >
          {PALETTES.map((palette) => {
            const selected = palette.value === theme.palette;

            return (
              <button
                className={styles.paletteOption}
                key={palette.value}
                type="button"
                data-palette={palette.value}
                aria-pressed={selected}
                onClick={() => {
                  theme.selectPalette(palette.value);
                  setIsOpen(false);
                  triggerRef.current?.focus();
                }}
              >
                <span className={styles.optionCopy}>
                  <span className={styles.optionEmoji} aria-hidden="true">
                    {palette.emoji}
                  </span>
                  <span className={styles.optionText}>
                    <strong>{palette.label}</strong>
                    <small>{palette.detail}</small>
                  </span>
                </span>
                <span className={styles.optionSwatches} aria-hidden="true">
                  <span className={styles.swatchAccent} />
                  <span className={styles.swatchSoft} />
                  <span className={styles.swatchBorder} />
                </span>
                {selected && (
                  <span className={styles.selectedMark} aria-hidden="true">
                    ✓
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
      {theme.persistenceWarning && (
        <span className={styles.warning} role="status">
          {theme.persistenceWarning}
        </span>
      )}
    </div>
  );
}
