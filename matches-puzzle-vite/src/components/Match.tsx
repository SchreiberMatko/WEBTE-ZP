import type { CSSProperties } from 'react';
import matchImage from '../assets/match.png';

type MatchProps = {
  symbolIndex: number;
  slot: number;
};

// One match drawn on the board. It has the same slot-<number> class as its
// slot, so the CSS puts it in exactly the same place.
function Match({ symbolIndex, slot }: MatchProps) {
  // TypeScript does not know CSS variables like --symbol-index, so "as" tells it this is fine.
  const style = { '--symbol-index': symbolIndex } as CSSProperties;

  return <img className={`match slot-${slot}`} src={matchImage} alt="" style={style} />;
}

export default Match;
