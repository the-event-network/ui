export default function Backdrop() {
  return (
    <>
      <div className="bg-grid" aria-hidden="true" />
      <div className="glow-layer" aria-hidden="true">
        <div className="glow-orb glow-orb-1" />
        <div className="glow-orb glow-orb-2" />
      </div>
    </>
  );
}
