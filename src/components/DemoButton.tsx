"use client";

import type { ComponentProps } from "react";
import { Button } from "./design";
import { NOT_CONNECTED, useTell } from "./Shell";

/** A button for something that needs a service the site does not have yet. It says so when pressed. */
export function DemoButton({ says = NOT_CONNECTED, ...rest }: ComponentProps<typeof Button> & { says?: string }) {
  const tell = useTell();
  return <Button {...rest} onClick={() => tell(says)} />;
}
