type MobileNavProps = {
  actions: { icon: React.ReactNode; label: string; onClick: () => void }[];
};

/** Replaces the side menu on small screens. */
export default function MobileNav({ actions }: MobileNavProps) {
  return (
    <nav className="flex md:hidden shrink-0 justify-around rounded-md border-[0.5px] border-line">
      {actions.map(({ icon, label, onClick }) => (
        <button
          key={label}
          type="button"
          onClick={onClick}
          className="flex flex-1 flex-col items-center gap-xs py-sm text-xs text-light cursor-pointer"
        >
          {icon}
          {label}
        </button>
      ))}
    </nav>
  );
}
