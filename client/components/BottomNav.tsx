import { Link, useLocation } from "react-router-dom";

const SearchIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
    <path
      d="M19.6 21L13.3 14.7C12.8 15.1 12.225 15.4167 11.575 15.65C10.925 15.8833 10.2333 16 9.5 16C7.68333 16 6.14583 15.3708 4.8875 14.1125C3.62917 12.8542 3 11.3167 3 9.5C3 7.68333 3.62917 6.14583 4.8875 4.8875C6.14583 3.62917 7.68333 3 9.5 3C11.3167 3 12.8542 3.62917 14.1125 4.8875C15.3708 6.14583 16 7.68333 16 9.5C16 10.2333 15.8833 10.925 15.65 11.575C15.4167 12.225 15.1 12.8 14.7 13.3L21 19.6L19.6 21ZM9.5 14C10.75 14 11.8125 13.5625 12.6875 12.6875C13.5625 11.8125 14 10.75 14 9.5C14 8.25 13.5625 7.1875 12.6875 6.3125C11.8125 5.4375 10.75 5 9.5 5C8.25 5 7.1875 5.4375 6.3125 6.3125C5.4375 7.1875 5 8.25 5 9.5C5 10.75 5.4375 11.8125 6.3125 12.6875C7.1875 13.5625 8.25 14 9.5 14Z"
      fill="currentColor"
    />
  </svg>
);

const HomeIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
    <path
      d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z"
      fill="currentColor"
    />
  </svg>
);

const MusicIcon = () => (
  <svg width="27" height="27" viewBox="0 0 27 27" fill="none">
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M26.1818 0C26.6337 0 27 0.366313 27 0.818182V26.1818C27 26.6337 26.6337 27 26.1818 27H0.818182C0.366313 27 1.31781e-08 26.6337 0 26.1818V0.818182C0 0.366313 0.366313 1.31779e-08 0.818182 0H26.1818ZM17.9644 7.20384L10.8433 8.39076C10.449 8.4566 10.1598 8.79793 10.1598 9.19775V14.498C9.8622 14.3793 9.53765 14.3134 9.19775 14.3134C7.76282 14.3134 6.59955 15.4769 6.59939 16.9118C6.5994 18.3468 7.76273 19.5105 9.19775 19.5105C10.6328 19.5105 11.7961 18.3468 11.7961 16.9118V9.89049L17.2809 8.97643V13.3114C16.9832 13.1927 16.6585 13.1269 16.3185 13.1269C14.8836 13.127 13.7202 14.2903 13.7201 15.7252C13.7202 17.1602 14.8836 18.3235 16.3185 18.3236C17.7087 18.3236 18.8441 17.2316 18.9137 15.8587L18.9173 15.7252V8.01083C18.9172 7.77037 18.8111 7.54184 18.6276 7.38641C18.4442 7.23109 18.2016 7.16434 17.9644 7.20384Z"
      fill="currentColor"
    />
  </svg>
);

export default function BottomNav() {
  const location = useLocation();
  const path = location.pathname;

  const isActive = (route: string) =>
    route === "/" ? path === "/" : path.startsWith(route);

  const navItems = [
    { to: "/search", icon: <SearchIcon />, label: "Ara" },
    { to: "/", icon: <HomeIcon />, label: "Ana Sayfa" },
    { to: "/library", icon: <MusicIcon />, label: "Kütüphane" },
  ];

  return (
    <div className="flex items-center justify-around px-8 pb-6 pt-3 bg-gradient-to-t from-black/90 to-transparent border-t border-white/5">
      {navItems.map(({ to, icon, label }) => (
        <Link
          key={to}
          to={to}
          className={`flex flex-col items-center gap-1 transition-colors ${
            isActive(to) ? "text-[#D24C4D]" : "text-[#D9D9D9]"
          }`}
        >
          {icon}
        </Link>
      ))}
    </div>
  );
}
