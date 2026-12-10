/**
 * RF88: a caixa de periféricos, no estilo de desenho de caixa de brinquedos. Cores fixas, como a
 * planta do mapa; é só reforço visual, o nome da categoria vai em texto.
 */
export function ToyBoxIcon({ className }: { className?: string }) {
  return (
    <svg
      data-icon="toy-box"
      viewBox="0 0 64 64"
      aria-hidden="true"
      className={className}
      stroke="#3f2d20"
      strokeWidth={2}
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      {/* Fone, controle e microfone saindo da caixa. */}
      <path d="M14 30V22a11 11 0 0 1 22 0v8" fill="none" strokeWidth={6} />
      <path d="M14 30V22a11 11 0 0 1 22 0v8" fill="none" stroke="#38bdf8" strokeWidth={2.5} />
      <rect x={9} y={22} width={9} height={12} rx={4} fill="#38bdf8" />
      <g transform="rotate(14 43 22)">
        <rect x={32} y={13} width={23} height={16} rx={8} fill="#a78bfa" />
        <path d="M37 21h6M40 18v6" fill="none" />
        <circle cx={49} cy={19} r={1.8} fill="#fde047" strokeWidth={1.2} />
        <circle cx={48} cy={24} r={1.8} fill="#4ade80" strokeWidth={1.2} />
      </g>
      <path d="M29 20c-2-5 3-6 2-11" fill="none" />
      <circle cx={31} cy={8} r={3.5} fill="#f472b6" />
      {/* Abas abertas, corpo, borda e a carinha. */}
      <path d="M8 32 3 24l15-1 5 9zM56 32l5-8-15-1-5 9z" fill="#fbbf24" />
      <path d="M8 32h48l-3 25a3 3 0 0 1-3 3H14a3 3 0 0 1-3-3z" fill="#fb7b52" />
      <rect x={6} y={30} width={52} height={7} rx={3} fill="#fbbf24" />
      <g fill="#3f2d20" stroke="none">
        <circle cx={24} cy={46} r={2} />
        <circle cx={40} cy={46} r={2} />
      </g>
      <path d="M27 50q5 5 10 0" fill="none" />
      <g fill="#fda4af" stroke="none">
        <circle cx={19} cy={51} r={2.5} />
        <circle cx={45} cy={51} r={2.5} />
      </g>
    </svg>
  );
}
