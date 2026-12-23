import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { EventPage } from "@/components/pages/EventPage";
import { events } from "@/content/events";
import { categories } from "@/content/functions";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return [...categories, ...events].map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const name = categories.find((item) => item.slug === slug)?.name ?? events.find((item) => item.slug === slug)?.name ?? "Event";
  return { title: name };
}

export default async function Event({ params }: Props) {
  const { slug } = await params;
  if (![...categories, ...events].some((item) => item.slug === slug)) notFound();
  return <EventPage slug={slug} />;
}
