/** A fan palm over water, framed by a pavilion arch. Drawn for Palm & Tide. */
export function Emblem({ className }: { className?: string }) {
  // [rotation, length] of each leaf, mirrored about the centre.
  const leaves = [[-82, 0.66], [-55, 0.82], [-28, 0.94], [0, 1], [28, 0.94], [55, 0.82], [82, 0.66]];
  return (
    <svg className={className} viewBox="0 0 40 52" fill="none" aria-hidden="true">
      <path d="M1 51.25V20a19 19 0 0 1 38 0v31.25z" stroke="currentColor" strokeWidth="1.1" />
      <g fill="currentColor" transform="translate(20 31)">
        {leaves.map(([angle, length]) => (
          <path key={angle} d="M0 -1C2.1 -6 1.9 -12 0 -18C-1.9 -12 -2.1 -6 0 -1Z" transform={`rotate(${angle}) scale(${length})`} />
        ))}
      </g>
      <path
        d="M8 37c4-3 8-3 12 0s8 3 12 0M8 43c4-3 8-3 12 0s8 3 12 0"
        stroke="currentColor"
        strokeWidth="1.1"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function Wordmark({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-3 whitespace-nowrap ${className}`}>
      <Emblem className="h-10 w-auto shrink-0 sm:h-11" />
      <span className="flex flex-col">
        <span className="font-display text-[1.125rem] leading-none tracking-[0.16em] uppercase sm:text-[1.25rem]">
          Palm <em className="px-0.5 text-[1.2em] tracking-normal normal-case">&amp;</em> Tide
        </span>
        <span className="mt-1.5 text-[0.5625rem] leading-none font-medium tracking-[0.5em] uppercase">Koh Samui</span>
      </span>
    </span>
  );
}
