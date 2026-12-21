// A place for one match. Its position comes from the slot-<number> class in Board.css.
function Slot({ number, occupied }) {
  return <div className={`slot slot-${number}`} data-occupied={occupied} />;
}

export default Slot;
