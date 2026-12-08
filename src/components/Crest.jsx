// Simple castle shield for the concept (not the club's official crest).
export default function Crest({ size = 34 }) {
  return (
    <svg width={size} height={size * 1.15} viewBox="0 0 40 46" aria-hidden="true">
      <path d="M20 1 38 7v16c0 11-8 18-18 22C10 41 2 34 2 23V7z" fill="#ffc72c" stroke="#111" strokeWidth="1.5" />
      <path d="M10 31V18h3v3h3v-3h3v3h2v-3h3v3h3v-3h3v13z" fill="#111" />
      <rect x="17.5" y="25" width="5" height="6" rx="2.5" fill="#ffc72c" />
    </svg>
  );
}
