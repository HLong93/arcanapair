import type {MatrixChart} from '../types/matrix'
import {synthesizeChildDossier} from '../lib/synthesis'
import {CHILD_MATRIX_DISCLAIMER} from '../data/childMatrix'
import {finishToolJob} from '../lib/analytics'

export function HouseholdFolio({chart, parent, gift, date}: {
  chart: MatrixChart
  parent: MatrixChart | null
  gift: boolean
  date: {year:number, month:number, day:number}
}) {
  const dossier = synthesizeChildDossier(chart, {birthDate:date, parentChart:parent})
  return (
    <article className="ap-report ap-household">
      <button className="ap-btn ap-btn-ink no-print" type="button" onClick={() => {
        finishToolJob('download')
        window.print()
      }}>Print / Save as PDF</button>
      {gift ? (
        <section className="ap-certificate">
          <p>ARCANAPAIR &nbsp; ✦ &nbsp; FAMILY &amp; CIRCLE</p>
          <h1>Gift Keepsake Certificate</h1>
          <p>Presented to</p>
          <h2>{chart.label}</h2>
          <p>For your own time to reflect, explore and grow.</p>
          <h3>✦ &nbsp; Your central arcana — {chart.nodes.E.value} &nbsp; ✦</h3>
          <p>{dossier.temperament.gift}</p>
          <p>With love from &nbsp; ____________________</p>
          <small>Personal keepsake — The digital edition stays in the purchasing browser.</small>
        </section>
      ) : (
        <>
          <h1>Child Matrix — {chart.label}</h1>
          <p>Reference date: {chart.birthDateSummary}</p>
          <h2>Temperament &amp; care</h2>
          <p>{dossier.temperament.gift} {dossier.temperament.careCue}</p>
          <h2>Communication &amp; calm</h2>
          <p>{dossier.socialTone.lens} {dossier.calmGrowthCue.gentleGuide}</p>
          <h2>Three natural talents</h2>
          {dossier.naturalTalents.map((t, i) => <p key={i}><strong>{t.title} — {t.arcana}</strong> — {t.lens}</p>)}
          {dossier.parentBridge && parent && (
            <section className="ap-print-keep-together">
              <h2>Parent–child harmony — {parent.label}</h2>
              <p>{parent.birthDateSummary} — {dossier.parentBridge.headline}</p>
              <p>{dossier.parentBridge.body}</p>
              <p><strong>Try together</strong> — {dossier.parentBridge.prompt}</p>
            </section>
          )}
          <h2>Early seasons</h2>
          {dossier.earlySeasons.map(s => <p key={s.startAge}><strong>Ages {s.startAge}–{s.endAge}</strong> — {s.prompt}</p>)}
          <p>{CHILD_MATRIX_DISCLAIMER}</p>
        </>
      )}
    </article>
  )
}
