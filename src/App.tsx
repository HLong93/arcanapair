import { createElement, lazy, type ComponentProps, type ComponentType, type ReactNode, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type {
  ArcanaNumber,
  BirthDateInput,
  CheckoutSku,
  MatrixChart,
  NodeId,
  SavedChartRecord,
} from './types/matrix';
import { computeSoloMatrix, parseBirthDateIso } from './lib/matrix';
import { parseInviteHash, type ParseInviteResult } from './lib/invite';
import { reportPageView, trackEvent } from './lib/analytics';
import { homeLanguage, resolveRoute } from './lib/routes';
import { LocaleHint } from './components/LanguageLinks';
import { listSavedCharts } from './lib/vault';
import { Header, type AppRoute } from './components/Header';
import { Footer } from './components/Footer';
import { CheckoutDialog } from './components/CheckoutDialog';
import { PrintButton, PrintFooter } from './components/Print';
import type {FolioDraft, OpenEdition} from './lib/folio';
import {useBilling} from './billing';
import type { ExternalVaultLoad } from './pages/HomePage';
import { localizedLanguage } from './i18n/landings';
import type { PartnerCorePair, PosterEdition } from './lib/posterCanvas';
import type { Forecast } from './lib/forecast';
import type { DateFields } from './components/DateInstrument';

const FORECAST_PATH = '/2027-forecast/' as const;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function lazyPreloadable<T extends ComponentType<any>>(loader: () => Promise<{ default: T }>) {
  let Resolved: T | null = null;
  const Lazy = lazy(async () => {
    const mod = await loader();
    Resolved = mod.default;
    return mod;
  });
  function Component(props: ComponentProps<T>) {
    return Resolved ? createElement(Resolved, props) : createElement(Lazy, props);
  }
  return {
    Component,
    async preload() {
      if (!Resolved) {
        const mod = await loader();
        Resolved = mod.default;
      }
    },
  };
}

// Lazy-loaded routes keep entry CSS/JS lean; preloadRoute resolves the active prerendered
// route before mounting so cold loads never flash RouteFallback or shift the footer.
const HomePageEntry = lazyPreloadable(() =>
  import('./pages/HomePage').then((m) => ({ default: m.HomePage }))
);
const LocalizedHomeEntry = lazyPreloadable(() =>
  import('./pages/LocalizedHome').then((m) => ({ default: m.LocalizedHome }))
);
const LocalizedLandingEntry = lazyPreloadable(() =>
  import('./pages/LocalizedLanding').then((m) => ({ default: m.LocalizedLanding }))
);
const ForecastPageEntry = lazyPreloadable(() => import('./pages/ForecastPage'));
const HelpPageEntry = lazyPreloadable(() =>
  import('./pages/HelpPage').then((m) => ({ default: m.HelpPage }))
);
const ForCouplesPageEntry = lazyPreloadable(() =>
  import('./pages/ForCouplesPage').then((m) => ({ default: m.ForCouplesPage }))
);
const CompatibilityPageEntry = lazyPreloadable(() =>
  import('./pages/CompatibilityPage').then((m) => ({ default: m.CompatibilityPage }))
);
const CostarComparisonPageEntry = lazyPreloadable(() =>
  import('./pages/CostarComparisonPage').then((m) => ({ default: m.CostarComparisonPage }))
);
const KarmicTailPageEntry = lazyPreloadable(() =>
  import('./pages/KarmicTailPage').then((m) => ({ default: m.KarmicTailPage }))
);
const ChildMatrixPageEntry = lazyPreloadable(() =>
  import('./pages/ChildMatrixPage').then((m) => ({ default: m.ChildMatrixPage }))
);
const ArcanaLibraryPageEntry = lazyPreloadable(() =>
  import('./pages/ArcanaLibraryPage').then((m) => ({ default: m.ArcanaLibraryPage }))
);
const ArcanaDetailPageEntry = lazyPreloadable(() =>
  import('./pages/ArcanaDetailPage').then((m) => ({ default: m.ArcanaDetailPage }))
);
const SampleReportPageEntry = lazyPreloadable(() =>
  import('./pages/SampleReportPage').then((m) => ({ default: m.SampleReportPage }))
);
const MethodologyPageEntry = lazyPreloadable(() =>
  import('./pages/MethodologyPage').then((m) => ({ default: m.MethodologyPage }))
);
const LegalPageEntry = lazyPreloadable(() =>
  import('./pages/LegalPage').then((m) => ({ default: m.LegalPage }))
);

const HomePage = HomePageEntry.Component;
const LocalizedHome = LocalizedHomeEntry.Component;
const LocalizedLanding = LocalizedLandingEntry.Component;
const ForecastPage = ForecastPageEntry.Component;
const HelpPage = HelpPageEntry.Component;
const ForCouplesPage = ForCouplesPageEntry.Component;
const CompatibilityPage = CompatibilityPageEntry.Component;
const CostarComparisonPage = CostarComparisonPageEntry.Component;
const KarmicTailPage = KarmicTailPageEntry.Component;
const ChildMatrixPage = ChildMatrixPageEntry.Component;
const ArcanaLibraryPage = ArcanaLibraryPageEntry.Component;
const ArcanaDetailPage = ArcanaDetailPageEntry.Component;
const SampleReportPage = SampleReportPageEntry.Component;
const MethodologyPage = MethodologyPageEntry.Component;
const LegalPage = LegalPageEntry.Component;

export async function preloadRoute(pathname: string): Promise<void> {
  const route = resolveRoute(pathname);
  if (!route) return;
  const lang = homeLanguage(route);
  if (lang === 'es' || lang === 'de') return LocalizedHomeEntry.preload();
  if (localizedLanguage(route)) return LocalizedLandingEntry.preload();
  if (route === '/') return HomePageEntry.preload();
  if (route === '/compatibility') return CompatibilityPageEntry.preload();
  if (route === FORECAST_PATH) return ForecastPageEntry.preload();
  if (route === '/help/') return HelpPageEntry.preload();
  if (route === '/for-couples/') return ForCouplesPageEntry.preload();
  if (route === '/vs-costar/') return CostarComparisonPageEntry.preload();
  if (route === '/karmic-tail') return KarmicTailPageEntry.preload();
  if (route === '/child-matrix') return ChildMatrixPageEntry.preload();
  if (route === '/arcana') return ArcanaLibraryPageEntry.preload();
  if (parseArcanaRouteNumber(route) !== null) return ArcanaDetailPageEntry.preload();
  if (route === '/sample-report') return SampleReportPageEntry.preload();
  if (route === '/methodology') return MethodologyPageEntry.preload();
  if (route === '/legal') return LegalPageEntry.preload();
}

// Lazy-loaded modals & drawers
const FormulaDrawer = lazy(() =>
  import('./components/FormulaDrawer').then((m) => ({ default: m.FormulaDrawer }))
);
const InvitePanel = lazy(() =>
  import('./components/InvitePanel').then((m) => ({ default: m.InvitePanel }))
);
const PosterExport = lazy(() =>
  import('./components/PosterExport').then((m) => ({ default: m.PosterExport }))
);
const SavedChartsDrawer = lazy(() =>
  import('./components/SavedChartsDrawer').then((m) => ({ default: m.SavedChartsDrawer }))
);

export type ExportInitialFormat = 'poster' | 'foil-card' | 'karmic-card' | 'vector-svg';

function parseArcanaRouteNumber(route: AppRoute): ArcanaNumber | null {
  const match = /^\/arcana\/(\d+)$/.exec(route);
  if (!match) return null;
  const n = Number(match[1]);
  return Number.isInteger(n) && n >= 1 && n <= 22 ? (n as ArcanaNumber) : null;
}

function recordToDateFields(rec: SavedChartRecord): DateFields {
  return {
    name: rec.name,
    day: String(rec.birthDate.day),
    month: String(rec.birthDate.month),
    year: String(rec.birthDate.year),
  };
}

function RouteContent({ useSuspense, children }: { useSuspense: boolean; children: ReactNode }) {
  // Initial prerendered route is preloaded before hydrateRoot so SSR (onAllReady) and
  // initial hydration render the exact same tree without unmounting or resetting LCP.
  // Subsequent client navigations enable Suspense fallback for lazy route chunks.
  if (import.meta.env.SSR || !useSuspense) return children;
  return <Suspense fallback={<RouteFallback />}>{children}</Suspense>;
}

function RouteFallback() {
  return (
    <div className="ap-page-stage">
      <div className="ap-editorial-shell">
        <div className="ap-lazy-skeleton" style={{ minHeight: '460px' }} aria-busy="true">
          <span>Preparing atelier plate...</span>
        </div>
      </div>
    </div>
  );
}

export default function App({ initialPath = '/' }: { initialPath?: string }) {
  const [route, setRouteState] = useState(() =>
    resolveRoute(typeof window !== 'undefined' ? window.location.pathname : initialPath)
  );
  const [hasNavigated, setHasNavigated] = useState(false);
  const setRoute = useCallback((next: AppRoute) => {
    setHasNavigated(true);
    setRouteState(next);
  }, []);
  useEffect(() => {
    const sync = () => {
      setHasNavigated(true);
      setRouteState(resolveRoute(window.location.pathname));
    };
    window.addEventListener('popstate', sync);
    return () => window.removeEventListener('popstate', sync);
  }, []);
  const initialRouteRef = useRef<AppRoute | null | undefined>(undefined);
  useEffect(() => {
    if (!route) return;
    const isInitialPrerendered =
      initialRouteRef.current === undefined &&
      Boolean(document.getElementById('ap-route-jsonld'));
    initialRouteRef.current = route;
    if (!isInitialPrerendered) {
      void import('./lib/seo').then((m) => m.applyRouteSeo(route));
    }
    reportPageView(route);
  }, [route]);

  // Direct misses are served by Pages' 404.html, never by the calculator.
  if (!route) return <main><h1>Page not found</h1><a href="/">ArcanaPair</a></main>;
  const lang = homeLanguage(route);
  if (lang === 'es' || lang === 'de') return <RouteContent useSuspense={hasNavigated}><LocalizedHome lang={lang} /></RouteContent>;
  const entry = localizedLanguage(route);
  // Entry pages use ordinary links and never mount billing, vault or invite state.
  if (entry) return <RouteContent useSuspense={hasNavigated}><LocalizedLanding language={entry} /></RouteContent>;
  return <Atelier route={route} setRoute={setRoute} hasNavigated={hasNavigated} />;
}

function Atelier({
  route,
  setRoute,
  hasNavigated,
}: {
  route: AppRoute;
  setRoute: (path: AppRoute) => void;
  hasNavigated: boolean;
}) {
  const [inviteState, setInviteState] = useState<ParseInviteResult>({ status: 'none' });

  const defaultChart = useMemo(
    () => computeSoloMatrix({ year: 1988, month: 7, day: 14, label: 'Preview plate' }),
    []
  );

  const [activeChart, setActiveChart] = useState<MatrixChart>(defaultChart);
  const [activeSoloChart, setActiveSoloChart] = useState<MatrixChart>(defaultChart);
  const [activeEdition, setActiveEdition] = useState<PosterEdition>('midnight');
  const [drawerTarget, setDrawerTarget] = useState<{ chart: MatrixChart; nodeId: NodeId } | null>(null);
  const [inviteChart, setInviteChart] = useState<MatrixChart | null>(null);
  const [posterTarget, setPosterTarget] = useState<
    | {
        kind: 'matrix';
        chart: MatrixChart;
        edition: PosterEdition;
        initialFormat?: ExportInitialFormat;
        partnerCores?: PartnerCorePair;
        returnFocusTo?: HTMLElement | null;
      }
    | {
        kind: 'forecast';
        reading: Forecast;
        edition: PosterEdition;
        returnFocusTo?: HTMLElement | null;
      }
    | null
  >(null);
  const billing = useBilling();
  const [checkoutTarget, setCheckoutTarget] = useState<{ sku: CheckoutSku; label: string; draft: FolioDraft } | null>(null);
  const [vaultOpen, setVaultOpen] = useState(false);
  const [vaultCount, setVaultCount] = useState<number>(0);
  const [vaultVersion, setVaultVersion] = useState(0);
  const [externalVaultLoad, setExternalVaultLoad] = useState<ExternalVaultLoad | null>(null);
  const [unlockVersion, setUnlockVersion] = useState(0);
  const [pairModeNonce, setPairModeNonce] = useState(0);

  useEffect(() => {
    const syncInvite = () => setInviteState(parseInviteHash(window.location.hash));
    syncInvite();
    setVaultCount(listSavedCharts().length);
    window.addEventListener('popstate', syncInvite);
    window.addEventListener('hashchange', syncInvite);
    return () => {
      window.removeEventListener('popstate', syncInvite);
      window.removeEventListener('hashchange', syncInvite);
    };
  }, []);

  useEffect(() => {
    if (route !== '/karmic-tail') return;
    function clearReading() {
      setDrawerTarget(null);
      setPosterTarget(null);
    }
    window.addEventListener('pagehide', clearReading);
    return () => {
      window.removeEventListener('pagehide', clearReading);
      clearReading();
    };
  }, [route]);

  const navigate = useCallback((path: AppRoute | string) => {
    const resolved = resolveRoute(path);
    if (!resolved) return;
    const hashIdx = path.indexOf('#');
    const hash = hashIdx >= 0 ? path.slice(hashIdx) : '';
    const nextUrl = resolved + hash;
    if (window.location.pathname + window.location.hash !== nextUrl) {
      window.history.pushState({}, '', nextUrl);
    }
    setRoute(resolved);
    setDrawerTarget(null);
    const target = hash ? document.getElementById(hash.slice(1)) : null;
    if (target) {
      target.scrollIntoView({ behavior: 'instant', block: 'start' });
    } else {
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  }, [setRoute]);

  const handleDismissInvite = useCallback(() => {
    setInviteState({ status: 'none' });
    if (window.location.hash.includes('invite=')) {
      window.history.replaceState({}, '', window.location.pathname + window.location.search);
    }
  }, []);

  const handleInspectNode = useCallback((chart: MatrixChart, nodeId: NodeId) => {
    setDrawerTarget({ chart, nodeId });
    trackEvent('node_math_opened', { nodeId, chartKind: chart.kind });
  }, []);

  const handleActiveChartChange = useCallback(
    (displayed: MatrixChart, soloA: MatrixChart, edition: PosterEdition) => {
      setActiveChart(displayed);
      setActiveSoloChart(soloA);
      setActiveEdition(edition);
    },
    []
  );

  const handleOpenPoster = useCallback(
    (
      chart: MatrixChart,
      edition?: PosterEdition,
      initialFormat?: ExportInitialFormat,
      partnerCores?: PartnerCorePair,
      trigger?: HTMLElement | null
    ) => {
      const returnFocusTo =
        trigger ??
        (typeof document !== 'undefined' && document.activeElement instanceof HTMLElement
          ? document.activeElement
          : null);
      setPosterTarget({
        kind: 'matrix',
        chart,
        edition: edition ?? activeEdition,
        initialFormat,
        partnerCores,
        returnFocusTo,
      });
    },
    [activeEdition]
  );

  const handleOpenForecastPoster = useCallback(
    (reading: Forecast, edition?: PosterEdition, trigger?: HTMLElement | null) => {
      const returnFocusTo =
        trigger ??
        (typeof document !== 'undefined' && document.activeElement instanceof HTMLElement
          ? document.activeElement
          : null);
      setPosterTarget({
        kind: 'forecast',
        reading,
        edition: edition ?? activeEdition,
        returnFocusTo,
      });
    },
    [activeEdition]
  );

  const handleVaultCountSync = useCallback((count: number) => {
    setVaultCount(count);
    setVaultVersion((v) => v + 1);
  }, []);

  const handleOpenVault = useCallback(() => {
    setVaultOpen(true);
  }, []);

  const handleCloseVault = useCallback(() => {
    setVaultOpen(false);
  }, []);

  const handleLoadSoloFromVault = useCallback(
    (record: SavedChartRecord) => {
      setExternalVaultLoad({
        nonce: Date.now(),
        mode: 'solo',
        dateA: recordToDateFields(record),
      });
      if (route !== '/') {
        navigate('/');
      }
    },
    [route, navigate]
  );

  const handleComparePairFromVault = useCallback(
    (recordA: SavedChartRecord, recordB: SavedChartRecord) => {
      setExternalVaultLoad({
        nonce: Date.now(),
        mode: 'pair',
        dateA: recordToDateFields(recordA),
        dateB: recordToDateFields(recordB),
      });
      if (route !== '/') {
        navigate('/');
      }
    },
    [route, navigate]
  );

  const openEdition: OpenEdition = (sku, label, draft) => {
    if (billing.access.includes(sku)) {
      setExternalVaultLoad({nonce:Date.now(), dateA:draft.dateA, dateB:draft.dateB,
        mode:draft.dateB ? 'pair' : 'solo', folio:draft});
      if (route !== '/') navigate('/');
      return;
    }
    setCheckoutTarget({sku, label, draft});
  };

  const handleUnlocked = useCallback((sku: CheckoutSku) => {
    setCheckoutTarget(null);
    setUnlockVersion((v) => v + 1);
    if (sku === 'personal' || sku === 'couples' || sku === 'family') {
      window.setTimeout(() => {
        document.getElementById('unlocked-report')?.scrollIntoView({ behavior: 'smooth' });
      }, 90);
    }
  }, []);

  const activeSoloBirthDate: BirthDateInput | null = useMemo(
    () => parseBirthDateIso(activeSoloChart.birthDateSummary),
    [activeSoloChart.birthDateSummary]
  );

  const arcanaDetailNum = parseArcanaRouteNumber(route);

  return (
    <div data-clarity-mask={route === '/karmic-tail' ? 'true' : undefined}
      style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <Header
        currentPath={route}
        onNavigate={navigate}
        onQuickExport={() => handleOpenPoster(activeChart, activeEdition)}
        onQuickInvite={() => setInviteChart(activeSoloChart)}
        onOpenVault={handleOpenVault}
        vaultCount={vaultCount}
      />

      {route === '/' && <LocaleHint current="en" />}
      <main id="main-content" tabIndex={-1} style={{ flex: 1 }}>
        {route === '/' && (
          <RouteContent useSuspense={hasNavigated}>
            <HomePage
              inviteState={inviteState}
              onDismissInvite={handleDismissInvite}
              onNavigate={navigate}
              onInspectNode={handleInspectNode}
              selectedNodeId={drawerTarget?.nodeId ?? null}
              onOpenInvite={(chart) => setInviteChart(chart)}
              onOpenPoster={handleOpenPoster}
              onOpenCheckout={openEdition}
              onOpenVault={handleOpenVault}
              vaultCount={vaultCount}
              onVaultChange={handleVaultCountSync}
              externalVaultLoad={externalVaultLoad}
              onActiveChartChange={handleActiveChartChange}
              unlockVersion={unlockVersion}
              pairModeNonce={pairModeNonce}
            />
          </RouteContent>
        )}

        {route !== '/' && (
          <RouteContent useSuspense={hasNavigated}>
            {route === FORECAST_PATH && (
              <ForecastPage
                onNavigate={navigate}
                onOpenCheckout={openEdition}
                onOpenForecastPoster={handleOpenForecastPoster}
              />
            )}
            {route === '/help/' && <HelpPage />}
            {route === '/for-couples/' && <ForCouplesPage />}
            {route === '/compatibility' && (
              <CompatibilityPage
                initialDateA={externalVaultLoad?.dateA}
                initialDateB={externalVaultLoad?.dateB}
                onNavigate={navigate}
                onInspectNode={handleInspectNode}
                onOpenInvite={(chart) => setInviteChart(chart)}
                onOpenPoster={handleOpenPoster}
                onOpenCheckout={openEdition}
                onOpenVault={() => setVaultOpen(true)}
                vaultVersion={vaultVersion}
              />
            )}

            {route === '/vs-costar/' && <CostarComparisonPage />}

            {route === '/karmic-tail' && (
              <KarmicTailPage
                onInspectNode={handleInspectNode}
                onOpenPoster={handleOpenPoster}
              />
            )}

            {route === '/child-matrix' && (
              <ChildMatrixPage
                onNavigate={navigate}
                onInspectNode={handleInspectNode}
                onOpenCheckout={openEdition}
                vaultVersion={vaultVersion}
              />
            )}

            {route === '/arcana' && <ArcanaLibraryPage onNavigate={navigate} />}

            {arcanaDetailNum !== null && (
              <ArcanaDetailPage
                arcanaNumber={arcanaDetailNum}
                onNavigate={navigate}
                onInspectNode={handleInspectNode}
              />
            )}

            {route === '/sample-report' && (
              <SampleReportPage
                selectedNodeId={drawerTarget?.nodeId ?? null}
                onInspectNode={handleInspectNode}
                onOpenPoster={handleOpenPoster}
              />
            )}

            {route === '/methodology' && (
              <MethodologyPage onInspectNode={handleInspectNode} />
            )}

            {route === '/legal' && <LegalPage />}
          </RouteContent>
        )}
      </main>

      {route !== '/' && route !== '/compatibility' && route !== '/sample-report' && (
        <div className="ap-print-action no-print"><PrintButton /></div>
      )}
      <PrintFooter />
      <Footer onNavigate={navigate} isHome={route === '/'} />

      <Suspense fallback={null}>
        {drawerTarget && (
          <FormulaDrawer
            chart={drawerTarget.chart}
            nodeId={drawerTarget.nodeId}
            onClose={() => setDrawerTarget(null)}
            onSelectNode={(nextId) => handleInspectNode(drawerTarget.chart, nextId)}
          />
        )}

        {inviteChart && (
          <InvitePanel
            chart={inviteChart}
            open={Boolean(inviteChart)}
            onClose={() => setInviteChart(null)}
            onSwitchToBothDates={() => {
              setInviteChart(null);
              navigate('/');
              setPairModeNonce((n) => n + 1);
              window.setTimeout(() => {
                document.getElementById('calculator-top')?.scrollIntoView({ behavior: 'smooth' });
              }, 60);
            }}
          />
        )}

        {posterTarget && (
          <PosterExport
            chart={posterTarget.kind === 'matrix' ? posterTarget.chart : undefined}
            forecast={posterTarget.kind === 'forecast' ? posterTarget.reading : undefined}
            partnerCores={posterTarget.kind === 'matrix' ? posterTarget.partnerCores : undefined}
            open={Boolean(posterTarget)}
            initialEdition={posterTarget.edition}
            initialFormat={posterTarget.kind === 'matrix' ? posterTarget.initialFormat : 'poster'}
            returnFocusTo={posterTarget.returnFocusTo ?? null}
            onClose={() => setPosterTarget(null)}
          />
        )}

        {vaultOpen && (
          <SavedChartsDrawer
            open={vaultOpen}
            onClose={handleCloseVault}
            activeChart={activeSoloChart}
            activeBirthDate={activeSoloBirthDate}
            onLoadSolo={handleLoadSoloFromVault}
            onComparePair={handleComparePairFromVault}
            onVaultChange={handleVaultCountSync}
          />
        )}
      </Suspense>

      {checkoutTarget && (
        <CheckoutDialog
          sku={checkoutTarget.sku}
          contextLabel={checkoutTarget.label}
          draft={checkoutTarget.draft}
          onClose={() => setCheckoutTarget(null)}
          onUnlocked={handleUnlocked}
          onSelectSample={() => {
            setCheckoutTarget(null);
            navigate('/sample-report');
          }}
        />
      )}
    </div>
  );
}
