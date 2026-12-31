import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { EventPage } from "@/components/pages/programme/EventPage";
import { Page, PageHead } from "@/components/Page";
import { categories } from "@/content/functions";
import { publicSchedule } from "@/app/api/(modules)/v1/festival/festival.services";
import { eventViews } from "@/lib/fest/presentation";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const name = categories.find((category) => category.slug === slug)?.name
    ?? (await publicSchedule())?.find((event) => event.slug === slug)?.name;
  return { title: name ?? "Event" };
}

export default async function Event({ params }: Props) {
  const { slug } = await params;
  const schedule = await publicSchedule();
  if (!schedule) return <Page tint="indigo"><PageHead title="events" sub="The event list is temporarily unavailable." /></Page>;
  if (!categories.some((item) => item.slug === slug) && !schedule.some((item) => item.slug === slug)) notFound();
  return <EventPage slug={slug} events={eventViews(schedule)} />;
}
