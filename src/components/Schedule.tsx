"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { days, picture, running } from "@/content/events";
import { Page } from "./Page";
import { Box, Button, fit, place, Text, Title } from "./design";

const ROW = 296;

/** Two lines of roughly equal length, as the titles are set in the design. */
function inTwo(name: string) {
  const words = name.toLowerCase().split(" ");
  if (words.length === 1) return words;
  const cuts = words.slice(1).map((_, i) => [words.slice(0, i + 1).join(" "), words.slice(i + 1).join(" ")]);
  return cuts.reduce((best, cut) => (Math.max(...cut.map((line) => line.length)) < Math.max(...best.map((line) => line.length)) ? cut : best));
}

/** "10:30 am" and "2 pm" become "10:30-2" over "am to pm". */
function clock(from: string, to: string) {
  const [start, startPart] = from.split(" ");
  const [end, endPart] = to.split(" ");
  return { big: `${start}-${end}`, small: startPart === endPart ? startPart : `${startPart} to ${endPart}` };
}

export function Schedule() {
  const [day, setDay] = useState<1 | 2>(1);

  // Links from Events can open the second day directly.
  useEffect(() => {
    const read = () => setDay(location.hash === "#day-2" ? 2 : 1);
    read();
    addEventListener("hashchange", read);
    return () => removeEventListener("hashchange", read);
  }, []);

  const rows = running(day);
  const end = 602 + rows.length * ROW + 114;
  return (
    <Page tint="red" end={end} sky={end + 500} mandala={-887} rosettes={Array.from({ length: Math.floor((end - 900) / 2200) + 1 }, (_, i) => 870 + i * 2200)} out={480} rosetteTint="rani" skyTint="schedule" flank="elephants">
      <Title as="h1" write text="schedule" at={[574, 207]} size={188.5} />
      {days.map((item) => (
        <Button
          key={item.day} at={[163 + (item.day - 1) * 198, 498, 180, 76]} size={36} pressed={day === item.day}
          bg={day === item.day ? "#5d1004" : "#fbe8cf"} color={day === item.day ? "#fbe8cf" : "#5d1004"} line="#fbe8cf"
          onClick={() => { setDay(item.day); history.replaceState(null, "", `#day-${item.day}`); }}
        >
          {item.button}
        </Button>
      ))}
      <ol key={day} className="slots" aria-label={days[day - 1].name}>
        {rows.map(({ event, session }, i) => {
          const time = clock(session.from, session.to);
          const lines = inTwo(event.name);
          return (
            <Box as="li" key={event.slug} at={[163, 602 + i * ROW, 1593, 256]} rise>
              <Link href={`/events/${event.slug}`} className="slot on-sheet on-cream">
                <Box at={[0, 0, 292, 256]} bg="#fbe8cf" round={54} />
                <img className="at cover-fit" style={place([23, 18, 243, 219], { borderRadius: "2.75rem" })} src={event.slug === "art-exhibition" ? "/img/ceramics.webp" : picture(event)} alt="" loading="lazy" />
                <Box at={[286, 0, 1307, 256]} bg="#fbe8cf" round={51}>
                  <Text as="div" at={[61, 19]} size={25} line={113} color="#5d1004" className="typed">{days[day - 1].date}, {session.venue}</Text>
                  <h2>
                    <span className="sr">{event.name}</span>
                    <span aria-hidden>{lines.map((line, n) => <Title as="span" key={n} text={line} at={[61, (lines.length === 1 ? 84 : 58) + n * 55]} size={fit(line, 55, 900)} color="#5d1004" />)}</span>
                  </h2>
                  <Text as="div" at={[61, 184, 1020]} size={27} line={113} color="#5d1004" className="typed">{event.line}</Text>
                  <Text as="div" at={[866, 60, 400]} size={83} line={117} track={-10} align="right" color="#5d1004" className="clock">{time.big}</Text>
                  <Text as="div" at={[1006, 144, 260]} size={28} line={117} align="right" color="#5d1004" className="clock-small">{time.small}</Text>
                </Box>
                <span className="at perforation" style={place([284, 47, 0, 166])} />
              </Link>
            </Box>
          );
        })}
      </ol>
    </Page>
  );
}
