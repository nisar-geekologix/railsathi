import Navbar from "./Navbar";
import BottomNav from "./BottomNav";

export default function AppShell({ children, navTitle, showBack, onBack, navRight }) {
  return (
    <div className="flex flex-col min-h-screen bg-[#f0f4f8]">
      <Navbar title={navTitle} showBack={showBack} onBack={onBack} rightAction={navRight} />
      <main className="flex-1 max-w-2xl w-full mx-auto pb-20">
        {children}
      </main>
      <BottomNav />
    </div>
  );
}
