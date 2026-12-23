import { Box, Picture, place } from "./design";
import { Flank } from "./Page";
import { Petals } from "./Petals";
import { Wordmark } from "./Wordmark";

/** The top of Home. `still` is the copy that stands behind the fort gate: no petals, and its name appears once you are through. */
export function Hero({ still = false }: { still?: boolean }) {
  return (
    <>
    <Box as="section" at={[0, 0, 1920, 1092]} className="hero keep">
      <Picture at={[0, 0, 1920, 977]} src="/img/home-sky.webp" className="hero-sky" eager />
      {still
        ? <div className="at hero-title" style={place([394, 236, 1140, 384])}><Wordmark gradient /></div>
        : <h1 className="at hero-title" style={place([394, 236, 1140, 384])}><Wordmark gradient /></h1>}
      <Picture at={[-6, 551, 1931, 529]} src="/img/roofs.webp" className="roofs" eager />
      <Flank kind="elephants" y={834} />
      {!still && <Petals />}
    </Box>
    {still && (
      <>
        <Picture at={[0, 1053, 1920, 828]} src="/img/home-mirror.webp" className="mirror laptop-only" eager />
        <Picture at={[0, 1045, 1920, 92]} src="/img/swirl.webp" className="swirl laptop-only" eager />
      </>
    )}
    </>
  );
}
