import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import type { KeyboardEvent, CSSProperties, ReactNode } from "react";
import { POKEMON_TYPES } from "@/lib/pokemon-filters";
import type {
  EvolutionEntry,
  PokemonDetail,
  PokemonMove,
} from "@/lib/pokemon-detail";
import styles from "./detail.module.css";

type TabId = "overview" | "battle" | "evolution" | "collection";

const TABS: { id: TabId; label: string }[] = [
  { id: "overview", label: "Overview" },
  { id: "battle", label: "Battle" },
  { id: "evolution", label: "Evolution" },
  { id: "collection", label: "Collection" },
];

function getTypeColor(type: string): string {
  return POKEMON_TYPES.find((item) => item.name === type)?.color ?? "#2A75BB";
}

function formatLabel(value: string): string {
  return value.replace(/-/g, " ");
}

function EvolutionItem({
  entry,
  currentName,
}: {
  entry: EvolutionEntry;
  currentName: string;
}) {
  const isCurrent = entry.name === currentName;

  return (
    <li className={styles.evolutionItem}>
      <div className={styles.evolutionNode}>
        <Link
          className={`${styles.evolutionLink} ${isCurrent ? styles.currentEvolution : ""}`}
          href={`/pokemon/${entry.name}`}
          aria-current={isCurrent ? "page" : undefined}
          aria-label={`View ${entry.name} details`}
        >
          <Image
            src={entry.animatedSpriteUrl}
            alt=""
            width={70}
            height={70}
            unoptimized
          />
          <span>{entry.name}</span>
          {isCurrent && <span className={styles.currentLabel}>Current</span>}
        </Link>
        {entry.requirements.length > 0 && (
          <span className={styles.evolutionRequirements}>
            {entry.requirements.join(" · ")}
          </span>
        )}
      </div>
      {entry.evolvesTo.length > 0 && (
        <ul className={styles.evolutionChildren}>
          {entry.evolvesTo.map((child) => (
            <EvolutionItem
              key={child.id}
              entry={child}
              currentName={currentName}
            />
          ))}
        </ul>
      )}
    </li>
  );
}

function StatRadar({ pokemon }: { pokemon: PokemonDetail }) {
  const labels = ["HP", "ATK", "DEF", "SP. ATK", "SP. DEF", "SPD"];
  const centerX = 150;
  const centerY = 125;
  const radius = 78;
  const getPoint = (index: number, scale: number) => {
    const angle = ((index * 60 - 90) * Math.PI) / 180;
    return {
      x: centerX + Math.cos(angle) * radius * scale,
      y: centerY + Math.sin(angle) * radius * scale,
    };
  };
  const gridPoints = [1 / 3, 2 / 3, 1]
    .map((scale) =>
      pokemon.stats
        .map((_, index) => {
          const point = getPoint(index, scale);
          return `${point.x},${point.y}`;
        })
        .join(" "),
    );
  const valuePoints = pokemon.stats
    .map((stat, index) => {
      const point = getPoint(index, Math.min(stat.value / 255, 1));
      return `${point.x},${point.y}`;
    })
    .join(" ");

  return (
    <div className={styles.radarWrap}>
      <svg
        className={styles.radar}
        viewBox="0 0 300 250"
        role="img"
        aria-label={`Radar chart of ${pokemon.localizedName} base stats. The exact values are shown next to it.`}
      >
        <title>Base stat distribution</title>
        <desc>The six axes follow the order of the stats in the list.</desc>
        {gridPoints.map((points, index) => (
          <polygon
            key={points}
            points={points}
            className={styles.radarGrid}
            data-level={index + 1}
          />
        ))}
        {pokemon.stats.map((_, index) => {
          const point = getPoint(index, 1);
          return (
            <line
              key={index}
              x1={centerX}
              y1={centerY}
              x2={point.x}
              y2={point.y}
              className={styles.radarAxis}
            />
          );
        })}
        <polygon points={valuePoints} className={styles.radarValue} />
        {pokemon.stats.map((stat, index) => {
          const point = getPoint(index, 1.28);
          return (
            <text
              key={stat.name}
              x={point.x}
              y={point.y}
              className={styles.radarLabel}
              textAnchor="middle"
              dominantBaseline="middle"
            >
              {labels[index]}
            </text>
          );
        })}
      </svg>
      <p className={styles.chartCaption}>Each axis shows one stat on a 0–255 scale.</p>
    </div>
  );
}

