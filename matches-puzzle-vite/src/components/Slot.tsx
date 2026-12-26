import type { CSSProperties } from 'react';
import { SLOTS } from '../logic/slots';

type SlotProps = {
  number: number;
  occupied: boolean;
};

// A place for one match. Its position comes from SLOTS in logic/slots.ts.
function Slot({ number, occupied }: SlotProps) {
  const { x, y, angle } = SLOTS[number];
  const style = { '--x': x, '--y': y, '--angle': `${angle}deg` } as CSSProperties;
  return <div className="slot" data-occupied={occupied} style={style} />;
}

export default Slot;
