const navigation = [
  {
    label: "OVERVIEW",
    items: [{ name: "Dashboard", icon: "◫", href: "#dashboard" }],
  },
  {
    label: "AIR & HEALTH",
    items: [
      { name: "Air Quality", icon: "◉", href: "#air-quality" },
      { name: "Family AirCare", icon: "♡", href: "#family-aircare" },
      { name: "Indoor Air", icon: "⌂", href: "#indoor-air" },
    ],
  },
  {
    label: "SUSTAINABILITY",
    items: [
      { name: "Daily Planner", icon: "▦", href: "#daily-planner" },
      { name: "Impact Tracker", icon: "↗", href: "#impact-tracker" },
      { name: "Community", icon: "♧", href: "#community" },
    ],
  },
];

export default function Sidebar() {
  return (
    <aside className="sticky top-0 flex h-screen w-[250px] shrink-0 self-start flex-col bg-[#153F32] px-5 py-6 text-white">
      {/* Brand */}
      <div className="mb-10 flex items-center gap-3 px-2">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#D8F0DF] text-xl text-[#176B4D]">
          ◈
        </div>

        <div>
          <h1 className="text-xl font-bold tracking-tight">VayuSense</h1>
          <p className="text-[10px] tracking-[2px] text-[#B7D2C2]">
            CLEAN AIR INTELLIGENCE
          </p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-8">
        {navigation.map((section) => (
          <div key={section.label}>
            <p className="mb-3 px-3 text-[10px] font-semibold tracking-[1.5px] text-[#91B5A1]">
              {section.label}
            </p>

            <div className="space-y-1">
              {section.items.map((item) => {
                const isActive = item.name === "Dashboard";

                return (
                  <a
                    key={item.name}
                    href={item.href}
                    className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-[13px] transition-colors ${
                      isActive
                        ? "bg-[#28634D] font-semibold text-white"
                        : "text-[#D0E0D5] hover:bg-[#204F3E] hover:text-white"
                    }`}
                  >
                    <span className="w-5 text-center text-base">
                      {item.icon}
                    </span>

                    {item.name}
                  </a>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Bottom information */}
      <div className="rounded-xl border border-white/10 bg-white/5 p-4">
        <div className="mb-2 flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-[#8DD7A7]" />
          <p className="text-xs font-medium text-white">Air awareness matters</p>
        </div>

        <p className="text-[11px] leading-relaxed text-[#B7D2C2]">
          Small everyday choices can help create a cleaner environment.
        </p>
      </div>

      <div className="mt-5 border-t border-white/10 pt-4">
        <p className="px-2 text-[10px] text-[#91B5A1]">
          VayuSense · Your clean air companion
        </p>
      </div>
    </aside>
  );
}