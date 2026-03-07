interface FavoriteButtonProps {
  active: boolean;
  onClick: () => void;
  className?: string;
  iconSize?: number;
}

export default function FavoriteButton({ active, onClick, className = "", iconSize = 18 }: FavoriteButtonProps) {
  return (
    <button
      type="button"
      aria-label={active ? "Favorilerden kaldir" : "Favorilere ekle"}
      onClick={(event) => {
        event.stopPropagation();
        onClick();
      }}
      className={`h-8 w-8 rounded-full grid place-items-center transition-colors ${
        active ? "text-[#ff6b7c] bg-white/15" : "text-white/55 hover:text-white/85 hover:bg-white/10"
      } ${className}`}
    >
      <svg width={iconSize} height={iconSize} viewBox="0 0 24 24" fill={active ? "currentColor" : "none"}>
        <path
          d="M12 21.35L10.55 20.03C5.4 15.36 2 12.27 2 8.5C2 5.41 4.42 3 7.5 3C9.24 3 10.91 3.81 12 5.08C13.09 3.81 14.76 3 16.5 3C19.58 3 22 5.41 22 8.5C22 12.27 18.6 15.36 13.45 20.04L12 21.35Z"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
      </svg>
    </button>
  );
}
