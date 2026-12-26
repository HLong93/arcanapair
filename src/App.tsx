import { useCallback, useEffect, useMemo, useState } from 'react';
import type { CheckoutSku, MatrixChart, NodeId } from './types/matrix';
import { computeSoloMatrix } from './lib/matrix';
import { parseInviteHash, type ParseInviteResult } from './lib/invite';
import { trackEvent } from './lib/analytics';
import { Header, type AppRoute } from './components/Header';
import { Footer } from './components/Footer';
import { FormulaDrawer } from './components/FormulaDrawer';
import { InvitePanel } from './components/InvitePanel';
import { PosterExport } from './components/PosterExport';
import { CheckoutModal } from './components/CheckoutModal';
import { HomePage } from './pages/HomePage';
import { SampleReportPage } from './pages/SampleReportPage';
import { MethodologyPage } from './pages/MethodologyPage';
import { LegalPage } from './pages/LegalPage';
import type { PosterEdition } from './lib/posterCanvas';

function resolveRoute(pathname: string): AppRoute {
  const clean = pathname.replace(/\/+$/, '') || '/';
  if (clean === '/sample-report') return '/sample-report';
  if (clean === '/methodology') return '/methodology';
  if (clean === '/legal') return '/legal';
  return '/';
}

const ROUTE_TITLES: Record<AppRoute, string> = {
  '/': 'ArcanaPair — Celestial Orrery & 22 Arcana Destiny Matrix Atelier',
  '/sample-report': 'Sample Monograph Folio — ArcanaPair',
  '/methodology': 'Rule v1.0 Methodology — ArcanaPair',
  '/legal': 'Policies & 7-Day Refund Policy — ArcanaPair',
};

export default function App() {
  const [route, setRoute] = useState<AppRoute>(() =>
    typeof window !== 'undefined' ? resolveRoute(window.location.pathname) : '/'
  );
  const [inviteState, setInviteState] = useState<ParseInviteResult>(() =>
    typeof window !== 'undefined' ? parseInviteHash(window.location.hash) : { status: 'none' }
  );

  const defaultChart = useMemo(
    () => computeSoloMatrix({ year: 1988, month: 7, day: 14, label: 'Preview plate' }),
    []
  );

  const [activeChart, setActiveChart] = useState<MatrixChart>(defaultChart);
  const [activeSoloChart, setActiveSoloChart] = useState<MatrixChart>(defaultChart);
  const [activeEdition, setActiveEdition] = useState<PosterEdition>('midnight');
  const [drawerTarget, setDrawerTarget] = useState<{ chart: MatrixChart; nodeId: NodeId } | null>(null);
  const [inviteChart, setInviteChart] = useState<MatrixChart | null>(null);
  const [posterTarget, setPosterTarget] = useState<{ chart: MatrixChart; edition: PosterEdition } | null>(null);
  const [checkoutTarget, setCheckoutTarget] = useState<{ sku: CheckoutSku; label: string } | null>(null);
  const [unlockVersion, setUnlockVersion] = useState(0);
  const [pairModeNonce, setPairModeNonce] = useState(0);

  useEffect(() => {
    document.title = ROUTE_TITLES[route];
  }, [route]);

  useEffect(() => {
    const onPopState = () => {
      setRoute(resolveRoute(window.location.pathname));
      setInviteState(parseInviteHash(window.location.hash));
    };
    const onHashChange = () => {
      const next = parseInviteHash(window.location.hash);
      setInviteState(next);
    };
    window.addEventListener('popstate', onPopState);
    window.addEventListener('hashchange', onHashChange);
    return () => {
      window.removeEventListener('popstate', onPopState);
      window.removeEventListener('hashchange', onHashChange);
    };
  }, []);

  const navigate = useCallback((path: AppRoute) => {
    if (window.location.pathname !== path) {
      window.history.pushState({}, '', path);
    }
    setRoute(path);
    setDrawerTarget(null);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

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
    (chart: MatrixChart, edition?: PosterEdition) => {
      setPosterTarget({ chart, edition: edition ?? activeEdition });
    },
    [activeEdition]
  );

  const handleUnlocked = useCallback((sku: CheckoutSku) => {
    setCheckoutTarget(null);
    setUnlockVersion((v) => v + 1);
    if (sku === 'personal' || sku === 'couples') {
      window.setTimeout(() => {
        document.getElementById('unlocked-report')?.scrollIntoView({ behavior: 'smooth' });
      }, 80);
    }
  }, []);

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <Header
        currentPath={route}
        onNavigate={navigate}
        onQuickExport={() => handleOpenPoster(activeChart, activeEdition)}
        onQuickInvite={() => setInviteChart(activeSoloChart)}
      />

      <main id="main-content" style={{ flex: 1 }}>
        {route === '/' && (
          <HomePage
            inviteState={inviteState}
            onDismissInvite={handleDismissInvite}
            onNavigate={navigate}
            onInspectNode={handleInspectNode}
            selectedNodeId={drawerTarget?.nodeId ?? null}
            onOpenInvite={(chart) => setInviteChart(chart)}
            onOpenPoster={handleOpenPoster}
            onOpenCheckout={(sku, label) => setCheckoutTarget({ sku, label })}
            onActiveChartChange={handleActiveChartChange}
            unlockVersion={unlockVersion}
            pairModeNonce={pairModeNonce}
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
      </main>

      <Footer onNavigate={navigate} />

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
          chart={posterTarget.chart}
          open={Boolean(posterTarget)}
          initialEdition={posterTarget.edition}
          onClose={() => setPosterTarget(null)}
        />
      )}

      <CheckoutModal
        sku={checkoutTarget?.sku ?? null}
        contextLabel={checkoutTarget?.label}
        onClose={() => setCheckoutTarget(null)}
        onUnlocked={handleUnlocked}
        onSelectSample={() => navigate('/sample-report')}
      />
    </div>
  );
}
