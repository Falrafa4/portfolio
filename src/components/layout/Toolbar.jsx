import { ArrowLeft, ArrowRight, RotateCw, PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { useNavigate, useLocation } from "react-router";
import Breadcrumb from "../common/Breadcrumb";
import SearchBar from "../common/SearchBar";
import { useLanguage } from "../../hooks/useLanguage";

export default function Toolbar({ isSidebarOpen, onToggleSidebar }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useLanguage();

  return (
    <div className="flex h-12 items-center justify-between gap-2 border-b border-border bg-surface/80 px-2 select-none dark:bg-surface/60 md:gap-4" role="toolbar" aria-label={t('toolbar.label')}>
      <div className="flex items-center gap-0.5 md:gap-1">
        <button
          onClick={() => navigate(-1)}
          className="p-1.5 rounded-md hover:bg-black/10 dark:hover:bg-white/10 text-text-main disabled:opacity-30 disabled:hover:bg-transparent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-1 dark:focus-visible:ring-offset-surface"
          aria-label={t('toolbar.back')}
          disabled={location.key === "default"}
        >
          <ArrowLeft size={18} strokeWidth={1.5} />
        </button>
        <button
          onClick={() => navigate(1)}
          className="p-1.5 rounded-md hover:bg-black/10 dark:hover:bg-white/10 text-text-main disabled:opacity-30 disabled:hover:bg-transparent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-1 dark:focus-visible:ring-offset-surface"
          aria-label={t('toolbar.forward')}
        >
          <ArrowRight size={18} strokeWidth={1.5} />
        </button>
        <button
          onClick={() => window.location.reload()}
          className="p-1.5 rounded-md hover:bg-black/10 dark:hover:bg-white/10 text-text-main transition-colors hidden sm:block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-1 dark:focus-visible:ring-offset-surface"
          aria-label={t('toolbar.refresh')}
        >
          <RotateCw size={16} strokeWidth={1.5} />
        </button>
        
        <div className="hidden md:block w-px h-5 bg-border mx-1"></div>
        
        <button
          onClick={onToggleSidebar}
          className="hidden md:inline-flex p-1.5 rounded-md hover:bg-black/10 dark:hover:bg-white/10 text-text-main transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-1 dark:focus-visible:ring-offset-surface items-center justify-center"
          aria-label={isSidebarOpen ? t('toolbar.minimize') : t('toolbar.expand')}
          title={isSidebarOpen ? t('toolbar.minimize') : t('toolbar.expand')}
        >
          {isSidebarOpen ? <PanelLeftClose size={18} strokeWidth={1.5} /> : <PanelLeftOpen size={18} strokeWidth={1.5} />}
        </button>
      </div>

      <div className="hidden min-w-0 flex-1 md:block">
        <Breadcrumb />
      </div>

      <SearchBar />
    </div>
  );
}