function MoveList({ moves }: { moves: PokemonMove[] }) {
  const groups = new Map<string, PokemonMove[]>();

  for (const move of moves) {
    const methods = Array.from(new Set(move.details.map((detail) => detail.method)));
    for (const method of methods.length ? methods : ["Other"]) {
      const group = groups.get(method) ?? [];
      group.push(move);
      groups.set(method, group);
    }
  }

  return (
    <div className={styles.moveGroups}>
      {Array.from(groups.entries()).map(([method, methodMoves]) => (
        <section className={styles.moveGroup} key={method}>
          <h3>
            {method} <span>{methodMoves.length}</span>
          </h3>
          <ul className={styles.moveList}>
            {methodMoves.map((move) => (
              <li key={`${method}-${move.name}`}>
                <details className={styles.moveDetails}>
                  <summary>{move.name}</summary>
                  <ul>
                    {move.details
                      .filter((detail) => detail.method === method)
                      .map((detail, index) => (
                        <li key={`${detail.versionGroup}-${detail.level}-${index}`}>
                          {detail.versionGroup}
                          {detail.level > 0 && ` · level ${detail.level}`}
                        </li>
                      ))}
                  </ul>
                </details>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

function DetailCard({
  eyebrow,
  title,
  children,
}: {
  eyebrow: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <section className={styles.detailCard}>
      <div className={styles.sectionHeader}>
        <div>
          <p className={styles.eyebrow}>{eyebrow}</p>
          <h2>{title}</h2>
        </div>
      </div>
      {children}
    </section>
  );
}

export default function DetailTabs({ pokemon }: { pokemon: PokemonDetail }) {
  const [activeTab, setActiveTab] = useState<TabId>("overview");
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const totalStats = pokemon.stats.reduce((total, stat) => total + stat.value, 0);
  const weaknesses = pokemon.typeMatchups.filter((type) => type.multiplier > 1);
  const resistances = pokemon.typeMatchups.filter(
    (type) => type.multiplier > 0 && type.multiplier < 1,
  );
  const immunities = pokemon.typeMatchups.filter((type) => type.multiplier === 0);
  const femaleRate = pokemon.genderRate < 0 ? null : (pokemon.genderRate / 8) * 100;
  const editions = new Set(pokemon.gameIndices.map((entry) => entry.name));

  function handleTabKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    let nextIndex: number | null = null;
    if (event.key === "ArrowRight") nextIndex = (index + 1) % TABS.length;
    if (event.key === "ArrowLeft") nextIndex = (index - 1 + TABS.length) % TABS.length;
    if (event.key === "Home") nextIndex = 0;
    if (event.key === "End") nextIndex = TABS.length - 1;

    if (nextIndex !== null) {
      event.preventDefault();
      const nextTab = TABS[nextIndex];
      setActiveTab(nextTab.id);
      tabRefs.current[nextIndex]?.focus();
    }
  }

  return (
    <div className={styles.tabsShell}>
      <div className={styles.tabList} role="tablist" aria-label="Pokémon information">
        {TABS.map((tab, index) => (
          <button
            key={tab.id}
            ref={(element) => { tabRefs.current[index] = element; }}
            id={`pokemon-tab-${tab.id}`}
            className={styles.tab}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.id}
            aria-controls={`pokemon-panel-${tab.id}`}
            tabIndex={activeTab === tab.id ? 0 : -1}
            onClick={() => setActiveTab(tab.id)}
            onKeyDown={(event) => handleTabKeyDown(event, index)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {TABS.map((tab) => (
        <div
          key={tab.id}
          className={styles.tabPanel}
          id={`pokemon-panel-${tab.id}`}
          role="tabpanel"
          aria-labelledby={`pokemon-tab-${tab.id}`}
          tabIndex={0}
          hidden={activeTab !== tab.id}
        >
        {activeTab === "overview" && (
          <div className={styles.panelGrid}>
            <DetailCard eyebrow="FIELD NOTES" title="Pokédex entry">
              <p className={styles.description}>{pokemon.description}</p>
              {pokemon.flavorEntries.length > 1 && (
                <details className={styles.disclosure}>
                  <summary>Game entries ({pokemon.flavorEntries.length})</summary>
                  <ul className={styles.flavorList}>
                    {pokemon.flavorEntries.map((entry, index) => (
                      <li key={`${entry.version}-${index}`}>
                        <span>{entry.version}</span>
                        <p>{entry.text}</p>
                      </li>
                    ))}
                  </ul>
                </details>
              )}
            </DetailCard>

            <DetailCard eyebrow="SPECIES DATA" title="Biology &amp; breeding">
              <dl className={styles.speciesFacts}>
                <div><dt>Habitat</dt><dd>{formatLabel(pokemon.habitat ?? "unknown")}</dd></div>
                <div><dt>Color</dt><dd>{formatLabel(pokemon.color)}</dd></div>
                <div><dt>Shape</dt><dd>{formatLabel(pokemon.shape ?? "unknown")}</dd></div>
                <div><dt>Growth rate</dt><dd>{pokemon.growthRate}</dd></div>
                <div><dt>Capture rate</dt><dd>{pokemon.captureRate} / 255</dd></div>
                <div><dt>Base happiness</dt><dd>{pokemon.baseHappiness} / 255</dd></div>
                <div><dt>Hatch cycles</dt><dd>{pokemon.hatchCounter} cycles</dd></div>
                <div>
                  <dt>Gender ratio</dt>
                  <dd>
                    {femaleRate === null
                      ? "Genderless"
                      : `${femaleRate}% female · ${100 - femaleRate}% male`}
                  </dd>
                </div>
                <div><dt>Egg groups</dt><dd>{pokemon.eggGroups.join(" · ") || "None"}</dd></div>
                <div><dt>PokéAPI order</dt><dd>{pokemon.order}</dd></div>
              </dl>
              {pokemon.pokedexNumbers.length > 0 && (
                <div className={styles.subsection}>
                  <h3>Pokédex numbers</h3>
                  <ul className={styles.pillList}>
                    {pokemon.pokedexNumbers.map((entry) => (
                      <li key={entry.pokedex}>
                        {entry.pokedex} <strong>#{entry.entryNumber}</strong>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </DetailCard>
          </div>
        )}

        {activeTab === "battle" && (
          <div className={styles.panelGrid}>
            <DetailCard eyebrow="BATTLE PROFILE" title="Base stats">
              <div className={styles.chartLayout}>
                <StatRadar pokemon={pokemon} />
                <div className={styles.statsGrid}>
                  {pokemon.stats.map((stat) => {
                    const percentage = Math.min(
                      100,
                      Math.round((stat.value / stat.max) * 100),
                    );

                    return (
                      <div className={styles.stat} key={stat.name}>
                        <div className={styles.statLabel}>
                          <span>{formatLabel(stat.name)}</span>
                          <strong>{stat.value}</strong>
                        </div>
                        <div
                          className={styles.statTrack}
                          role="meter"
                          aria-label={formatLabel(stat.name)}
                          aria-valuemin={0}
                          aria-valuemax={stat.max}
                          aria-valuenow={stat.value}
                        >
                          <span style={{ width: `${percentage}%` }} />
                        </div>
                        {stat.effort > 0 && (
                          <span className={styles.effortYield}>
                            EV yield: +{stat.effort}
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
              <div className={styles.statSummary}>
                <span>Total stats</span>
                <strong>{totalStats}</strong>
                <span>MMR score · {Math.round(pokemon.mmr)}</span>
                {pokemon.baseExperience !== null && (
                  <>
                    <span>Base experience</span>
                    <strong>{pokemon.baseExperience}</strong>
                  </>
                )}
              </div>
            </DetailCard>

            <DetailCard eyebrow="DEFENSIVE MATCHUPS" title="Resistances &amp; weaknesses">
              <div className={styles.matchupGrid}>
                {[
                  { label: "Weak to", entries: weaknesses },
                  { label: "Resists", entries: resistances },
                  { label: "Immune to", entries: immunities },
                ].map((group) => (
                  <div className={styles.matchupGroup} key={group.label}>
                    <h3>{group.label}</h3>
                    {group.entries.length ? (
                      <ul className={styles.typeList}>
                        {group.entries.map((entry) => (
                          <li
                            key={entry.name}
                            style={{ "--type-color": getTypeColor(entry.name) } as CSSProperties}
                          >
                            <span>{formatLabel(entry.name)}</span>
                            <strong>
                              {entry.multiplier > 1
                                ? `${entry.multiplier}×`
                                : entry.multiplier === 0.5
                                  ? "½×"
                                  : "¼×"}
                            </strong>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className={styles.emptyNote}>No types</p>
                    )}
                  </div>
                ))}
              </div>
            </DetailCard>

            <DetailCard eyebrow="MOVES & ABILITIES" title="Abilities &amp; moves">
              <ul className={styles.abilityList}>
                {pokemon.abilities.map((ability) => (
                  <li key={ability.name}>
                    <div>
                      <strong>{ability.name}</strong>
                      {ability.isHidden && <span className={styles.hiddenBadge}>Hidden ability</span>}
                    </div>
                    <p>{ability.effect}</p>
                  </li>
                ))}
              </ul>
              <details className={styles.disclosure}>
                <summary>Available moves ({pokemon.moves.length})</summary>
                <MoveList moves={pokemon.moves} />
              </details>
            </DetailCard>
          </div>
        )}

        {activeTab === "evolution" && (
          <div className={styles.panelGrid}>
            <DetailCard eyebrow="GROWTH & DISCOVERY" title="Evolution family">
              <ul className={styles.evolutionTree}>
                <EvolutionItem entry={pokemon.evolution} currentName={pokemon.name} />
              </ul>
            </DetailCard>
          </div>
        )}

        {activeTab === "collection" && (
          <div className={`${styles.panelGrid} ${styles.collectionGrid}`}>
            <DetailCard
              eyebrow="FORMS & VARIETIES"
              title={`Available varieties · ${pokemon.varieties.length}`}
            >
              {pokemon.varieties.length > 0 ? (
                <details className={styles.disclosure}>
                  <summary>Browse all {pokemon.varieties.length} forms</summary>
                  <ul className={styles.pillList}>
                    {pokemon.varieties.map((variety) => (
                      <li key={variety.name}>
                        {variety.name === pokemon.name ? (
                          <span>{formatLabel(variety.name)}</span>
                        ) : (
                          <Link href={`/pokemon/${variety.name}`}>
                            {formatLabel(variety.name)}
                          </Link>
                        )}
                        {variety.isDefault && <strong>Default</strong>}
                      </li>
                    ))}
                  </ul>
                </details>
              ) : (
                <p className={styles.emptyNote}>No varieties listed.</p>
              )}
              {pokemon.forms.length > 0 && (
                <div className={styles.subsection}>
                  <h3>Forms linked to this entry</h3>
                  <ul className={styles.pillList}>
                    {pokemon.forms.map((form) => <li key={form}>{form}</li>)}
                  </ul>
                </div>
              )}
              <p className={styles.archiveNote}>
                {pokemon.formsSwitchable
                  ? "This species can change form."
                  : "Forms are set by species or by game."}
                {pokemon.hasGenderDifferences && " Appearance also differs by gender."}
              </p>
            </DetailCard>

            <DetailCard
              eyebrow="ITEMS & EQUIPMENT"
              title={`Held items · ${pokemon.heldItems.length}`}
            >
              {pokemon.heldItems.length > 0 ? (
                <ul className={styles.equipmentGrid}>
                  {pokemon.heldItems.map((item) => (
                    <li className={styles.equipmentCard} key={item.name}>
                      <div className={styles.equipmentArtwork}>
                        {item.image ? (
                          <Image
                            src={item.image}
                            alt={item.localizedName}
                            width={72}
                            height={72}
                            unoptimized
                          />
                        ) : (
                          <span aria-hidden="true">?</span>
                        )}
                      </div>
                      <div className={styles.equipmentInfo}>
                        <h3>{item.localizedName}</h3>
                        <p>Appears in {item.versions.length} games</p>
                        {item.versions.length > 0 && (
                          <details className={`${styles.disclosure} ${styles.equipmentVersions}`}>
                            <summary>Details by game</summary>
                            <ul className={styles.pillList}>
                              {item.versions.map((version) => (
                                <li key={version.name}>
                                  {version.name} <strong>{version.rarity}%</strong>
                                </li>
                              ))}
                            </ul>
                          </details>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className={styles.emptyNote}>No held items listed.</p>
              )}
            </DetailCard>

            <DetailCard
              eyebrow="GAMES & ENCOUNTERS"
              title={`Game appearances · ${editions.size} editions`}
            >
              <details className={styles.disclosure}>
                <summary>See entries by game ({pokemon.gameIndices.length})</summary>
                <ul className={styles.pillList}>
                  {pokemon.gameIndices.map((entry) => (
                    <li key={`${entry.name}-${entry.number}`}>
                      {entry.name} <strong>#{entry.number}</strong>
                    </li>
                  ))}
                </ul>
              </details>
              {pokemon.encounters.length > 0 && (
                <details className={styles.disclosure}>
                  <summary>Encounter locations ({pokemon.encounters.length})</summary>
                  <ul className={styles.encounterList}>
                    {pokemon.encounters.map((encounter) => (
                      <li key={encounter.area}>
                        <details>
                          <summary>{encounter.area}</summary>
                          <ul>
                            {encounter.versions.map((version) => (
                              <li key={version.name}>
                                <strong>{version.name}</strong>
                                {version.details.map((detail, index) => (
                                  <span key={`${detail.method}-${index}`}>
                                    {detail.method} · lv. {detail.minLevel}
                                    {detail.maxLevel !== detail.minLevel && `–${detail.maxLevel}`}
                                    {` · ${detail.chance}%`}
                                    {detail.conditions.length > 0 &&
                                      ` · ${detail.conditions.join(", ")}`}
                                  </span>
                                ))}
                              </li>
                            ))}
                          </ul>
                        </details>
                      </li>
                    ))}
                  </ul>
                </details>
              )}
            </DetailCard>

            <DetailCard
              eyebrow="GALLERY"
              title={`Sprites & looks · ${pokemon.sprites.length}`}
            >
              <details className={styles.disclosure}>
                <summary>Open the full gallery</summary>
                <ul className={styles.spriteGallery}>
                  {pokemon.sprites.map((sprite) => (
                    <li key={sprite.url}>
                      <Image
                        src={sprite.url}
                        alt=""
                        width={96}
                        height={96}
                        loading="lazy"
                        unoptimized
                      />
                      <span>{sprite.label}</span>
                    </li>
                  ))}
                </ul>
              </details>
            </DetailCard>
          </div>
        )}
        </div>
      ))}
    </div>
  );
}
