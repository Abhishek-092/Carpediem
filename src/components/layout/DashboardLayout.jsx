export default function DashboardLayout({ children }) {
  return (
    <div className="min-h-[100dvh] bg-background text-text-main">
      <div className="mx-auto max-w-[1440px] px-3.5 py-3 md:px-6 md:py-5 flex flex-col lg:grid lg:grid-cols-12 gap-4 lg:gap-6 lg:h-[100dvh] lg:max-h-[100dvh] lg:overflow-hidden pb-24 lg:pb-5">
        {/* Main Planner Workspace: first on Android/mobile so TopNav + Quests appear immediately */}
        <main className="order-1 lg:order-2 lg:col-span-8 xl:col-span-9 w-full lg:h-full flex flex-col gap-3.5 lg:gap-4 min-h-0 lg:overflow-hidden">
          {children[1]}
        </main>

        {/* Left Companion & Status Sidebar: beside workspace on desktop, cleanly below on mobile */}
        <aside className="order-2 lg:order-1 lg:col-span-4 xl:col-span-3 w-full lg:h-full min-h-0 lg:overflow-y-auto custom-scrollbar lg:pr-1">
          {children[0]}
        </aside>
      </div>
    </div>
  );
}
