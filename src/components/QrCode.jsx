import { useEffect, useRef } from 'react';

// Placeholder pattern that looks like a QR code. A real system would render a signed ticket token.
export default function QrCode({ value }) {
  const ref = useRef(null);
  useEffect(() => {
    const k = ref.current.getContext('2d');
    let h = 2166136261;
    for (const ch of value) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
    const r = () => ((h = Math.imul(h ^ (h >>> 15), 2246822507) ^ Math.imul(h ^ (h >>> 13), 3266489909)), (h >>> 0) / 4294967296);
    k.fillStyle = '#fff';
    k.fillRect(0, 0, 25, 25);
    k.fillStyle = '#111';
    for (let y = 0; y < 25; y++) for (let x = 0; x < 25; x++) if (r() < 0.5) k.fillRect(x, y, 1, 1);
    for (const [x, y] of [[0, 0], [18, 0], [0, 18]]) {
      k.fillStyle = '#fff'; k.fillRect(Math.max(0, x - 1), Math.max(0, y - 1), 8, 8);
      k.fillStyle = '#111'; k.fillRect(x, y, 7, 7);
      k.fillStyle = '#fff'; k.fillRect(x + 1, y + 1, 5, 5);
      k.fillStyle = '#111'; k.fillRect(x + 2, y + 2, 3, 3);
    }
  }, [value]);
  return <canvas ref={ref} width="25" height="25" />;
}
