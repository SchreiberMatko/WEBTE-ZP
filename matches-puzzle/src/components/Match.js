import matchImage from '../assets/match.png';

// Both angles of a pair give the same line, only the head points the other way.
export const ROTATIONS = {
  vertical: [0, 180],
  horizontal: [90, 270],
  increasing: [45, 225],
  decreasing: [135, 315],
};

// One match drawn on the board. It has the same slot-<number> class as its
// slot, so the CSS puts it in exactly the same place.
function Match({ symbolIndex, slot }) {
  return (
    <img
      className={`match slot-${slot}`}
      src={matchImage}
      alt=""
      style={{ '--symbol-index': symbolIndex }}
    />
  );
}

export default Match;
