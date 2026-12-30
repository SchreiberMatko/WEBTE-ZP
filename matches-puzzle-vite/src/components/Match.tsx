import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react';
import { play } from '../logic/motion';
import matchImage from '../assets/match.png';
import burnedImage from '../assets/match-burned.png';

type MatchProps = {
  // Where its middle is, in match lengths, and its angle (see logic/slots.ts).
  x: number;
  y: number;
  angle: number;
  // The length of a match on the screen, in pixels.
  unit: number;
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
  // Called on a right click, or when a finger is held on the match.
  onReset: () => void;
};

// Where the pointer was pressed, and how far it has moved since. A match can be caught while it
// is still sliding: "from" is how far from its place it was then (0 when it was not sliding).
type Drag = { startX: number; startY: number; fromX: number; fromY: number; x: number; y: number; touch: boolean };

// A pointer that moves less than this (in pixels) between press and release clicked.
const CLICK_DISTANCE = 3;

// A finger that stays on the match this long (in milliseconds) and moves less than this
// (in pixels, a finger is never quite still) does what a right click does.
const HOLD_TIME = 500;
const HOLD_DISTANCE = 8;

// One match drawn on the board. While it is dragged, "translate" moves it.
function Match({ x, y, angle, unit, burned, outside, onGrab, onRelease, onDrop, onDragFrame, onRotate, onReset }: MatchProps) {
  // null when the match is not being dragged.
  const [drag, setDrag] = useState<Drag | null>(null);
  // Whether the pointer is on the match. While it is dragged, it always is.
  const [hovered, setHovered] = useState(false);

  // How far from its place the match is drawn now, in pixels.
  const dx = drag ? drag.fromX + drag.x : 0;
  const dy = drag ? drag.fromY + drag.y : 0;

  const element = useRef<HTMLDivElement>(null);
  // Where it was drawn the last time, in match lengths, and its angle.
  const last = useRef<{ x: number; y: number; angle: number } | null>(null);

  // When its place or angle changes, it slides there from where it was: back when the move is
  // not allowed, home on Reset or a right click, or into the solution. A new match comes in.
  useLayoutEffect(() => {
    const before = last.current;
    const now = { x: x + dx / unit, y: y + dy / unit, angle };
    last.current = now;

    if (!before) {
      play(element.current, { opacity: [0, 1], translate: ['0 -16px', '0 0'] }, 320, (x + 6) * 25);
    } else if (drag) {
      // It is in the hand now, so nothing else moves it.
      element.current?.getAnimations().forEach(animation => animation.cancel());
    } else {
      const left = (before.x - now.x) * unit;
      const top = (before.y - now.y) * unit;
      const distance = Math.hypot(left, top);
      // The shorter way around, from -180 to 180.
      const turn = ((before.angle - angle + 540) % 360) - 180;
      if (distance < 1 && turn === 0) return;
      play(
        element.current,
        { translate: [`${left}px ${top}px`, '0 0'], rotate: [`${turn}deg`, '0deg'] },
        Math.min(480, 160 + distance)
      );
    }
  }, [x, y, angle, unit, drag, dx, dy]);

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

  // It lets go of the match first, so that lifting the finger after it does not turn the match.
  const holding = drag !== null && drag.touch && Math.hypot(drag.x, drag.y) < HOLD_DISTANCE;
  useEffect(() => {
    if (!holding) return;
    const timer = setTimeout(() => {
      setDrag(null);
      onRelease();
      onReset();
    }, HOLD_TIME);
    return () => clearTimeout(timer);
  }, [holding, onRelease, onReset]);

  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    if (event.button !== 0) return; // only the left button drags, the right one resets
    // The match keeps getting the pointer events even when the pointer leaves it.
    event.currentTarget.setPointerCapture(event.pointerId);
    // "translate" is "none", or like "12px -30px" while the match is sliding.
    const [fromX, fromY = 0] = getComputedStyle(event.currentTarget).translate.split(' ').map(value => parseFloat(value) || 0);
    setDrag({ startX: event.clientX, startY: event.clientY, fromX, fromY, x: 0, y: 0, touch: event.pointerType !== 'mouse' });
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
    else onDrop(dx, dy);
  }

  // TypeScript does not know CSS variables like --x, so "as" tells it this is fine.
  const style = {
    '--x': x,
    '--y': y,
    '--angle': `${angle}deg`,
    translate: drag ? `${dx}px ${dy}px` : undefined,
  } as CSSProperties;

  return (
    <div
      ref={element}
      className={`match${drag ? ' dragging' : ''}`}
      data-burned={burned}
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
      onContextMenu={() => {
        // Board turns off the browser's menu.
        setDrag(null);
        onRelease();
        onReset();
      }}
    >
      <img src={burned ? burnedImage : matchImage} alt="" draggable={false} />
    </div>
  );
}

export default Match;
