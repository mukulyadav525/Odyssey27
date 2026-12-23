"use client";

import { useState } from "react";
import { days } from "@/content/events";
import { diary } from "@/content/getting-here";
import { Box, Button, Tag, Text, Title } from "./design";

const TONES: Record<string, [bg: string, ink: string]> = { gold: ["#f0a93b", "#5d1004"], rani: ["#a6133a", "#fff3dc"], indigo: ["#302849", "#fff3dc"], maroon: ["#5d1004", "#f0a93b"] };
const HOURS = ["10 am", "12 pm", "2 pm", "4 pm", "6 pm", "8 pm"];
const label = (name: string) => name[0].toUpperCase() + name.slice(1);

/** Two days side by side, with the clash the visitor has to sort out. */
export function Diary() {
  const [dropped, setDropped] = useState("");
  const [step, setStep] = useState<"clash" | "choose" | "kept">("clash");
  const items = diary.filter((item) => item.id !== dropped);
  const undo = () => { setDropped(""); setStep("clash"); };
  const dark = { bg: "#5d1004", color: "#fbe8cf" }, open = { bg: "transparent", line: "#5d1004" };
  return (
    <>
      <Box at={[163, 540, 1080, 960]} bg="#fbe8cf" round={32}>
        {days.map((day, i) => <Text as="h2" key={day.day} at={[170 + i * 460, 36]} size={34} weight={800} color="#5d1004" className="nowrap">{day.name}</Text>)}
        {HOURS.map((hour, i) => (
          <Box key={hour} at={[40, 106 + i * 140, 1000, 30]}>
            <Text as="div" at={[0, 0]} size={22} weight={700} color="#8a5a48" className="nowrap">{hour}</Text><Box at={[110, 14, 890, 2]} bg="#e6cba9" />
          </Box>
        ))}
        {items.map((item) => {
          const [bg, ink] = TONES[item.tone];
          const half = item.lane !== "full" && !dropped;
          return (
            <Box as="article" key={item.id} className="diary-item" at={[170 + item.day * 460 + (half && item.lane === "right" ? 224 : 0), 124 + (item.from - 10) * 70, half ? 206 : 430, (item.to - item.from) * 70 - 8]} bg={bg} round={16}>
              <Title as="h3" text={item.id} at={[22, half ? 32.7 : 36.8]} size={half ? 46.2 : 60} color={ink} />
              <Text at={[24, half ? 88 : 108, half ? 166 : 390]} size={20} weight={700} color={ink} className="nowrap">{item.note}</Text>
            </Box>
          );
        })}
      </Box>
      <Box as="section" at={[1267, 540, 490, 330]} bg="#f0a93b" round={32}>
        <div aria-live="polite">
          <Text as="h2" at={[36, 34]} size={40} weight={800} track={-2} color="#5d1004" className="nowrap">{dropped ? `${label(dropped)} dropped` : step === "kept" ? "Keeping both" : "Two things at once"}</Text>
          <Text at={[38, 94, 410]} size={28} weight={500} color="#5d1004">{dropped ? "Sunday is clear." : step === "kept" ? "Leave rangoli early, or walk into the debate late." : "Rangoli and debate overlap on Sunday for an hour and a half."}</Text>
        </div>
        {dropped || step === "kept" ? <Button at={[36, 226, 140, 73]} {...open} onClick={undo}>Undo</Button> : step === "choose" ? (
          <><Button at={[36, 226, 200, 69]} {...dark} onClick={() => setDropped("rangoli")}>Drop rangoli</Button><Button at={[248, 226, 200, 69]} {...dark} onClick={() => setDropped("debate")}>Drop debate</Button></>
        ) : (
          <><Button at={[36, 226, 177, 69]} {...dark} onClick={() => setStep("choose")}>Drop one</Button><Button at={[222, 226, 194, 73]} {...open} onClick={() => setStep("kept")}>Keep both</Button></>
        )}
      </Box>
      <Box as="section" at={[1267, 894, 490, 606]} bg="#2a1650" round={32}>
        <Text as="h2" at={[36, 34]} size={40} weight={800} track={-2} color="#fff3dc" className="nowrap">Your spots</Text>
        <ul>
          {items.filter((item) => item.spot).sort((a, b) => ORDER.indexOf(a.id) - ORDER.indexOf(b.id)).map((item, i) => {
            const waiting = item.spot !== "Confirmed";
            return (
              <Box as="li" key={item.id} at={[36, 102 + i * 92, 418, 92]}>
                <Box at={[0, 0, 418, 2]} bg="#fbe8cf" />
                <Text as="span" at={[0, 24]} size={30} weight={700} color="#fff3dc" className="nowrap">{label(item.id)}</Text>
                <Tag at={waiting ? [277, 24, 141, 42] : [282, 24, 136, 42]} size={20} bg={waiting ? "#f0c987" : "#fbe8cf"}>{item.spot}</Tag>
              </Box>
            );
          })}
        </ul>
        <Button at={[36, 500, 242, 76]} size={26} href="/competitions">Add an event</Button>
      </Box>
    </>
  );
}

const ORDER = ["street dance", "mehendi", "rangoli", "debate"];
