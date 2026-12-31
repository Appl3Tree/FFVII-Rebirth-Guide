import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ComponentType,
} from 'react';
import {
  Archive,
  ChevronDown,
  Cloud,
  Eye,
  EyeOff,
  Menu,
  Moon,
  Search,
  Sun,
  X,
} from 'lucide-react';
import { CHAPTER_META } from './data/chapterMeta';
import { getPlaystyleProgressSummary, getProgressSummary } from './data/progressIds';
import { useCompanionMode } from './hooks/useCompanionMode';
import { useGuideProgress } from './hooks/useGuideProgress';
import { SurveyMeterSvg } from './components/svg/SurveyMeterSvg';
import { GameEmblemMark } from './components/ui/GameEmblem';
import {
  AssessReticleIcon,
  BusterCrossedBladesIcon,
  GaiaHorizonCompassIcon,
  GoldSaucerTroveIcon,
  MateriaArsenalIcon,
  PlayLogTrophyIcon,
  RebirthCursorChevron,
  RebirthMenuDiamondPip,
  RemnawaveTowerIcon,
} from './components/ui/GameIcons';
import { ModalShell } from './components/ui/ModalShell';
import { lockBodyScroll } from './components/ui/scrollLock';
import { ModalErrorBoundary, ViewBoundary } from './components/ui/ViewBoundary';
import type { NavigationRequest } from './components/ui/tabListNav';
import { ExpeditionHubView } from './components/views/ExpeditionHubView';
import type { ActiveView, SearchResultItem } from './types/guide';

const VIEW_LOADERS = {
  walkthrough: () =>
    import('./components/views/StoryWalkthroughView').then((m) => ({
      default: m.StoryWalkthroughView,
    })),
  world: () =>
    import('./components/views/WorldIntelAndJobsView').then((m) => ({
      default: m.WorldIntelAndJobsView,
    })),
  trove: () =>
    import('./components/views/TroveAndSimView').then((m) => ({
      default: m.TroveAndSimView,
    })),
  bestiary: () =>
    import('./components/views/EnemyIntelBestiaryView').then((m) => ({
      default: m.EnemyIntelBestiaryView,
    })),
  arsenal: () =>
    import('./components/views/ArsenalTransmuterView').then((m) => ({
      default: m.ArsenalTransmuterView,
    })),
  trophies: () =>
    import('./components/views/TrophiesView').then((m) => ({
      default: m.TrophiesView,
    })),
};

const MODAL_LOADERS = {
  search: () =>
    import('./components/ui/CommandPalette').then((m) => ({ default: m.CommandPalette })),
  auth: () => import('./components/ui/AuthSyncModal').then((m) => ({ default: m.AuthSyncModal })),
  backup: () => import('./components/ui/BackupModal').then((m) => ({ default: m.BackupModal })),
  conflict: () =>
    import('./components/ui/SyncConflictModal').then((m) => ({ default: m.SyncConflictModal })),
};

type LazyViewKey = keyof typeof VIEW_LOADERS;
type LazyModalKey = keyof typeof MODAL_LOADERS;
type OverlayKind = 'none' | 'drawer' | 'search' | 'auth' | 'backup';

const ATLAS_TABS: readonly {
  id: ActiveView;
  label: string;
  shortLabel: string;
  code: string;
  icon: ComponentType<{ className?: string }>;
}[] = [
  {
    id: 'hub',
    label: 'Expedition Hub',
    shortLabel: 'Hub',
    code: 'A0',
    icon: GaiaHorizonCompassIcon,
  },
  {
    id: 'walkthrough',
    label: 'Story Walkthrough',
    shortLabel: 'Walkthrough',
    code: 'A1',
    icon: BusterCrossedBladesIcon,
  },
  {
    id: 'world',
    label: 'World Intel, Jobs & Dates',
    shortLabel: 'World & Jobs',
    code: 'A2',
    icon: RemnawaveTowerIcon,
  },
  {
    id: 'trove',
    label: 'Trove, Minigames & VR',
    shortLabel: 'Trove & VR',
    code: 'A3',
    icon: GoldSaucerTroveIcon,
  },
  {
    id: 'bestiary',
    label: 'Enemy Intel Bestiary',
    shortLabel: 'Enemy Intel',
    code: 'A4',
    icon: AssessReticleIcon,
  },
  {
    id: 'arsenal',
    label: 'Arsenal & Transmuter',
    shortLabel: 'Arsenal & Shops',
    code: 'A5',
    icon: MateriaArsenalIcon,
  },
  {
    id: 'trophies',
    label: 'Trophies & Editions',
    shortLabel: 'Trophies',
    code: 'A6',
    icon: PlayLogTrophyIcon,
  },
];

const DRAWER_FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(', ');

function ViewLoadingFallback({ label }: { label: string }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="atlas-card flex min-h-[240px] flex-col items-center justify-center gap-2 p-8 text-center"
    >
      <GameEmblemMark size={44} />
      <p className="font-atlas text-base font-bold tracking-tight text-[var(--text-primary)]">
        Loading {label}…
      </p>
      <p className="font-mono text-xs text-[var(--text-muted)]">Charting Gaia Field Atlas</p>
    </div>
  );
}

function ModalLoadingFallback({
  title,
  onClose,
  closeDisabled = false,
}: {
  title: string;
  onClose: () => void;
  closeDisabled?: boolean;
}) {
  return (
    <ModalShell
      open={true}
      onClose={onClose}
      closeDisabled={closeDisabled}
      shouldRestoreFocus={() => false}
      title={title}
      maxWidthClass="max-w-md"
    >
      <p role="status" className="py-6 text-center text-sm text-[var(--text-secondary)]">
        Loading…
      </p>
    </ModalShell>
  );
}

