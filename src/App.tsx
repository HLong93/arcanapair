import { lazy, type MutableRefObject, type ReactNode, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import type {
  ArcanaNumber,
  BirthDateInput,
  CheckoutSku,
  MatrixChart,
  NodeId,
  SavedChartRecord,
} from './types/matrix';
import { parseBirthDateIso } from './lib/matrix';
import { getDefaultPreviewChart } from './lib/defaultChart';
import { parseInviteHash, type ParseInviteResult } from './lib/invite';
import { reportPageView, trackEvent } from './lib/analytics';
import {
  FORECAST_PATH,
  FOUR_PILLARS_PATH,
  PRICING_PATH,
  LOVE_LINE_PATH,
  VS_THEMATRIXOFDESTINY_PATH,
  homeLanguage,
  localizedLanguage,
  parseKarmicTailGuideCode,
  resolveRoute,
} from './lib/routes';
import { LocaleHint } from './components/LanguageLinks';
import { listSavedCharts } from './lib/vault';
import { Header, type AppRoute } from './components/Header';
import { Footer } from './components/Footer';
import { CheckoutDialog } from './components/CheckoutDialog';
import { PrintButton, PrintFooter } from './components/Print';
import type {FolioDraft, OpenEdition} from './lib/folio';
import {claimRecovery, useBilling} from './billing';
import { HomePage, type ExternalVaultLoad } from './pages/HomePage';
import type { PartnerCorePair, PosterEdition } from './lib/posterCanvas';
import type { Forecast } from './lib/forecast';
import type { DateFields } from './lib/dateFields';

// Lazy-loaded localized landing pages & non-home routes (keeps / entry free of i18n, seo, arcana-art & data chunks)
const LocalizedHome = lazy(() =>
  import('./pages/LocalizedHome').then((m) => ({ default: m.LocalizedHome }))
);
const LocalizedLanding = lazy(() =>
  import('./pages/LocalizedLanding').then((m) => ({ default: m.LocalizedLanding }))
);
const ForecastPage = lazy(() => import('./pages/ForecastPage'));
const HelpPage = lazy(() => import('./pages/HelpPage').then(m => ({ default: m.HelpPage })));
const ForCouplesPage = lazy(() => import('./pages/ForCouplesPage').then(m => ({ default: m.ForCouplesPage })));
const CompatibilityPage = lazy(() =>
  import('./pages/CompatibilityPage').then((m) => ({ default: m.CompatibilityPage }))
);
const CostarComparisonPage = lazy(() =>
  import('./pages/CostarComparisonPage').then((m) => ({ default: m.CostarComparisonPage }))
);
const FourPillarsComparisonPage = lazy(() =>
  import('./pages/FourPillarsComparisonPage').then((m) => ({ default: m.FourPillarsComparisonPage }))
);
const MatrixDestinyAlternativePage = lazy(() =>
  import('./pages/MatrixDestinyAlternativePage').then((m) => ({ default: m.MatrixDestinyAlternativePage }))
);
const VsTheMatrixOfDestinyPage = lazy(() =>
  import('./pages/VsTheMatrixOfDestinyPage').then((m) => ({ default: m.VsTheMatrixOfDestinyPage }))
);
const KarmicTailPage = lazy(() =>
  import('./pages/KarmicTailPage').then((m) => ({ default: m.KarmicTailPage }))
);
const KarmicTailGuidePage = lazy(() =>
  import('./pages/KarmicTailGuidePage').then((m) => ({ default: m.KarmicTailGuidePage }))
);
const MoneyLinePage = lazy(() =>
  import('./pages/MoneyLinePage').then((m) => ({ default: m.MoneyLinePage }))
);
const LoveLinePage = lazy(() =>
  import('./pages/LoveLinePage').then((m) => ({ default: m.LoveLinePage }))
);
const ChildMatrixPage = lazy(() =>
  import('./pages/ChildMatrixPage').then((m) => ({ default: m.ChildMatrixPage }))
);
const ArcanaLibraryPage = lazy(() =>
  import('./pages/ArcanaLibraryPage').then((m) => ({ default: m.ArcanaLibraryPage }))
);
const ArcanaDetailPage = lazy(() =>
  import('./pages/ArcanaDetailPage').then((m) => ({ default: m.ArcanaDetailPage }))
);
const SampleReportPage = lazy(() =>
  import('./pages/SampleReportPage').then((m) => ({ default: m.SampleReportPage }))
);
const PricingPage = lazy(() =>
  import('./pages/PricingPage').then((m) => ({ default: m.PricingPage }))
);
const MethodologyPage = lazy(() =>
  import('./pages/MethodologyPage').then((m) => ({ default: m.MethodologyPage }))
);
const LegalPage = lazy(() =>
  import('./pages/LegalPage').then((m) => ({ default: m.LegalPage }))
);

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

function RouteContent({ children }: { children: ReactNode }) {
  // Static pages must wait for the actual route without emitting a streaming shell.
  if (import.meta.env.SSR) return children;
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
  const [route, setRoute] = useState(() =>
    resolveRoute(typeof window !== 'undefined' ? window.location.pathname : initialPath)
  );
  const initialRouteRef = useRef(route);
  useEffect(() => {
    const sync = () => setRoute(resolveRoute(window.location.pathname));
    window.addEventListener('popstate', sync);
    return () => window.removeEventListener('popstate', sync);
  }, []);
  useEffect(() => {
    if (!route) return;
    reportPageView(route);
    // Prerendered static HTML already contains canonical, alternates, meta & JSON-LD
    // for the initial route. Skip redundant <head> mutations and avoid pulling seo.ts
    // (which imports arcana & i18n banks) during initial hydration.
    const alreadyPrerendered =
      route === initialRouteRef.current &&
      typeof document !== 'undefined' &&
      Boolean(document.getElementById('ap-route-jsonld'));
    if (!alreadyPrerendered) {
      let cancelled = false;
      void import('./lib/seo').then((m) => {
        if (!cancelled) m.applyRouteSeo(route);
      });
      return () => {
        cancelled = true;
      };
    }
  }, [route]);

  // Direct misses are served by Pages' 404.html, never by the calculator.
  if (!route) return <main><h1>Page not found</h1><a href="/">ArcanaPair</a></main>;
  const lang = homeLanguage(route);
  if (lang === 'es' || lang === 'de') {
    return (
      <RouteContent>
        <LocalizedHome lang={lang} />
      </RouteContent>
    );
  }
  const entry = localizedLanguage(route);
  // Entry pages use ordinary links and never mount billing, vault or invite state.
  if (entry) {
    return (
      <RouteContent>
        <LocalizedLanding language={entry} />
      </RouteContent>
    );
  }
  return <Atelier route={route} setRoute={setRoute} />;
}

// Isolates useBilling() subscription into a tiny leaf so hydration snapshot reconciliation
// and /api/pay/plan responses never synchronously re-render the full Atelier / HomePage tree.
function BillingAccessMirror({ accessRef }: { accessRef: MutableRefObject<readonly string[]> }) {
  const { access } = useBilling();
  accessRef.current = access;
  return null;
}

function Atelier({ route, setRoute }: { route: AppRoute; setRoute: (path: AppRoute) => void }) {
  const [inviteState, setInviteState] = useState<ParseInviteResult>({ status: 'none' });

  const defaultChart = getDefaultPreviewChart();

  const activeChartRef = useRef<MatrixChart>(defaultChart);
  const activeSoloChartRef = useRef<MatrixChart>(defaultChart);
  const activeEditionRef = useRef<PosterEdition>('midnight');
  const billingAccessRef = useRef<readonly string[]>([]);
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
  const [checkoutTarget, setCheckoutTarget] = useState<{ sku: CheckoutSku; label: string; draft: FolioDraft } | null>(null);
  const [vaultOpen, setVaultOpen] = useState(false);
  const [vaultCount, setVaultCount] = useState<number>(0);
  const [vaultVersion, setVaultVersion] = useState(0);
  const [externalVaultLoad, setExternalVaultLoad] = useState<ExternalVaultLoad | null>(null);
  const [unlockVersion, setUnlockVersion] = useState(0);
  const [pairModeNonce, setPairModeNonce] = useState(0);
  const [claimBanner, setClaimBanner] = useState<{ ok: boolean; message: string } | null>(null);

  useEffect(() => {
    const consumeClaimHash = () => {
      const match = window.location.hash.match(/^#claim=([a-f0-9]{64})$/i);
      if (!match) return;
      const token = match[1].toLowerCase();
      // Strip sensitive token immediately before any network call or telemetry reads location.hash.
      window.history.replaceState(window.history.state, '', window.location.pathname + window.location.search);
      setClaimBanner({ ok: true, message: 'Restoring your unlocked editions…' });
      void claimRecovery({ token }).then((res) => {
        if (res.ok) {
          setUnlockVersion((v) => v + 1);
          setClaimBanner({
            ok: true,
            message: 'Purchase restored in this browser. Your unlocked editions are ready.',
          });
        } else {
          setClaimBanner({
            ok: false,
            message: 'Recovery link is invalid, expired, or has been refunded.',
          });
        }
      });
    };
    consumeClaimHash();
    window.addEventListener('hashchange', consumeClaimHash);
    return () => window.removeEventListener('hashchange', consumeClaimHash);
  }, []);

  useEffect(() => {
    const saved = listSavedCharts().length;
    setVaultCount((prev) => (prev === saved ? prev : saved));
    const syncInvite = () => {
      const next = parseInviteHash(window.location.hash);
      setInviteState((prev) => {
        if (prev.status === next.status) {
          if (next.status !== 'valid') return prev;
          if (prev.status === 'valid' && prev.payload.token === next.payload.token) return prev;
        }
        return next;
      });
    };
    syncInvite();
    window.addEventListener('popstate', syncInvite);
    window.addEventListener('hashchange', syncInvite);
    return () => {
      window.removeEventListener('popstate', syncInvite);
      window.removeEventListener('hashchange', syncInvite);
    };
  }, []);

  const anyModalOpen = Boolean(drawerTarget || inviteChart || posterTarget || vaultOpen || checkoutTarget);
  useEffect(() => {
    document.body.classList.toggle('ap-modal-open', anyModalOpen);
    return () => {
      document.body.classList.remove('ap-modal-open');
    };
  }, [anyModalOpen]);

  useEffect(() => {
    if (route !== '/karmic-tail') return;
    function clearReading() {
      setDrawerTarget(null);
      setPosterTarget(null);
      setCheckoutTarget(null);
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
      activeChartRef.current = displayed;
      activeSoloChartRef.current = soloA;
      activeEditionRef.current = edition;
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
        edition: edition ?? activeEditionRef.current,
        initialFormat,
        partnerCores,
        returnFocusTo,
      });
    },
    []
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
        edition: edition ?? activeEditionRef.current,
        returnFocusTo,
      });
    },
    []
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

  const handleQuickExport = useCallback(() => {
    handleOpenPoster(activeChartRef.current, activeEditionRef.current);
  }, [handleOpenPoster]);

  const handleQuickInvite = useCallback(() => {
    setInviteChart(activeSoloChartRef.current);
  }, []);

  const openEdition: OpenEdition = useCallback((sku, label, draft) => {
    if (billingAccessRef.current.includes(sku)) {
      setExternalVaultLoad({nonce:Date.now(), dateA:draft.dateA, dateB:draft.dateB,
        mode:draft.dateB ? 'pair' : 'solo', folio:draft});
      if (route !== '/') navigate('/');
      return;
    }
    setCheckoutTarget({sku, label, draft});
  }, [route, navigate]);

  const handleUnlocked = useCallback((sku: CheckoutSku) => {
    setCheckoutTarget(null);
    setUnlockVersion((v) => v + 1);
    if (sku === 'personal' || sku === 'couples' || sku === 'family') {
      window.setTimeout(() => {
        document.getElementById('unlocked-report')?.scrollIntoView({ behavior: 'smooth' });
      }, 90);
    }
  }, []);

  const activeSoloBirthDate: BirthDateInput | null = vaultOpen
    ? parseBirthDateIso(activeSoloChartRef.current.birthDateSummary)
    : null;

  const arcanaDetailNum = parseArcanaRouteNumber(route);
  const karmicGuideCode = parseKarmicTailGuideCode(route);

  return (
    <div data-clarity-mask={route === '/karmic-tail' ? 'true' : undefined}
      style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <BillingAccessMirror accessRef={billingAccessRef} />
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <Header
        currentPath={route}
        onNavigate={navigate}
        onQuickExport={handleQuickExport}
        onQuickInvite={handleQuickInvite}
        onOpenVault={handleOpenVault}
        vaultCount={vaultCount}
      />

      {route === '/' && <LocaleHint current="en" />}
      {claimBanner && (
        <div
          className="no-print"
          role="status"
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '0.75rem',
            margin: '0.85rem auto 0',
            width: 'min(1180px, calc(100% - 2rem))',
            padding: '0.78rem 1.1rem',
            borderRadius: '10px',
            border: claimBanner.ok
              ? '1px solid rgba(106, 194, 168, 0.45)'
              : '1px solid rgba(246, 184, 157, 0.45)',
            background: claimBanner.ok
              ? 'rgba(12, 30, 24, 0.92)'
              : 'rgba(46, 18, 16, 0.92)',
            color: 'var(--ivory)',
            fontSize: '0.9rem',
          }}
        >
          <span>{claimBanner.message}</span>
          <button
            type="button"
            className="ap-btn ap-btn-sm ap-btn-brass"
            onClick={() => setClaimBanner(null)}
          >
            Dismiss
          </button>
        </div>
      )}
      <main id="main-content" tabIndex={-1} style={{ flex: 1 }}>
        {route === '/' && (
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
        )}

        {route !== '/' && (
          <RouteContent>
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

            {route === FOUR_PILLARS_PATH && (
              <FourPillarsComparisonPage onNavigate={navigate} />
            )}

            {route === '/matrix-destiny-alternative/' && <MatrixDestinyAlternativePage />}

            {route === VS_THEMATRIXOFDESTINY_PATH && <VsTheMatrixOfDestinyPage />}

            {route === '/karmic-tail' && (
              <KarmicTailPage
                onNavigate={navigate}
                onInspectNode={handleInspectNode}
                onOpenPoster={handleOpenPoster}
                onOpenCheckout={openEdition}
              />
            )}

            {karmicGuideCode !== null && (
              <KarmicTailGuidePage code={karmicGuideCode} onNavigate={navigate} />
            )}

            {route === '/destiny-matrix-money-line-calculator/' && (
              <MoneyLinePage
                onNavigate={navigate}
                onInspectNode={handleInspectNode}
                onOpenCheckout={openEdition}
              />
            )}

            {route === LOVE_LINE_PATH && (
              <LoveLinePage
                onNavigate={navigate}
                onInspectNode={handleInspectNode}
                onOpenCheckout={openEdition}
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

            {route === PRICING_PATH && (
              <PricingPage
                onNavigate={navigate}
                onOpenCheckout={openEdition}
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
            activeChart={activeSoloChartRef.current}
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
