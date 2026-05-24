import clsx from "clsx";

interface LogoProps {
  size?: number;
  animated?: boolean;
  className?: string;
  withWordmark?: boolean;
}

export function Logo({ size = 64, animated = false, className, withWordmark = false }: LogoProps) {
  return (
    <div className={clsx("flex items-center gap-3", className)}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 100 100"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0"
      >
        {/* 三圈涟漪 */}
        <circle
          cx="50"
          cy="50"
          r="35"
          fill="none"
          stroke="#FCD34D"
          strokeWidth="0.6"
          opacity="0.15"
          className={animated ? "ripple ripple-3" : ""}
          style={{ transformOrigin: "50px 50px" }}
        />
        <circle
          cx="50"
          cy="50"
          r="25"
          fill="none"
          stroke="#FCD34D"
          strokeWidth="0.8"
          opacity="0.3"
          className={animated ? "ripple ripple-2" : ""}
          style={{ transformOrigin: "50px 50px" }}
        />
        <circle
          cx="50"
          cy="50"
          r="15"
          fill="none"
          stroke="#FCD34D"
          strokeWidth="1"
          opacity="0.55"
          className={animated ? "ripple" : ""}
          style={{ transformOrigin: "50px 50px" }}
        />
        {/* 中心金点 */}
        <circle cx="50" cy="50" r="5" fill="#FCD34D" />
      </svg>
      {withWordmark && (
        <div className="flex flex-col leading-tight">
          <span className="font-serif-zh font-semibold text-lg tracking-wide">灵镜</span>
          <span className="text-[10px] tracking-[0.25em] text-slate-400">CHAINMIRROR</span>
        </div>
      )}
    </div>
  );
}
