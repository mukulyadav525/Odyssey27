"use client";

import { rooms } from "@/content/site";
import { Box, Button, Text, Title } from "./design";
import { RoomCard, useRooms, useSwipe } from "./PagesCard";

/** The pop-up card on Home. Every page of the site is behind one of its six rooms. */
export function StepInside() {
  const { room, turn, filled, show, step } = useRooms();
  return (
    <Box as="section" at={[0, 4620, 1920, 1150]} className="step-inside" label="Every page">
      <Title text="step inside" at={[607, 39]} size={150} write />
      <Text at={[460, 232, 1000]} size={32} line={134} weight={500} align="center" color="#fbe8cf">Every page of the wedding, inside one pop-up card.</Text>
      <div className="step-card" {...useSwipe(step)}><RoomCard room={room} turn={turn} filled={filled} /></div>
      <Box at={[0, 1020, 1920, 69]} className="room-pills">
        {rooms.map((item, i) => <Button key={item.name} size={24} pressed={i === room} onClick={() => show(i)}>{item.name}</Button>)}
      </Box>
    </Box>
  );
}
