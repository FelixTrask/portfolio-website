import { useRef, useState } from 'react';

// Something you can pick up and move around. A click (or Enter) without a drag
// calls onOpen, so dragging never triggers it by accident.
export default function Draggable({ className = '', style, rotate = 0, label, onOpen, onLift, children }) {
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const drag = useRef(null);

  const onPointerDown = (e) => {
    if (e.button !== 0) return;
    drag.current = { sx: e.clientX, sy: e.clientY, ox: pos.x, oy: pos.y, moved: false };
    e.currentTarget.setPointerCapture(e.pointerId);
    onLift?.();
  };

  const onPointerMove = (e) => {
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.sx;
    const dy = e.clientY - d.sy;
    if (!d.moved && Math.hypot(dx, dy) < 5) return;
    d.moved = true;
    setDragging(true);
    setPos({ x: d.ox + dx, y: d.oy + dy });
  };

  const onPointerUp = () => {
    const d = drag.current;
    drag.current = null;
    setDragging(false);
    if (d && !d.moved) onOpen?.();
  };

  return (
    <div
      className={`draggable ${dragging ? 'is-dragging' : ''} ${className}`}
      style={{ ...style, translate: `${pos.x}px ${pos.y}px`, rotate: `${rotate}deg` }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      onKeyDown={(e) => e.key === 'Enter' && onOpen?.()}
      tabIndex={onOpen ? 0 : undefined}
      role={onOpen ? 'link' : undefined}
      aria-label={label}
    >
      {children}
    </div>
  );
}
