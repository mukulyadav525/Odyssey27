import { Box, Picture, place } from "./design";
import { Flank } from "./Page";
import { Petals } from "./Petals";
import { Wordmark } from "./Wordmark";

/** The top of Home. */
export function Hero() {
  return (
    <Box as="section" at={[0, 0, 1920, 1092]} className="hero keep">
      <Picture at={[0, 0, 1920, 977]} src="/img/home-sky.webp" className="hero-sky" eager />
      <h1 className="at hero-title" style={place([394, 236, 1140, 384])}><Wordmark gradient /></h1>
      <Picture at={[-6, 551, 1931, 529]} src="/img/roofs.webp" className="roofs" eager />
      <Flank kind="elephants" y={834} />
      <Petals />
    </Box>
  );
}
