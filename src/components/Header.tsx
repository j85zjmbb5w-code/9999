import { NavLink, useLocation } from 'react-router-dom';
import { LayoutGrid, PenTool, Settings2, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';

const NAV_ITEMS = [
  { path: '/', label: '工作台', icon: LayoutGrid },
  { path: '/models', label: '模型管理', icon: Settings2 },
];

export default function Header() {
  const { pathname } = useLocation();
  const isEditor = pathname.startsWith('/editor');

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/80 backdrop-blur-xl">
      <div className="flex h-14 items-center justify-between px-4 md:px-6">
        <div className="flex items-center gap-8">
          <NavLink to="/" className="flex items-center gap-2">
            <div className="flex size-8 items-center justify-center rounded-lg bg-gradient-to-br from-primary to-purple-500 text-primary-foreground shadow-lg shadow-primary/20">
              <Sparkles className="size-4" />
            </div>
            <span className="text-sm font-bold tracking-tight">短剧画布 AI</span>
          </NavLink>

          <nav className="hidden items-center gap-1 md:flex">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive =
                item.path === '/' ? pathname === '/' : pathname.startsWith(item.path);
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.path === '/'}
                  className={cn(
                    'flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors',
                    isActive
                      ? 'bg-accent text-accent-foreground'
                      : 'text-muted-foreground hover:bg-accent/50 hover:text-foreground',
                  )}
                >
                  <Icon className="size-4" />
                  {item.label}
                </NavLink>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-3">
          {isEditor && (
            <div className="hidden items-center gap-2 rounded-lg border border-border/50 bg-card/50 px-3 py-1.5 md:flex">
              <PenTool className="size-3.5 text-primary" />
              <span className="text-xs font-medium">画布编辑中</span>
            </div>
          )}
          <div className="flex size-8 items-center justify-center rounded-full bg-gradient-to-br from-primary/20 to-purple-500/20 text-xs font-semibold text-primary">
            U
          </div>
        </div>
      </div>
    </header>
  );
}