const PRELOAD_RELOAD_KEY = 'ff7RebirthGuide.preloadReloadAt';
const PRELOAD_RELOAD_COOLDOWN_MS = 30_000;

function getSyncShortLabel(status: string, signedIn: boolean): string {
  if (!signedIn) return 'Sync';
  switch (status) {
    case 'saving':
      return 'Saving…';
    case 'loading-cloud':
      return 'Checking…';
    case 'error':
      return 'Sync Paused';
    case 'conflict':
      return 'Resolve Sync';
    case 'saved':
      return 'Synced';
    default:
      return 'Sync';
  }
}

function getSyncAriaLabel(status: string, signedIn: boolean): string {
  if (!signedIn) return 'Sync: Save & Cloud Sync';
  switch (status) {
    case 'saving':
      return 'Saving… — Cloud Sync';
    case 'loading-cloud':
      return 'Checking… — Cloud Sync';
    case 'error':
      return 'Sync Paused — Open Cloud Sync to retry';
    case 'conflict':
      return 'Resolve Sync — Choose how to combine progress';
    case 'saved':
      return 'Synced — Cloud Sync active';
    default:
      return 'Sync: Save & Cloud Sync';
  }
}

function getSyncIconClass(status: string, signedIn: boolean): string {
  if (!signedIn) return 'text-[var(--accent-ocean-strong)]';
  switch (status) {
    case 'error':
    case 'conflict':
      return 'text-[var(--accent-crimson-strong)]';
    case 'saving':
    case 'loading-cloud':
      return 'text-[var(--accent-gold-strong)]';
    case 'saved':
      return 'text-[var(--accent-emerald-strong)]';
    default:
      return 'text-[var(--accent-ocean-strong)]';
  }
}

