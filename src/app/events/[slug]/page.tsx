import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { EventPage } from "@/components/pages/EventPage";
import { allEvents, categories } from "@/content/functions";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return [...categories, ...allEvents].map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const name = categories.find((item) => item.slug === slug)?.name ?? allEvents.find((item) => item.slug === slug)?.name ?? "Event";
  return { title: name[0].toUpperCase() + name.slice(1) };
}

export default async function Event({ params }: Props) {
  const { slug } = await params;
  if (![...categories, ...allEvents].some((item) => item.slug === slug)) notFound();
  return <EventPage slug={slug} />;
}
