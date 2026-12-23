"use client";

import { useState } from "react";
import { lostItems, lostKinds } from "@/content/help";
import { DemoButton } from "./DemoButton";
import { Box, Button, OUTLINE, Text } from "./design";

const PILLS = [[406, 196], [618, 319], [953, 131], [1100, 165], [1281, 233]];
const TURNS = [-2, 2, 1, -2, -1, 2];

export function LostList() {
  const [kind, setKind] = useState(lostKinds[0]);
  return (
    <>
      <div role="group" aria-label="Kind of item">
        {lostKinds.map((name, i) => {
          const on = name === kind;
          return <Button key={name} at={[PILLS[i][0], 580, PILLS[i][1], i ? 73 : 69]} {...(on ? { bg: "#f0a93b" } : OUTLINE)} pressed={on} onClick={() => setKind(name)}>{name}</Button>;
        })}
      </div>
      <ul>
        {lostItems.map((item, i) => {
          const off = kind !== lostKinds[0] && item.kind !== kind;
          return (
            <Box as="li" key={item.no} at={[175 + (i % 3) * 540, 730 + Math.floor(i / 3) * 430, 490, 360]} className={`lost keep ${off ? "is-off" : ""}`} style={{ rotate: `${TURNS[i]}deg` }}>
              <svg className="photo-frame" viewBox="0 0 490 360" fill={item.color} aria-hidden>
                <path fillRule="evenodd" d="M70 0H466a24 24 0 0 1 24 24V336a24 24 0 0 1-24 24H70L0 280V80ZM48 164a18 18 0 1 0 0 36 18 18 0 0 0 0-36Z" />
              </svg>
              <Text at={[100, 40]} size={26} weight={900} color="#a6133a" className="nowrap">No. {item.no}</Text>
              <Text as="h2" at={[100, 84, 380]} size={42} weight={800} track={-2} color="#5d1004">{item.name}</Text>
              <Text at={[100, 190, 380]} size={28} weight={500} color="#5d1004">{item.text}</Text>
              <Text at={[100, 228, 370]} size={24} weight={500} color="#8a5a48">{item.where}</Text>
              <DemoButton at={[100, 276, 155, 64]} size={22} bg="#5d1004" color="#fbe8cf" label={`${item.name}: it’s mine`} says="This is a sample item. During the fest, claim things at the help desk.">It’s mine</DemoButton>
            </Box>
          );
        })}
      </ul>
    </>
  );
}
