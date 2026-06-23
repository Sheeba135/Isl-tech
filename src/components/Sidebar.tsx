import { Upload, Clock, Settings, Hand } from "lucide-react";
import { cn } from "@/lib/utils";

type View = "translate" | "history" | "settings";

interface SidebarProps {
  activeView: View;
  onViewChange: (view: View) => void;
}

const navItems: { id: View; label: string; icon: React.ElementType; ariaLabel: string }[] = [
  { id: "translate", label: "New Translation", icon: Upload, ariaLabel: "Start a new sign language translation" },
  { id: "history", label: "History", icon: Clock, ariaLabel: "View translation history" },
  { id: "settings", label: "Settings", icon: Settings, ariaLabel: "Application settings" },
];

const Sidebar = ({ activeView, onViewChange }: SidebarProps) => {
  return (
    <aside className="w-64 h-screen border-r bg-card flex flex-col" role="navigation" aria-label="Main navigation">
      {/* Logo */}
      <div className="p-6 border-b">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center">
            <Hand className="w-5 h-5 text-primary-foreground" />
          </div>
          <div>
            <h1 className="text-lg font-bold sl-heading">SignLearn</h1>
            <p className="text-xs sl-subtext">ISL Video Translator</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-1">
        {navItems.map(({ id, label, icon: Icon, ariaLabel }) => (
          <button
            key={id}
            onClick={() => onViewChange(id)}
            aria-label={ariaLabel}
            aria-current={activeView === id ? "page" : undefined}
            className={cn(
              "w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
              activeView === id
                ? "bg-sidebar-accent text-sidebar-accent-foreground"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            )}
          >
            <Icon className="w-5 h-5" aria-hidden="true" />
            {label}
          </button>
        ))}
      </nav>

      {/* Footer */}
      <div className="p-4 border-t">
        <p className="text-xs sl-subtext text-center">
          Accessible ISL Translation
        </p>
      </div>
    </aside>
  );
};

export default Sidebar;