export function App() {
  const {
    state,
    user,
    syncStatus,
    conflict,
    setSpoilerSafe,
    setTheme,
    setActiveChapter,
    signOut,
  } = useGuideProgress();
  const { playstyle } = useCompanionMode();

  const [activeView, setActiveView] = useState<ActiveView>('hub');
  const [activeOverlay, setActiveOverlay] = useState<OverlayKind>('none');
  const [pendingNav, setPendingNav] = useState<NavigationRequest | null>(null);

  const [lazyViews, setLazyViews] = useState(() => ({
    walkthrough: lazy(VIEW_LOADERS.walkthrough),
    world: lazy(VIEW_LOADERS.world),
    trove: lazy(VIEW_LOADERS.trove),
    bestiary: lazy(VIEW_LOADERS.bestiary),
    arsenal: lazy(VIEW_LOADERS.arsenal),
    trophies: lazy(VIEW_LOADERS.trophies),
  }));

  const [lazyModals, setLazyModals] = useState(() => ({
    search: lazy(MODAL_LOADERS.search),
    auth: lazy(MODAL_LOADERS.auth),
    backup: lazy(MODAL_LOADERS.backup),
    conflict: lazy(MODAL_LOADERS.conflict),
  }));

  const retryView = useCallback((key: LazyViewKey) => {
    setLazyViews((prev) => {
      switch (key) {
        case 'walkthrough':
          return { ...prev, walkthrough: lazy(VIEW_LOADERS.walkthrough) };
        case 'world':
          return { ...prev, world: lazy(VIEW_LOADERS.world) };
        case 'trove':
          return { ...prev, trove: lazy(VIEW_LOADERS.trove) };
        case 'bestiary':
          return { ...prev, bestiary: lazy(VIEW_LOADERS.bestiary) };
        case 'arsenal':
          return { ...prev, arsenal: lazy(VIEW_LOADERS.arsenal) };
        case 'trophies':
          return { ...prev, trophies: lazy(VIEW_LOADERS.trophies) };
      }
    });
  }, []);

  const retryModal = useCallback((key: LazyModalKey) => {
    setLazyModals((prev) => {
      switch (key) {
        case 'search':
          return { ...prev, search: lazy(MODAL_LOADERS.search) };
        case 'auth':
          return { ...prev, auth: lazy(MODAL_LOADERS.auth) };
        case 'backup':
          return { ...prev, backup: lazy(MODAL_LOADERS.backup) };
        case 'conflict':
          return { ...prev, conflict: lazy(MODAL_LOADERS.conflict) };
      }
    });
  }, []);

  const navNonceRef = useRef(0);
  const activeViewRef = useRef<ActiveView>(activeView);
  activeViewRef.current = activeView;
  const mainRef = useRef<HTMLElement | null>(null);
  const drawerRef = useRef<HTMLDivElement | null>(null);
  const drawerTriggerRef = useRef<HTMLButtonElement | null>(null);
  const overlayReturnFocusRef = useRef<HTMLElement | null>(null);
  const skipOverlayFocusRestoreRef = useRef(false);
  const activeOverlayRef = useRef<OverlayKind>('none');
  const prevEffectiveOverlayRef = useRef<OverlayKind | 'conflict'>('none');

  useEffect(() => {
    const handlePreloadError = (event: Event) => {
      try {
        const now = Date.now();
        const raw = window.sessionStorage.getItem(PRELOAD_RELOAD_KEY);
        const lastReload = raw ? Number(raw) : 0;
        if (
          Number.isFinite(lastReload) &&
          lastReload > 0 &&
          now - lastReload < PRELOAD_RELOAD_COOLDOWN_MS
        ) {
          return;
        }
        window.sessionStorage.setItem(PRELOAD_RELOAD_KEY, String(now));
        event.preventDefault();
        window.location.reload();
      } catch {
        // Fall through to ViewBoundary / ModalErrorBoundary if sessionStorage is unavailable.
      }
    };
    window.addEventListener('vite:preloadError', handlePreloadError, { once: true });
    return () => window.removeEventListener('vite:preloadError', handlePreloadError);
  }, []);

  const summary = useMemo(
    () => getProgressSummary(state.checked, state.preferences.platform),
    [state.checked, state.preferences.platform],
  );
  const playstyleSummary = useMemo(
    () => getPlaystyleProgressSummary(state.checked, state.preferences.platform, playstyle),
    [state.checked, state.preferences.platform, playstyle],
  );

  const effectiveOverlay: OverlayKind | 'conflict' = conflict ? 'conflict' : activeOverlay;

  useEffect(() => {
    activeOverlayRef.current = activeOverlay;
  }, [activeOverlay]);

  useEffect(() => {
    if (conflict) {
      if (
        activeOverlayRef.current === 'none' &&
        !overlayReturnFocusRef.current &&
        document.activeElement instanceof HTMLElement &&
        document.activeElement !== document.body
      ) {
        overlayReturnFocusRef.current = document.activeElement;
      }
      setActiveOverlay('none');
    }
  }, [conflict]);

  const openOverlay = useCallback((kind: Exclude<OverlayKind, 'none'>) => {
    if (
      activeOverlayRef.current === 'none' &&
      document.activeElement instanceof HTMLElement &&
      document.activeElement !== document.body
    ) {
      overlayReturnFocusRef.current = document.activeElement;
    } else if (kind === 'drawer' && !overlayReturnFocusRef.current) {
      overlayReturnFocusRef.current = drawerTriggerRef.current;
    }
    skipOverlayFocusRestoreRef.current = false;
    setActiveOverlay(kind);
  }, []);

  const closeOverlay = useCallback((options?: { skipFocusRestore?: boolean }) => {
    if (options?.skipFocusRestore) {
      skipOverlayFocusRestoreRef.current = true;
    }
    setActiveOverlay('none');
  }, []);

  useEffect(() => {
    const prev = prevEffectiveOverlayRef.current;
    prevEffectiveOverlayRef.current = effectiveOverlay;
    if (prev !== 'none' && effectiveOverlay === 'none') {
      const skip = skipOverlayFocusRestoreRef.current;
      skipOverlayFocusRestoreRef.current = false;
      const target = overlayReturnFocusRef.current;
      overlayReturnFocusRef.current = null;
      if (skip) return;

      if (
        target &&
        target.isConnected &&
        target.getClientRects().length > 0 &&
        !target.closest('[inert]')
      ) {
        target.focus();
      } else {
        const activeTabEl = document.querySelector<HTMLElement>(
          '.atlas-index-tab[aria-current="page"]',
        );
        if (activeTabEl && activeTabEl.getClientRects().length > 0) {
          activeTabEl.focus();
        } else {
          mainRef.current?.focus({ preventScroll: true });
        }
      }
    }
  }, [effectiveOverlay]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.isComposing || conflict) return;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (activeOverlayRef.current === 'search') {
          closeOverlay();
        } else {
          openOverlay('search');
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [conflict, openOverlay, closeOverlay]);

  useEffect(() => {
    if (effectiveOverlay !== 'drawer' || typeof window.matchMedia !== 'function') return;
    const mq = window.matchMedia('(min-width: 1024px)');
    if (mq.matches) {
      closeOverlay();
      return;
    }
    const handleChange = (e: MediaQueryListEvent) => {
      if (e.matches) closeOverlay();
    };
    mq.addEventListener('change', handleChange);
    return () => mq.removeEventListener('change', handleChange);
  }, [effectiveOverlay, closeOverlay]);

  useEffect(() => {
    if (effectiveOverlay !== 'drawer') return;
    const releaseLock = lockBodyScroll();
    const drawerEl = drawerRef.current;
    if (drawerEl) {
      const first = drawerEl.querySelector<HTMLElement>(DRAWER_FOCUSABLE_SELECTOR);
      if (first) first.focus();
      else drawerEl.focus();
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.isComposing) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        closeOverlay();
        return;
      }
      if (e.key !== 'Tab') return;
      const el = drawerRef.current;
      if (!el) return;
      const items = Array.from(el.querySelectorAll<HTMLElement>(DRAWER_FOCUSABLE_SELECTOR)).filter(
        (node) => node.getClientRects().length > 0,
      );
      if (items.length === 0) {
        e.preventDefault();
        el.focus();
        return;
      }
      const first = items[0]!;
      const last = items[items.length - 1]!;
      const active = document.activeElement;
      if (!(active instanceof HTMLElement) || !el.contains(active)) {
        e.preventDefault();
        first.focus();
      } else if (e.shiftKey && active === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && active === last) {
        e.preventDefault();
        first.focus();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      releaseLock();
    };
  }, [effectiveOverlay, closeOverlay]);

  const focusMainContent = useCallback(() => {
    window.requestAnimationFrame(() => {
      mainRef.current?.focus({ preventScroll: true });
    });
  }, []);

  const navigateTo = useCallback(
    (view: ActiveView, chapter?: number, anchorId?: string) => {
      const viewChanged = activeViewRef.current !== view;
      const focusInsideMain =
        document.activeElement instanceof HTMLElement &&
        Boolean(mainRef.current?.contains(document.activeElement));

      if (view === 'walkthrough' && chapter !== undefined) {
        setActiveChapter(chapter);
      }

      activeViewRef.current = view;
      setActiveView(view);

      if (anchorId || (view === 'walkthrough' && chapter !== undefined)) {
        navNonceRef.current += 1;
        setPendingNav({
          view,
          anchorId,
          chapter,
          nonce: navNonceRef.current,
        });
      } else {
        setPendingNav(null);
        window.scrollTo({ top: 0, behavior: 'auto' });
        if (viewChanged && focusInsideMain) {
          focusMainContent();
        }
      }
    },
    [setActiveChapter, focusMainContent],
  );

  const handleNavigateTarget = useCallback(
    (view: ActiveView, anchorId?: string) => {
      navigateTo(view, undefined, anchorId);
    },
    [navigateTo],
  );

  const handleSearchSelect = useCallback(
    (item: SearchResultItem) => {
      navigateTo(item.targetView, item.targetChapter, item.targetAnchorId);
    },
    [navigateTo],
  );

  const consumeNav = useCallback(() => {
    setPendingNav(null);
  }, []);

  const isDark = state.preferences.theme === 'dark';
  const spoilerSafe = state.preferences.spoilerSafe;

  const StoryWalkthroughView = lazyViews.walkthrough;
  const WorldIntelAndJobsView = lazyViews.world;
  const TroveAndSimView = lazyViews.trove;
  const EnemyIntelBestiaryView = lazyViews.bestiary;
  const ArsenalTransmuterView = lazyViews.arsenal;
  const TrophiesView = lazyViews.trophies;

  const CommandPalette = lazyModals.search;
  const AuthSyncModal = lazyModals.auth;
  const BackupModal = lazyModals.backup;
  const SyncConflictModal = lazyModals.conflict;

  return (
    <div className="atlas-canvas min-h-screen text-[var(--text-primary)]">
      <a
        href="#atlas-main-content"
        inert={effectiveOverlay !== 'none'}
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:inline-flex focus:min-h-[44px] focus:items-center focus:rounded focus:bg-[var(--primary-fill)] focus:px-4 focus:py-2 focus:text-sm focus:font-bold focus:text-[var(--accent-emerald-ink)]"
      >
        Skip to main content
      </a>

      {/* <lg Compact Mobile/Tablet Expedition Top Bar */}
      <header
        inert={effectiveOverlay !== 'none'}
        className="atlas-masthead sticky top-0 z-40 lg:hidden"
      >
        <div className="flex h-[56px] items-center justify-between gap-1.5 px-3 sm:px-5">
          <div className="min-w-0 font-atlas text-sm font-extrabold tracking-tight text-[var(--text-primary)] sm:text-base">
            <button
              type="button"
              onClick={() => navigateTo('hub')}
              className="atlas-touch inline-flex max-w-full items-center gap-1.5 text-left sm:gap-2"
            >
              <GameEmblemMark size={30} className="shrink-0" />
              <span className="truncate">FFVII Rebirth</span>
            </button>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={() => openOverlay('search')}
              aria-label="Search Gaia Expedition Atlas"
              aria-keyshortcuts="Control+K Meta+K"
              className="atlas-btn-ghost atlas-touch inline-flex h-11 w-11 items-center justify-center sm:w-auto sm:gap-1.5 sm:px-3"
            >
              <Search className="h-4 w-4 text-[var(--accent-emerald-strong)]" aria-hidden="true" />
              <span className="hidden text-xs font-bold sm:inline">Search</span>
            </button>

            <button
              type="button"
              onClick={() => setTheme(isDark ? 'light' : 'dark')}
              aria-label={
                isDark
                  ? 'Switch to light theme'
                  : 'Switch to dark theme'
              }
              className="atlas-btn-ghost atlas-touch inline-flex h-11 w-11 items-center justify-center"
            >
              {isDark ? (
                <Sun className="h-4 w-4 text-[var(--accent-gold-strong)]" aria-hidden="true" />
              ) : (
                <Moon className="h-4 w-4 text-[var(--accent-emerald-strong)]" aria-hidden="true" />
              )}
            </button>

            <button
              ref={drawerTriggerRef}
              type="button"
              onClick={() => openOverlay('drawer')}
              aria-expanded={effectiveOverlay === 'drawer'}
              aria-controls={
                effectiveOverlay === 'drawer' ? 'atlas-expedition-drawer' : undefined
              }
              aria-haspopup="dialog"
              className="atlas-btn-primary atlas-touch inline-flex items-center gap-1.5 px-2.5 py-2 text-xs sm:px-3"
            >
              <Menu className="h-4 w-4" aria-hidden="true" />
              <span>Menu</span>
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-1.5 border-t border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1.5 sm:px-5">
          <div className="flex flex-wrap items-center gap-1.5">
            <a
              href="https://appl3tree.github.io/FF-Guides/"
              className="atlas-hub-link inline-flex min-h-11 px-2.5 font-mono text-xs font-bold"
            >
              ← All Guides
            </a>
            <button
              type="button"
              aria-label="Spoiler-Safe mode"
              aria-pressed={spoilerSafe}
              onClick={() => setSpoilerSafe(!spoilerSafe)}
              className={`atlas-touch inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-bold ${
                spoilerSafe ? 'atlas-btn-active' : 'atlas-btn-ghost'
              }`}
            >
              {spoilerSafe ? (
                <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Eye className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span aria-hidden="true">
                <span className="sm:hidden">Safe {spoilerSafe ? 'ON' : 'OFF'}</span>
                <span className="hidden sm:inline">Spoiler-Safe {spoilerSafe ? 'ON' : 'OFF'}</span>
              </span>
            </button>
            <button
              type="button"
              onClick={() => openOverlay('auth')}
              aria-label={getSyncAriaLabel(syncStatus, Boolean(user))}
              className="atlas-btn-ghost atlas-touch inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 text-xs font-bold"
            >
              <Cloud
                className={`h-3.5 w-3.5 ${getSyncIconClass(syncStatus, Boolean(user))}`}
                aria-hidden="true"
              />
              <span className="hidden sm:inline">
                {getSyncShortLabel(syncStatus, Boolean(user))}
              </span>
            </button>
            <button
              type="button"
              onClick={() => openOverlay('backup')}
              aria-label="Backup & Restore Progress"
              className="atlas-btn-ghost atlas-touch inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 text-xs font-bold"
            >
              <Archive className="h-3.5 w-3.5 text-[var(--accent-gold-strong)]" aria-hidden="true" />
              <span className="hidden sm:inline">Backup</span>
            </button>
          </div>
          <span className="font-mono text-[11px] font-medium text-[var(--text-secondary)] sm:text-xs">
            {playstyle !== '100%' && `${playstyle === 'story' ? 'Story' : 'Plat'} · `}
            {summary.troveDone}/{summary.troveTotal} Trove · {playstyleSummary.percent}%
          </span>
        </div>
      </header>

      {/* Desktop lg+ Persistent Left PS5 Rebirth Command Blade Wing + Main Expedition Canvas */}
      <div inert={effectiveOverlay !== 'none'} className="mx-auto flex max-w-[1440px] items-start">
        <aside
          aria-label="Gaia Expedition Atlas Sidebar"
          className="atlas-spine sticky top-0 hidden h-screen w-[288px] shrink-0 flex-col overflow-hidden lg:flex"
        >
          {/* Persistent Hub Back-Link + Rebirth Main Menu Crest */}
          <div className="rebirth-wing-head shrink-0 border-b border-[var(--border-subtle)] px-3.5 py-2.5">
            <a
              href="https://appl3tree.github.io/FF-Guides/"
              className="atlas-hub-link mb-2 flex min-h-11 w-full px-3 font-mono text-xs font-bold tracking-wide"
            >
              ← All Guides
            </a>

            <p className="rebirth-menu-eyebrow mb-1.5">Main Menu</p>

            <button
              type="button"
              onClick={() => navigateTo('hub')}
              className="atlas-touch flex w-full items-center gap-3 text-left"
            >
              <GameEmblemMark size={40} className="shrink-0" />
              <div className="min-w-0">
                <p className="font-atlas text-base font-extrabold leading-tight tracking-tight text-[var(--text-primary)]">
                  FFVII Rebirth
                </p>
                <p className="font-mono text-[11px] font-medium text-[var(--accent-ocean-strong)]">
                  Gaia Expedition Atlas
                </p>
              </div>
            </button>

            {/* Live Guide Checklist & Trove Survey Scale */}
            <div className="mt-2 space-y-1 border-t border-[var(--border-subtle)] pt-2">
              <div className="flex items-center justify-between font-mono text-[11px] font-medium">
                <span className="text-[var(--text-secondary)]">
                  {playstyle === 'story'
                    ? 'Story Survey'
                    : playstyle === 'platinum'
                      ? 'Platinum Survey'
                      : 'Play Log Survey'}
                </span>
                <span className="text-[var(--accent-ocean-strong)]">
                  {playstyleSummary.percent}% ({playstyleSummary.done}/{playstyleSummary.total})
                </span>
              </div>
              <SurveyMeterSvg
                value={playstyleSummary.done}
                max={playstyleSummary.total}
                tone="ocean"
                ariaLabel={`${playstyleSummary.label} progress`}
              />
              <div className="flex items-center justify-between font-mono text-[11px] text-[var(--text-muted)]">
                <span>Trove {summary.troveDone}/88</span>
                <span>Intel {summary.bestiaryDone}/230</span>
                <span>VR {summary.vrDone}/56</span>
              </div>
            </div>
          </div>

          {/* Scrollable Skewed Command Blade Stack + Quick Chapter Index */}
          <div className="min-h-0 flex-1 space-y-3 overflow-y-auto px-2.5 py-2">
            <nav aria-label="Gaia Expedition Atlas sections" className="space-y-1">
              {ATLAS_TABS.map((tab) => {
                const Icon = tab.icon;
                const current = activeView === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    aria-current={current ? 'page' : undefined}
                    onClick={() => navigateTo(tab.id)}
                    className="atlas-index-tab atlas-touch flex w-full items-center gap-2 py-1.5 pl-2.5 pr-4 text-left text-xs font-bold"
                  >
                    <span className="flex w-3.5 shrink-0 items-center justify-center" aria-hidden="true">
                      {current ? (
                        <RebirthCursorChevron className="h-4 w-3.5" />
                      ) : (
                        <RebirthMenuDiamondPip className="h-2.5 w-2.5 opacity-75" />
                      )}
                    </span>
                    <span className="rebirth-blade-icon" aria-hidden="true">
                      <Icon className="h-4 w-4" />
                    </span>
                    <span className="min-w-0 flex-1 truncate tracking-[0.02em]">{tab.label}</span>
                    <span className="rebirth-blade-code shrink-0 font-mono text-[11px] font-medium">
                      {tab.code}
                    </span>
                  </button>
                );
              })}
            </nav>

            <details className="atlas-chapter-details border-t border-[var(--border-subtle)] px-1 pt-2.5">
              <summary className="atlas-chapter-summary atlas-touch flex w-full cursor-pointer items-center justify-between gap-2 rounded-[3px] px-2 py-2">
                <span className="rebirth-menu-eyebrow min-w-0 flex-1">Chapters 1–14</span>
                <span className="inline-flex shrink-0 items-center gap-1 font-mono text-[11px] font-medium text-[var(--text-muted)]">
                  <span>Ch. {state.preferences.activeChapter}</span>
                  <ChevronDown
                    className="atlas-chapter-chevron h-3.5 w-3.5 text-[var(--menu-blade-cyan)]"
                    aria-hidden="true"
                  />
                </span>
              </summary>
              <div className="mt-2 grid grid-cols-2 gap-1.5 pb-1">
                {CHAPTER_META.map((ch) => {
                  const isCurrent =
                    activeView === 'walkthrough' && state.preferences.activeChapter === ch.chapter;
                  return (
                    <button
                      key={ch.chapter}
                      type="button"
                      data-region={ch.region}
                      aria-current={isCurrent ? 'true' : undefined}
                      onClick={() => navigateTo('walkthrough', ch.chapter)}
                      className={`atlas-touch flex flex-col items-start justify-center px-2.5 py-1.5 text-left text-xs ${
                        isCurrent ? 'atlas-btn-active' : 'atlas-btn-ghost'
                      } atlas-ribbon-btn`}
                    >
                      <span className="font-mono font-medium text-[var(--text-primary)]">
                        {ch.displayNumber}
                      </span>
                      <span className="w-full truncate font-mono text-[11px] text-[var(--text-muted)]">
                        {ch.region}
                      </span>
                    </button>
                  );
                })}
              </div>
            </details>
          </div>

          {/* Rail Utility Dock */}
          <div className="shrink-0 space-y-1.5 border-t border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-2.5">
            <button
              type="button"
              aria-label="Spoiler-Safe mode"
              aria-pressed={spoilerSafe}
              onClick={() => setSpoilerSafe(!spoilerSafe)}
              className={`atlas-touch flex w-full items-center justify-between px-3 py-2 text-xs font-bold ${
                spoilerSafe ? 'atlas-btn-active' : 'atlas-btn-ghost'
              }`}
            >
              <span className="inline-flex items-center gap-2">
                {spoilerSafe ? (
                  <EyeOff className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Eye className="h-4 w-4" aria-hidden="true" />
                )}
                <span aria-hidden="true">Spoiler-Safe {spoilerSafe ? 'ON' : 'OFF'}</span>
              </span>
            </button>

            <div className="grid grid-cols-3 gap-1.5">
              <button
                type="button"
                onClick={() => openOverlay('auth')}
                aria-label={getSyncAriaLabel(syncStatus, Boolean(user))}
                title={getSyncAriaLabel(syncStatus, Boolean(user))}
                className="atlas-btn-ghost atlas-touch inline-flex flex-col items-center justify-center gap-0.5 px-1.5 py-1.5 text-[11px] font-bold"
              >
                <Cloud
                  className={`h-4 w-4 ${getSyncIconClass(syncStatus, Boolean(user))}`}
                  aria-hidden="true"
                />
                <span className="max-w-full truncate">
                  {getSyncShortLabel(syncStatus, Boolean(user))}
                </span>
              </button>

              <button
                type="button"
                onClick={() => openOverlay('backup')}
                aria-label="Backup & Restore Progress"
                title="Backup & Restore Progress"
                className="atlas-btn-ghost atlas-touch inline-flex flex-col items-center justify-center gap-0.5 px-1.5 py-1.5 text-[11px] font-bold"
              >
                <Archive className="h-4 w-4 text-[var(--accent-gold-strong)]" aria-hidden="true" />
                <span>Backup</span>
              </button>

              <button
                type="button"
                onClick={() => setTheme(isDark ? 'light' : 'dark')}
                aria-label={
                  isDark
                    ? 'Switch to light theme'
                    : 'Switch to dark theme'
                }
                title={
                  isDark
                    ? 'Light theme'
                    : 'Dark theme'
                }
                className="atlas-btn-ghost atlas-touch inline-flex flex-col items-center justify-center gap-0.5 px-1.5 py-1.5 text-[11px] font-bold"
              >
                {isDark ? (
                  <Sun className="h-4 w-4 text-[var(--accent-gold-strong)]" aria-hidden="true" />
                ) : (
                  <Moon className="h-4 w-4 text-[var(--accent-emerald-strong)]" aria-hidden="true" />
                )}
                <span>{isDark ? 'Light' : 'Dark'}</span>
              </button>
            </div>
          </div>
        </aside>

        {/* Right Expedition Canvas */}
        <div className="min-w-0 flex-1">
          {/* Desktop lg+ Slim Floating Search & Summary Masthead */}
          <div className="atlas-masthead sticky top-0 z-30 hidden h-[58px] items-center justify-between gap-3 px-6 lg:flex">
            <button
              type="button"
              onClick={() => openOverlay('search')}
              aria-label="Search Gaia Expedition Atlas…"
              aria-keyshortcuts="Control+K Meta+K"
              className="atlas-control atlas-touch flex w-full max-w-md items-center justify-between gap-3 px-3.5 text-left text-xs text-[var(--text-muted)] hover:border-[var(--border-emerald)]"
            >
              <span className="inline-flex items-center gap-2 truncate">
                <Search
                  className="h-4 w-4 shrink-0 text-[var(--accent-emerald-strong)]"
                  aria-hidden="true"
                />
                <span className="truncate">Search Gaia Expedition Atlas…</span>
              </span>
              <kbd
                aria-hidden="true"
                className="shrink-0 rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-1.5 py-0.5 font-mono text-[11px] text-[var(--text-secondary)]"
              >
                Ctrl+K
              </kbd>
            </button>

            <p className="flex shrink-0 items-center gap-2.5 font-mono text-xs tabular-nums text-[var(--text-secondary)]">
              <span>Trove {summary.troveDone}/{summary.troveTotal}</span>
              <span aria-hidden="true" className="text-[var(--border-subtle)]">·</span>
              <span>Jobs {summary.jobsDone}/{summary.jobsTotal}</span>
              {(activeView !== 'walkthrough' || state.preferences.activeChapter >= 2) && (
                <>
                  <span aria-hidden="true" className="text-[var(--border-subtle)]">·</span>
                  <span>Manuscripts {summary.manuscriptsDone}/{summary.manuscriptsTotal}</span>
                </>
              )}
            </p>
          </div>

          <main
            ref={mainRef}
            id="atlas-main-content"
            tabIndex={-1}
            className="mx-auto max-w-6xl px-3 py-5 focus:outline-none sm:px-5 lg:px-6 lg:py-6"
          >
            {activeView === 'hub' && (
              <ViewBoundary sectionName="Expedition Hub">
                <ExpeditionHubView onNavigateView={navigateTo} />
              </ViewBoundary>
            )}

            {activeView === 'walkthrough' && (
              <ViewBoundary sectionName="Story Walkthrough" onRetry={() => retryView('walkthrough')}>
                <Suspense fallback={<ViewLoadingFallback label="Story Walkthrough" />}>
                  <StoryWalkthroughView pendingNav={pendingNav} onConsumeNav={consumeNav} />
                </Suspense>
              </ViewBoundary>
            )}

            {activeView === 'world' && (
              <ViewBoundary
                sectionName="World Intel, Jobs & Dates"
                onRetry={() => retryView('world')}
              >
                <Suspense fallback={<ViewLoadingFallback label="World Intel & Odd Jobs" />}>
                  <WorldIntelAndJobsView pendingNav={pendingNav} onConsumeNav={consumeNav} />
                </Suspense>
              </ViewBoundary>
            )}

            {activeView === 'trove' && (
              <ViewBoundary sectionName="Trove, Minigames & VR" onRetry={() => retryView('trove')}>
                <Suspense fallback={<ViewLoadingFallback label="Treasure Trove & Combat Sim" />}>
                  <TroveAndSimView pendingNav={pendingNav} onConsumeNav={consumeNav} />
                </Suspense>
              </ViewBoundary>
            )}

            {activeView === 'bestiary' && (
              <ViewBoundary
                sectionName="Enemy Intel Bestiary"
                onRetry={() => retryView('bestiary')}
              >
                <Suspense fallback={<ViewLoadingFallback label="Enemy Intel Bestiary" />}>
                  <EnemyIntelBestiaryView pendingNav={pendingNav} onConsumeNav={consumeNav} />
                </Suspense>
              </ViewBoundary>
            )}

            {activeView === 'arsenal' && (
              <ViewBoundary
                sectionName="Arsenal, Transmuter & Shops"
                onRetry={() => retryView('arsenal')}
              >
                <Suspense fallback={<ViewLoadingFallback label="Arsenal, Transmuter & Shops" />}>
                  <ArsenalTransmuterView
                    pendingNav={pendingNav}
                    onConsumeNav={consumeNav}
                    onNavigateToTarget={handleNavigateTarget}
                  />
                </Suspense>
              </ViewBoundary>
            )}

            {activeView === 'trophies' && (
              <ViewBoundary
                sectionName="Trophies & Editions"
                onRetry={() => retryView('trophies')}
              >
                <Suspense fallback={<ViewLoadingFallback label="Trophies & Editions" />}>
                  <TrophiesView
                    pendingNav={pendingNav}
                    onConsumeNav={consumeNav}
                    onNavigateView={navigateTo}
                  />
                </Suspense>
              </ViewBoundary>
            )}
          </main>

          <footer className="mt-8 border-t border-[var(--border-subtle)] bg-[var(--bg-atlas)] py-4 text-xs text-[var(--text-muted)]">
            <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 sm:flex-row lg:px-6">
              <p>
                Final Fantasy VII Rebirth · Gaia Expedition 100% Atlas (PS5 / PS5 Pro / PC / Xbox /
                Switch 2)
              </p>
              <p className="inline-flex items-center gap-1.5 font-mono font-semibold text-[var(--text-secondary)]">
                <GaiaHorizonCompassIcon className="h-4 w-4 text-[var(--accent-ocean-strong)]" />
                <span>
                  {playstyleSummary.label}: {playstyleSummary.done}/{playstyleSummary.total} ({playstyleSummary.percent}%)
                </span>
              </p>
            </div>
          </footer>
        </div>
      </div>

      {/* <lg Focus-Trapped Expedition Drawer */}
      {effectiveOverlay === 'drawer' && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-[var(--scrim)] lg:hidden"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) closeOverlay();
          }}
        >
          <div
            ref={drawerRef}
            id="atlas-expedition-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Gaia Expedition Atlas Navigation"
            tabIndex={-1}
            className="atlas-spine flex h-full w-full max-w-xs flex-col border-l border-[var(--accent-gold)] shadow-2xl"
          >
            <div className="rebirth-wing-head flex shrink-0 items-center justify-between border-b border-[var(--border-subtle)] px-4 py-3">
              <div className="flex items-center gap-2.5">
                <GameEmblemMark size={30} />
                <div>
                  <span className="block font-atlas text-sm font-extrabold tracking-tight text-[var(--text-primary)]">
                    FFVII Rebirth
                  </span>
                  <span className="block font-mono text-[11px] uppercase tracking-widest text-[var(--accent-ocean-strong)]">
                    Main Menu
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => closeOverlay()}
                aria-label="Close expedition drawer"
                className="atlas-btn-ghost atlas-touch inline-flex h-11 w-11 items-center justify-center"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="min-h-0 flex-1 space-y-5 overflow-y-auto p-3.5">
              <a
                href="https://appl3tree.github.io/FF-Guides/"
                className="atlas-hub-link flex min-h-11 w-full px-3 font-mono text-xs font-bold tracking-wide"
              >
                ← All Guides
              </a>

              <nav aria-label="Primary Atlas sections" className="space-y-1.5">
                {ATLAS_TABS.map((tab) => {
                  const Icon = tab.icon;
                  const current = activeView === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      aria-current={current ? 'page' : undefined}
                      onClick={() => {
                        closeOverlay({ skipFocusRestore: true });
                        navigateTo(tab.id);
                        focusMainContent();
                      }}
                      className="atlas-index-tab atlas-touch flex w-full items-center gap-2 py-2 pl-2.5 pr-4 text-left text-xs font-bold"
                    >
                      <span className="flex w-3.5 shrink-0 items-center justify-center" aria-hidden="true">
                        {current ? (
                          <RebirthCursorChevron className="h-4 w-3.5" />
                        ) : (
                          <RebirthMenuDiamondPip className="h-2.5 w-2.5 opacity-75" />
                        )}
                      </span>
                      <span className="rebirth-blade-icon" aria-hidden="true">
                        <Icon className="h-4 w-4" />
                      </span>
                      <span className="min-w-0 flex-1 truncate">{tab.label}</span>
                      <span className="rebirth-blade-code shrink-0 font-mono text-[11px]">
                        {tab.code}
                      </span>
                    </button>
                  );
                })}
              </nav>

              <div className="border-t border-[var(--border-subtle)] pt-4">
                <p className="rebirth-menu-eyebrow mb-2.5">Chapters 1–14</p>
                <div className="grid grid-cols-2 gap-1.5">
                  {CHAPTER_META.map((ch) => {
                    const isCurrent =
                      activeView === 'walkthrough' && state.preferences.activeChapter === ch.chapter;
                    return (
                      <button
                        key={ch.chapter}
                        type="button"
                        data-region={ch.region}
                        aria-current={isCurrent ? 'true' : undefined}
                        onClick={() => {
                          closeOverlay({ skipFocusRestore: true });
                          navigateTo('walkthrough', ch.chapter);
                          focusMainContent();
                        }}
                        className={`atlas-touch flex flex-col items-start justify-center px-2.5 py-2 text-left text-xs ${
                          isCurrent ? 'atlas-btn-active' : 'atlas-btn-ghost'
                        } atlas-ribbon-btn`}
                      >
                        <span className="font-mono font-bold text-[var(--text-primary)]">
                          {ch.displayNumber}
                        </span>
                        <span className="w-full truncate font-mono text-[11px] text-[var(--text-muted)]">
                          {ch.region}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Lazy Modals */}
      {effectiveOverlay === 'search' && (
        <ModalErrorBoundary
          title="Search Gaia Expedition Atlas"
          onClose={() => closeOverlay()}
          onRetry={() => retryModal('search')}
        >
          <Suspense
            fallback={
              <ModalLoadingFallback
                title="Search Gaia Expedition Atlas"
                onClose={() => closeOverlay()}
              />
            }
          >
            <CommandPalette
              open={true}
              onClose={closeOverlay}
              onSelect={handleSearchSelect}
              shouldRestoreFocus={() => false}
            />
          </Suspense>
        </ModalErrorBoundary>
      )}

      {effectiveOverlay === 'auth' && (
        <ModalErrorBoundary
          title="Save & Cloud Sync"
          onClose={() => closeOverlay()}
          onRetry={() => retryModal('auth')}
        >
          <Suspense
            fallback={
              <ModalLoadingFallback title="Save & Cloud Sync" onClose={() => closeOverlay()} />
            }
          >
            <AuthSyncModal
              open={true}
              onClose={closeOverlay}
              shouldRestoreFocus={() => false}
            />
          </Suspense>
        </ModalErrorBoundary>
      )}

      {effectiveOverlay === 'backup' && (
        <ModalErrorBoundary
          title="Backup & Restore Progress"
          onClose={() => closeOverlay()}
          onRetry={() => retryModal('backup')}
        >
          <Suspense
            fallback={
              <ModalLoadingFallback
                title="Backup & Restore Progress"
                onClose={() => closeOverlay()}
              />
            }
          >
            <BackupModal
              open={true}
              onClose={closeOverlay}
              shouldRestoreFocus={() => false}
            />
          </Suspense>
        </ModalErrorBoundary>
      )}

      {effectiveOverlay === 'conflict' && (
        <ModalErrorBoundary
          title="Choose How to Combine Your Progress"
          onClose={() => {}}
          closeDisabled={true}
          onRetry={() => retryModal('conflict')}
          onEmergencySignOut={() => void signOut()}
        >
          <Suspense
            fallback={
              <ModalLoadingFallback
                title="Choose How to Combine Your Progress"
                onClose={() => {}}
                closeDisabled={true}
              />
            }
          >
            <SyncConflictModal shouldRestoreFocus={() => false} />
          </Suspense>
        </ModalErrorBoundary>
      )}
    </div>
  );
}

export default App;
