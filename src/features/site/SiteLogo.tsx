import styles from "./SiteLogo.module.css";
import { logoGlyphPaths } from "./logo-glyphs";
import useScrollIdle from "./useScrollIdle";

type Glyph = keyof typeof logoGlyphPaths;

function Tile({ letter, digit }: { letter: Glyph; digit: Glyph }) {
  return (
    <g className={styles.tile}>
      <rect className={styles.marker} x="-4.5" y="-5.5" width="9" height="11" />
      <path className={styles.letter} d={logoGlyphPaths[letter]} />
      <path className={styles.digit} d={logoGlyphPaths[digit]} />
    </g>
  );
}

export default function SiteLogo() {
  const isScrollIdle = useScrollIdle(1000);

  // A clockwise quarter turn puts T and S on top, U and I below.
  return (
    <svg
      className={styles.logo}
      data-year={!isScrollIdle}
      aria-hidden="true"
      viewBox="-16 -16 32 32"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.70"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <Tile letter="S" digit="0" />
      <Tile letter="I" digit="1" />
      <Tile letter="T" digit="2" />
      <Tile letter="U" digit="0" />
    </svg>
  );
}
