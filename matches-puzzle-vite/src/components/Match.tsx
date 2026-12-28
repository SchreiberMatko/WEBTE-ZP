import { useEffect, useState, type CSSProperties, type PointerEvent } from 'react';
import matchImage from '../assets/match.png';
import burnedImage from '../assets/match-burned.png';

type MatchProps = {
  // Where its middle is, in match lengths, and its angle (see logic/slots.ts).
  x: number;
  y: number;
  angle: number;
  // A burned match has been moved from where it started.
  burned: boolean;
  // It was not in any symbol at the last Submit, so it is red (see Board.css).
  outside: boolean;
  // Called when the left button is pressed on the match, and when it is let go.
  onGrab: () => void;
  onRelease: () => void;
  // Called when the match is let go after a drag, with how far it was dragged, in pixels.
  onDrop: (dx: number, dy: number) => void;
  // Recording callback
  onDragFrame: () => void;
  // Called on a click, or when R is pressed while the pointer is on the match.
  onRotate: () => void;
  // Called on a right click.
  onReset: () => void;
};

// Where the pointer was pressed, and how far it has moved since.
type Drag = { startX: number; startY: number; x: number; y: number };

// A pointer that moves less than this (in pixels) between press and release clicked.
const CLICK_DISTANCE = 3;

// One match drawn on the board. While it is dragged, "translate" moves it.
function Match({ x, y, angle, burned, outside, onGrab, onRelease, onDrop, onDragFrame, onRotate, onReset }: MatchProps) {
  // null when the match is not being dragged.
  const [drag, setDrag] = useState<Drag | null>(null);
  // Whether the pointer is on the match. While it is dragged, it always is.
  const [hovered, setHovered] = useState(false);

  // While the pointer is on the match, R turns it. Holding R down does not repeat.
  // The key goes to the whole page, not to the match, so useEffect listens there.
  useEffect(() => {
    if (!hovered) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key.toLowerCase() === 'r' && !event.repeat) onRotate();
    }


    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [hovered, onRotate]);

  useEffect(() => {
    if (drag) {
      onDragFrame();
    }
  }, [drag]);

  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    if (event.button !== 0) return; // only the left button drags, the right one resets
    // The match keeps getting the pointer events even when the pointer leaves it.
    event.currentTarget.setPointerCapture(event.pointerId);
    setDrag({ startX: event.clientX, startY: event.clientY, x: 0, y: 0 });
    onGrab();
  }

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    if (!drag) return;
    setDrag({ ...drag, x: event.clientX - drag.startX, y: event.clientY - drag.startY });
  }

  function handlePointerUp() {
    if (!drag) return;
    setDrag(null);
    onRelease();
    if (Math.hypot(drag.x, drag.y) < CLICK_DISTANCE) onRotate();
    else onDrop(drag.x, drag.y);
  }

  // TypeScript does not know CSS variables like --x, so "as" tells it this is fine.
  const style = {
    '--x': x,
    '--y': y,
    '--angle': `${angle}deg`,
    translate: drag ? `${drag.x}px ${drag.y}px` : undefined,
  } as CSSProperties;

  return (
    <div
      className={`match${drag ? ' dragging' : ''}`}
      data-outside={outside}
      data-diagonal={angle % 90 !== 0}
      style={style}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={() => {
        setDrag(null);
        onRelease();
      }}
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      onContextMenu={onReset} // Board turns off the browser's menu
    >
      <img src={burned ? burnedImage : matchImage} alt="" draggable={false} />
    </div>
  );
}

export default Match;
