/* eslint-disable @next/next/no-img-element */

interface BrandProps {
  /** Hauteur du logo en pixels. */
  size?: number;
  /** Affiche le mot « SIMULATEURS » à côté du logo. */
  withWordmark?: boolean;
}

/**
 * Lockup de marque : logo doré « S'investir » + label « SIMULATEURS ».
 * Le SVG est servi depuis /public (logo officiel fourni).
 */
export function Brand({ size = 34, withWordmark = true }: BrandProps) {
  return (
    <div className="flex items-center gap-2.5">
      <img
        src="/logo-sinvestir.svg"
        alt="S'investir"
        width={size}
        height={size}
        style={{ height: size, width: 'auto' }}
      />
      {withWordmark ? (
        <span className="text-sm font-semibold uppercase tracking-[0.25em] text-ink">
          Simulateurs
        </span>
      ) : null}
    </div>
  );
}
