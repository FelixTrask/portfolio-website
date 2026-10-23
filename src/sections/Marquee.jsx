// A big scrolling line of blackletter text.
export default function Marquee({ text }) {
  const items = Array.from({ length: 6 }, (_, i) => <span key={i}>{text}</span>);
  return (
    <div className="marquee-wrap">
      <div className="marquee" aria-label={text}>
        <div className="marquee__track" aria-hidden="true">
          {items}
          {items}
        </div>
      </div>
    </div>
  );
}
