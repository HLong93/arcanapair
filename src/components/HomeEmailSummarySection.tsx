import { useMemo, type ReactNode } from 'react';
import type { ArcanaNumber, MatrixChart } from '../types/matrix';
import { getArcanaMeta } from '../data/arcanaMeta';
import { describeKarmicTail } from '../data/karmicTails';
import { COMPATIBILITY_DATA } from '../data/compatibility';
import { synthesizeHomeSummary } from '../lib/homeSynthesis';
import { EmailSummaryCard } from './EmailSummaryCard';

function firstSentence(prose: string): string {
  const match = prose.match(/^[^.!?]+[.!?]/);
  return match ? match[0].trim() : prose;
}

export interface HomeEmailSummarySectionProps {
  displayedChart: MatrixChart;
  selectedForecastYear: number;
  personalYearArcana: ArcanaNumber;
  sampleNotice: ReactNode;
}

export function HomeEmailSummarySection({
  displayedChart,
  selectedForecastYear,
  personalYearArcana,
  sampleNotice,
}: HomeEmailSummarySectionProps) {
  const coreEntry = getArcanaMeta(displayedChart.nodes.E.value);
  const personalDossier = useMemo(
    () => synthesizeHomeSummary(displayedChart),
    [displayedChart]
  );

  return (
    <div style={{ marginTop: '2.2rem' }}>
      {sampleNotice}
      <EmailSummaryCard
        mode={displayedChart.kind === 'compatibility' ? 'pair' : 'solo'}
        coreArcana={displayedChart.nodes.E.value}
        coreRoman={coreEntry.roman}
        coreTitle={coreEntry.title}
        karmicTailKey={displayedChart.karmicTail.key}
        karmicTailTitle={
          describeKarmicTail(
            displayedChart.karmicTail.inner,
            displayedChart.karmicTail.middle,
            displayedChart.karmicTail.outer
          ).title
        }
        sharedCenter={
          displayedChart.kind === 'compatibility' ? displayedChart.nodes.E.value : undefined
        }
        sharedUnionTitle={
          displayedChart.kind === 'compatibility'
            ? COMPATIBILITY_DATA[displayedChart.nodes.E.value].unionTitle
            : undefined
        }
        talentsTriad={[
          displayedChart.nodes.B.value,
          displayedChart.nodes.B1.value,
          displayedChart.nodes.B2.value,
        ]}
        moneyLoveBridge={[
          displayedChart.nodes.L.value,
          displayedChart.nodes.M.value,
          displayedChart.nodes.K.value,
        ]}
        forecastYear={selectedForecastYear}
        personalYearArcana={personalYearArcana}
        summaryNote={firstSentence(personalDossier.maskVsCore.headline)}
      />
    </div>
  );
}
