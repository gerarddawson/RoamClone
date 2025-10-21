import { 
  Calendar, 
  Search, 
  Network, 
  Download, 
  Upload, 
  Moon, 
  Sun,
  FileText,
  PlusCircle,
  LogOut
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useTheme } from './ThemeProvider';

interface NavbarProps {
  onTodayClick: () => void;
  onSearchClick: () => void;
  onGraphToggle: () => void;
  onExport: () => void;
  onImport: () => void;
  onNewNote: () => void;
  onLogout: () => void;
  graphOpen: boolean;
}

export function Navbar({
  onTodayClick,
  onSearchClick,
  onGraphToggle,
  onExport,
  onImport,
  onNewNote,
  onLogout,
  graphOpen,
}: NavbarProps) {
  const { theme, toggleTheme } = useTheme();

  return (
    <header className="h-16 border-b border-border bg-background/80 backdrop-blur-sm flex items-center justify-between px-4 gap-4">
      <div className="flex items-center gap-3">
        <FileText className="w-6 h-6 text-primary" data-testid="icon-logo" />
        <h1 className="text-xl font-semibold" data-testid="text-app-title">
          Roam Clone
        </h1>
      </div>

      <div className="flex items-center gap-2">
        <Button
          variant="default"
          size="default"
          onClick={onTodayClick}
          data-testid="button-today"
        >
          <Calendar className="w-4 h-4" />
          <span className="hidden sm:inline">Today</span>
        </Button>

        <Button
          variant="ghost"
          size="icon"
          onClick={onNewNote}
          data-testid="button-new-note"
        >
          <PlusCircle className="w-5 h-5" />
        </Button>

        <Button
          variant="ghost"
          size="icon"
          onClick={onSearchClick}
          data-testid="button-search"
        >
          <Search className="w-5 h-5" />
        </Button>

        <Button
          variant={graphOpen ? 'secondary' : 'ghost'}
          size="icon"
          onClick={onGraphToggle}
          data-testid="button-graph-toggle"
        >
          <Network className="w-5 h-5" />
        </Button>

        <div className="h-6 w-px bg-border mx-1" />

        <Button
          variant="ghost"
          size="icon"
          onClick={onExport}
          data-testid="button-export"
        >
          <Download className="w-5 h-5" />
        </Button>

        <Button
          variant="ghost"
          size="icon"
          onClick={onImport}
          data-testid="button-import"
        >
          <Upload className="w-5 h-5" />
        </Button>

        <Button
          variant="ghost"
          size="icon"
          onClick={toggleTheme}
          data-testid="button-theme-toggle"
        >
          {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
        </Button>

        <div className="h-6 w-px bg-border mx-1" />

        <Button
          variant="ghost"
          size="icon"
          onClick={onLogout}
          data-testid="button-logout"
        >
          <LogOut className="w-5 h-5" />
        </Button>
      </div>
    </header>
  );
}
