"use client";

import { wordmark } from "@/lib/wordmark";
import { Button, OUTLINE } from "./design";
import { useTell } from "./Shell";

export function CopyButton({ text }: { text: string }) {
  const tell = useTell();
  const copy = () => navigator.clipboard.writeText(text).then(() => tell("Copied."), () => tell("Your browser did not allow copying. Select the paragraph and copy it by hand."));
  return <Button at={[1400, 40, 136, 73]} {...OUTLINE} onClick={copy}>Copy</Button>;
}

const svg = (colour: string) => `<svg xmlns="http://www.w3.org/2000/svg" width="1136" height="383" viewBox="0 0 1136 383" fill="${colour}"><path d="${wordmark.top}"/><path d="${wordmark.bottom}"/></svg>`;

function save(url: string, name: string) {
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
}

/** Saves the logo as SVG and PNG, in maroon and in cream. */
export function LogoDownload() {
  const download = async () => {
    for (const [name, colour] of [["dark", "#5d1004"], ["light", "#fff3dc"]]) {
      const url = URL.createObjectURL(new Blob([svg(colour)], { type: "image/svg+xml" }));
      save(url, `odyssey-logo-${name}.svg`);
      const image = new Image();
      image.src = url;
      await image.decode();
      const canvas = document.createElement("canvas");
      canvas.width = 2272;
      canvas.height = 766;
      canvas.getContext("2d")?.drawImage(image, 0, 0, 2272, 766);
      save(canvas.toDataURL("image/png"), `odyssey-logo-${name}.png`);
      setTimeout(() => URL.revokeObjectURL(url), 10_000);
    }
  };
  return <Button at={[552, 378, 187, 69]} bg="#5d1004" color="#fbe8cf" onClick={download}>Download</Button>;
}
