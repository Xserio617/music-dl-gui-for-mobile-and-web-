import { Link } from "react-router-dom";

interface BackButtonProps {
  to?: string;
  label?: string;
  className?: string;
}

export default function BackButton({ to = "/", label = "Geri", className = "" }: BackButtonProps) {
  return (
    <Link
      to={to}
      className={`inline-flex items-center gap-1 text-[#642b2b] hover:text-[#522323] transition-colors ${className}`}
      aria-label={label}
    >
      <svg width="9" height="16" viewBox="0 0 7 14" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M6.083 1L0 7.083L6.07 13.152" stroke="currentColor" strokeWidth="2" fill="none" />
      </svg>
      <span className="text-[13px] leading-[16px] font-semibold">{label}</span>
    </Link>
  );
}
