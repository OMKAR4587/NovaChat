
function AppLayout({ sidebar, children, isSidebarOpen }) {
  return (
    <div className="relative flex h-dvh w-full overflow-hidden bg-[#fafafa] text-zinc-900">
      {/* Mobile overlay */}
      {isSidebarOpen && (
        <div className="fixed inset-0 z-40 bg-black/20 backdrop-blur-[2px] md:hidden" />
      )}

      {/* Sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-50 border-r border-zinc-200 bg-white transition-all duration-300 ease-in-out md:relative md:z-auto ${isSidebarOpen ? "w-72 translate-x-0" : "w-16 -translate-x-full md:translate-x-0"}`}>
        {sidebar}
      </aside>

      {/* Main chat area */}
      <main className="relative flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
        {children}
      </main>
    </div>
  );
}

export default AppLayout;
