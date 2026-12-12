import type { Metadata } from "next";
import PokemonDetail from "./PokemonDetail";

type PokemonDetailPageProps = {
  params: Promise<{ name: string }>;
};

export async function generateMetadata({
  params,
}: PokemonDetailPageProps): Promise<Metadata> {
  const { name } = await params;
  const label = name.replace(/-/g, " ");
  const title = label.charAt(0).toUpperCase() + label.slice(1);

  return {
    title,
    description: `Stats, types, evolution and details for ${label} in the National Pokédex.`,
  };
}

export default async function PokemonDetailPage({
  params,
}: PokemonDetailPageProps) {
  const { name } = await params;

  return <PokemonDetail key={name} name={name} />;
}
