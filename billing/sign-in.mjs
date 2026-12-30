export function render({site,landing,prices,client,nonce,route,challengeHash,sku}){
  const privacy=route==='privacy'
  const title=privacy?'Purchase privacy':sku?'Confirm your purchase':'Your purchases'
  const app=site==='audiobpmcalculator.com'?'LoopBatch':'Site Purchase Access'
  const eyebrow=privacy?'Privacy & Records':sku?'Order Confirmation':'ArcanaPair Access'
  const logoSvg=`<svg class="brand-mark" width="26" height="26" viewBox="0 0 28 28" fill="none" aria-hidden="true"><rect x="6.5" y="6.5" width="15" height="15" stroke="currentColor" stroke-width="1.25"/><rect x="6.5" y="6.5" width="15" height="15" transform="rotate(45 14 14)" stroke="currentColor" stroke-width="1.25"/><circle cx="14" cy="14" r="4.6" stroke="currentColor" stroke-width="1.1" opacity=".88"/><path d="M14 10.6v6.8M10.6 14h6.8" stroke="currentColor" stroke-width="1.1" stroke-linecap="round"/><circle cx="14" cy="14" r="1.25" fill="currentColor"/></svg>`
  const orrerySvg=`<svg class="orrery-svg" viewBox="0 0 560 560" fill="none" aria-hidden="true">
<defs>
  <radialGradient id="ap-felt-halo" cx="50%" cy="50%" r="50%">
    <stop offset="0%" stop-color="#253429" stop-opacity=".55"/>
    <stop offset="62%" stop-color="#131B15" stop-opacity=".28"/>
    <stop offset="100%" stop-color="#080B09" stop-opacity="0"/>
  </radialGradient>
  <linearGradient id="ap-bezel" x1="14%" y1="8%" x2="88%" y2="92%">
    <stop offset="0%" stop-color="#F6E4AC"/>
    <stop offset="22%" stop-color="#D7B267"/>
    <stop offset="48%" stop-color="#9B7532"/>
    <stop offset="74%" stop-color="#E4C67D"/>
    <stop offset="100%" stop-color="#765621"/>
  </linearGradient>
  <linearGradient id="ap-bezel-face" x1="18%" y1="12%" x2="84%" y2="88%">
    <stop offset="0%" stop-color="#EED492"/>
    <stop offset="30%" stop-color="#C9A255"/>
    <stop offset="58%" stop-color="#AE863D"/>
    <stop offset="82%" stop-color="#D7B36A"/>
    <stop offset="100%" stop-color="#8A6628"/>
  </linearGradient>
  <linearGradient id="ap-gilt-hi" x1="0%" y1="0%" x2="100%" y2="100%">
    <stop offset="0%" stop-color="#F8E8B5"/>
    <stop offset="50%" stop-color="#D4AE60"/>
    <stop offset="100%" stop-color="#8C672A"/>
  </linearGradient>
  <linearGradient id="ap-gilt-sh" x1="0%" y1="0%" x2="100%" y2="100%">
    <stop offset="0%" stop-color="#B08941"/>
    <stop offset="100%" stop-color="#5E4318"/>
  </linearGradient>
  <radialGradient id="ap-cavity" cx="48%" cy="46%" r="54%">
    <stop offset="0%" stop-color="#101813"/>
    <stop offset="64%" stop-color="#090E0B"/>
    <stop offset="100%" stop-color="#040705"/>
  </radialGradient>
  <radialGradient id="ap-verdigris" cx="50%" cy="88%" r="52%">
    <stop offset="0%" stop-color="#28705D" stop-opacity=".34"/>
    <stop offset="55%" stop-color="#153B31" stop-opacity=".14"/>
    <stop offset="100%" stop-color="#060A08" stop-opacity="0"/>
  </radialGradient>
  <radialGradient id="ap-copper" cx="72%" cy="68%" r="36%">
    <stop offset="0%" stop-color="#C97736" stop-opacity=".3"/>
    <stop offset="58%" stop-color="#7A441D" stop-opacity=".1"/>
    <stop offset="100%" stop-color="#060A08" stop-opacity="0"/>
  </radialGradient>
  <radialGradient id="ap-node-bg" cx="38%" cy="32%" r="68%">
    <stop offset="0%" stop-color="#1E251F"/>
    <stop offset="68%" stop-color="#0D120E"/>
    <stop offset="100%" stop-color="#060907"/>
  </radialGradient>
  <filter id="ap-shadow" x="-16%" y="-16%" width="132%" height="132%">
    <feDropShadow dx="0" dy="18" stdDeviation="16" flood-color="#000000" flood-opacity=".72"/>
  </filter>
  <filter id="ap-soft-glow" x="-25%" y="-25%" width="150%" height="150%">
    <feDropShadow dx="0" dy="2" stdDeviation="3.5" flood-color="#000000" flood-opacity=".75"/>
  </filter>
</defs>

<circle cx="280" cy="280" r="276" fill="url(#ap-felt-halo)"/>

<g stroke="#D6B268" opacity=".24" stroke-width=".8">
  <circle cx="280" cy="280" r="270" stroke-dasharray="1.5 6.5"/>
  <circle cx="280" cy="280" r="256"/>
  <path d="M280 4v18M280 538v18M4 280h18M538 280h18"/>
  <path d="M84 84l11 11M476 84l-11 11M84 476l11-11M476 476l-11-11"/>
</g>

<g fill="#EED492" opacity=".62">
  <path d="M58 92l2 6 6 2-6 2-2 6-2-6-6-2 6-2z"/>
  <path d="M498 118l1.6 4.8 4.8 1.6-4.8 1.6-1.6 4.8-1.6-4.8-4.8-1.6 4.8-1.6z"/>
  <path d="M74 448l1.5 4.5 4.5 1.5-4.5 1.5-1.5 4.5-1.5-4.5-4.5-1.5 4.5-1.5z"/>
  <path d="M484 466l2 6 6 2-6 2-2 6-2-6-6-2 6-2z"/>
  <circle cx="118" cy="48" r="1.4" opacity=".6"/>
  <circle cx="446" cy="58" r="1.6" opacity=".5"/>
  <circle cx="44" cy="214" r="1.2" opacity=".45"/>
  <circle cx="518" cy="348" r="1.4" opacity=".55"/>
  <circle cx="132" cy="512" r="1.3" opacity=".5"/>
</g>

<g transform="translate(280 280)" filter="url(#ap-shadow)">
  <circle r="244" fill="url(#ap-bezel)"/>
  <circle r="240.5" fill="url(#ap-bezel-face)" stroke="#4C3614" stroke-width="1"/>
  <circle r="238" stroke="#FAF0CE" stroke-opacity=".42" stroke-width=".7"/>
  <circle r="206" fill="#0B100C" stroke="#533B16" stroke-width="1.6"/>
  <circle r="208.2" stroke="#F4DF9E" stroke-opacity=".35" stroke-width=".65"/>

  <g stroke="#4E3816" stroke-opacity=".68" stroke-width=".95">
    <line y1="-206.5" y2="-239.5" transform="rotate(8.18)"/>
    <line y1="-206.5" y2="-239.5" transform="rotate(24.55)"/>
    <line y1="-206.5" y2="-239.5" transform="rotate(40.91)"/>
    <line y1="-206.5" y2="-239.5" transform="rotate(57.27)"/>
    <line y1="-206.5" y2="-239.5" transform="rotate(73.64)"/>
    <line y1="-206.5" y2="-239.5" transform="rotate(90)"/>
    <line y1="-206.5" y2="-239.5" transform="rotate(106.36)"/>
    <line y1="-206.5" y2="-239.5" transform="rotate(122.73)"/>
    <line y1="-206.5" y2="-239.5" transform="rotate(139.09)"/>
    <line y1="-206.5" y2="-239.5" transform="rotate(155.45)"/>
    <line y1="-206.5" y2="-239.5" transform="rotate(171.82)"/>
    <line y1="-206.5" y2="-239.5" transform="rotate(188.18)"/>
    <line y1="-206.5" y2="-239.5" transform="rotate(204.55)"/>
    <line y1="-206.5" y2="-239.5" transform="rotate(220.91)"/>
    <line y1="-206.5" y2="-239.5" transform="rotate(237.27)"/>
    <line y1="-206.5" y2="-239.5" transform="rotate(253.64)"/>
    <line y1="-206.5" y2="-239.5" transform="rotate(270)"/>
    <line y1="-206.5" y2="-239.5" transform="rotate(286.36)"/>
    <line y1="-206.5" y2="-239.5" transform="rotate(302.73)"/>
    <line y1="-206.5" y2="-239.5" transform="rotate(319.09)"/>
    <line y1="-206.5" y2="-239.5" transform="rotate(335.45)"/>
    <line y1="-206.5" y2="-239.5" transform="rotate(351.82)"/>
  </g>

  <g fill="#2B1D0A" font-family="'Palatino Linotype','Book Antiqua',Palatino,Georgia,serif" font-size="11.5" font-weight="600" letter-spacing=".06em" text-anchor="middle" dominant-baseline="central">
    <text transform="rotate(0) translate(0 -223)">XXII</text>
    <text transform="rotate(16.36) translate(0 -223)">I</text>
    <text transform="rotate(32.73) translate(0 -223)">II</text>
    <text transform="rotate(49.09) translate(0 -223)">III</text>
    <text transform="rotate(65.45) translate(0 -223)">IV</text>
    <text transform="rotate(81.82) translate(0 -223)">V</text>
    <text transform="rotate(98.18) translate(0 -223)">VI</text>
    <text transform="rotate(114.55) translate(0 -223)">VII</text>
    <text transform="rotate(130.91) translate(0 -223)">VIII</text>
    <text transform="rotate(147.27) translate(0 -223)">IX</text>
    <text transform="rotate(163.64) translate(0 -223)">X</text>
    <text transform="rotate(180) translate(0 -223)">XI</text>
    <text transform="rotate(196.36) translate(0 -223)">XII</text>
    <text transform="rotate(212.73) translate(0 -223)">XIII</text>
    <text transform="rotate(229.09) translate(0 -223)">XIV</text>
    <text transform="rotate(245.45) translate(0 -223)">XV</text>
    <text transform="rotate(261.82) translate(0 -223)">XVI</text>
    <text transform="rotate(278.18) translate(0 -223)">XVII</text>
    <text transform="rotate(294.55) translate(0 -223)">XVIII</text>
    <text transform="rotate(310.91) translate(0 -223)">XIX</text>
    <text transform="rotate(327.27) translate(0 -223)">XX</text>
    <text transform="rotate(343.64) translate(0 -223)">XXI</text>
  </g>

  <circle r="201" stroke="url(#ap-gilt-hi)" stroke-width="3.2"/>
  <circle r="194" stroke="url(#ap-bezel)" stroke-width="9" stroke-dasharray="7.2 6.6516"/>
  <circle r="189" fill="url(#ap-cavity)" stroke="#634A20" stroke-width="1.3"/>
  <circle r="188" fill="url(#ap-verdigris)"/>
  <circle r="188" fill="url(#ap-copper)"/>
  <circle r="184" stroke="#D6B268" stroke-opacity=".22" stroke-width=".75"/>
  <circle r="176" stroke="#D6B268" stroke-opacity=".18" stroke-width=".65" stroke-dasharray="1.2 4.94"/>
  <circle r="148" stroke="#D6B268" stroke-opacity=".24" stroke-width=".8"/>
  <circle r="112" stroke="#D6B268" stroke-opacity=".18" stroke-width=".7"/>
  <circle r="76" stroke="#D6B268" stroke-opacity=".2" stroke-width=".75"/>

  <path d="M-120 120 A168 168 0 0 0 120 120" stroke="#369A82" stroke-opacity=".35" stroke-width="1.1"/>
  <path d="M8 106 Q72 86 106 8" stroke="#D48446" stroke-opacity=".42" stroke-width="1.2"/>

  <g stroke="url(#ap-gilt-hi)" stroke-linecap="round">
    <line x1="-148" y1="0" x2="148" y2="0" stroke-width="1.15" opacity=".76"/>
    <line x1="0" y1="-148" x2="0" y2="148" stroke-width="1.15" opacity=".76"/>
    <line x1="-104.7" y1="-104.7" x2="104.7" y2="104.7" stroke-width=".95" opacity=".54"/>
    <line x1="104.7" y1="-104.7" x2="-104.7" y2="104.7" stroke-width=".95" opacity=".54"/>
    <polygon points="0,-148 148,0 0,148 -148,0" stroke-width="1.35" opacity=".88"/>
    <polygon points="-104.7,-104.7 104.7,-104.7 104.7,104.7 -104.7,104.7" stroke-width="1.2" opacity=".78"/>
    <polygon points="0,-141 141,0 0,141 -141,0" stroke-width=".65" opacity=".28"/>
    <polygon points="-99.5,-99.5 99.5,-99.5 99.5,99.5 -99.5,99.5" stroke-width=".65" opacity=".24"/>
    <line x1="0" y1="76" x2="76" y2="0" stroke="#E09452" stroke-width="1.15" opacity=".76"/>
  </g>

  <g filter="url(#ap-soft-glow)">
    <g transform="translate(0 -148)">
      <circle r="15.5" fill="url(#ap-node-bg)" stroke="url(#ap-gilt-hi)" stroke-width="2"/>
      <circle r="11.2" stroke="#D6B268" stroke-opacity=".38" stroke-width=".75"/>
      <path d="M0 -6.5L1.8 -1.8L6.5 0L1.8 1.8L0 6.5L-1.8 1.8L-6.5 0L-1.8 -1.8Z" fill="#EBD08E"/>
    </g>
    <g transform="translate(148 0)">
      <circle r="15.5" fill="url(#ap-node-bg)" stroke="url(#ap-gilt-hi)" stroke-width="2"/>
      <circle r="11.2" stroke="#D6B268" stroke-opacity=".38" stroke-width=".75"/>
      <circle r="4.8" stroke="#EBD08E" stroke-width="1.2"/>
      <circle r="1.5" fill="#EBD08E"/>
    </g>
    <g transform="translate(0 148)">
      <circle r="15.5" fill="url(#ap-node-bg)" stroke="url(#ap-gilt-hi)" stroke-width="2"/>
      <circle r="11.2" stroke="#D6B268" stroke-opacity=".38" stroke-width=".75"/>
      <path d="M-3.2 -5.2A5.8 5.8 0 1 0 -3.2 5.2A4.4 4.4 0 1 1 -3.2 -5.2Z" fill="#EBD08E"/>
    </g>
    <g transform="translate(-148 0)">
      <circle r="15.5" fill="url(#ap-node-bg)" stroke="url(#ap-gilt-hi)" stroke-width="2"/>
      <circle r="11.2" stroke="#D6B268" stroke-opacity=".38" stroke-width=".75"/>
      <rect x="-3.8" y="-3.8" width="7.6" height="7.6" transform="rotate(45)" stroke="#EBD08E" stroke-width="1.2"/>
      <circle r="1.4" fill="#EBD08E"/>
    </g>

    <g transform="translate(104.7 -104.7)">
      <circle r="12.5" fill="url(#ap-node-bg)" stroke="url(#ap-gilt-hi)" stroke-width="1.7"/>
      <circle r="8.2" stroke="#D6B268" stroke-opacity=".34" stroke-width=".7"/>
      <circle r="2.2" fill="#EBD08E"/>
    </g>
    <g transform="translate(104.7 104.7)">
      <circle r="12.5" fill="url(#ap-node-bg)" stroke="url(#ap-gilt-hi)" stroke-width="1.7"/>
      <circle r="8.2" stroke="#D6B268" stroke-opacity=".34" stroke-width=".7"/>
      <circle r="2.2" fill="#EBD08E"/>
    </g>
    <g transform="translate(-104.7 104.7)">
      <circle r="12.5" fill="url(#ap-node-bg)" stroke="url(#ap-gilt-hi)" stroke-width="1.7"/>
      <circle r="8.2" stroke="#D6B268" stroke-opacity=".34" stroke-width=".7"/>
      <circle r="2.2" fill="#EBD08E"/>
    </g>
    <g transform="translate(-104.7 -104.7)">
      <circle r="12.5" fill="url(#ap-node-bg)" stroke="url(#ap-gilt-hi)" stroke-width="1.7"/>
      <circle r="8.2" stroke="#D6B268" stroke-opacity=".34" stroke-width=".7"/>
      <circle r="2.2" fill="#EBD08E"/>
    </g>
  </g>

  <g fill="url(#ap-node-bg)" stroke="url(#ap-gilt-hi)" stroke-width="1.35">
    <circle cx="0" cy="-112" r="8"/>
    <circle cx="0" cy="-76" r="6.8"/>
    <circle cx="112" cy="0" r="8"/>
    <circle cx="76" cy="0" r="6.8"/>
    <circle cx="0" cy="112" r="8"/>
    <circle cx="0" cy="76" r="6.8"/>
    <circle cx="-112" cy="0" r="8"/>
    <circle cx="-76" cy="0" r="6.8"/>
    <circle cx="19" cy="57" r="6" stroke="#E09A5B"/>
    <circle cx="38" cy="38" r="7.2" stroke="#E09A5B"/>
    <circle cx="57" cy="19" r="6" stroke="#E09A5B"/>
  </g>
  <g fill="#EBD08E" opacity=".88">
    <circle cx="0" cy="-112" r="1.8"/><circle cx="0" cy="-76" r="1.5"/>
    <circle cx="112" cy="0" r="1.8"/><circle cx="76" cy="0" r="1.5"/>
    <circle cx="0" cy="112" r="1.8"/><circle cx="0" cy="76" r="1.5"/>
    <circle cx="-112" cy="0" r="1.8"/><circle cx="-76" cy="0" r="1.5"/>
    <circle cx="19" cy="57" r="1.5" fill="#F0B173"/>
    <circle cx="38" cy="38" r="1.9" fill="#F0B173"/>
    <circle cx="57" cy="19" r="1.5" fill="#F0B173"/>
  </g>

  <g filter="url(#ap-soft-glow)">
    <circle r="44" stroke="#D6B268" stroke-opacity=".34" stroke-width=".85"/>
    <circle r="39" stroke="#D6B268" stroke-opacity=".42" stroke-width="2.4" stroke-dasharray="1.4 8.81"/>

    <polygon points="0,-64 9,-16 0,0" fill="url(#ap-gilt-hi)"/>
    <polygon points="0,-64 -9,-16 0,0" fill="url(#ap-gilt-sh)"/>
    <polygon points="64,0 16,9 0,0" fill="url(#ap-gilt-sh)"/>
    <polygon points="64,0 16,-9 0,0" fill="url(#ap-gilt-hi)"/>
    <polygon points="0,64 -9,16 0,0" fill="url(#ap-gilt-hi)"/>
    <polygon points="0,64 9,16 0,0" fill="url(#ap-gilt-sh)"/>
    <polygon points="-64,0 -16,-9 0,0" fill="url(#ap-gilt-sh)"/>
    <polygon points="-64,0 -16,9 0,0" fill="url(#ap-gilt-hi)"/>

    <g transform="rotate(45)">
      <polygon points="0,-46 6,-14 0,0" fill="url(#ap-gilt-hi)"/>
      <polygon points="0,-46 -6,-14 0,0" fill="url(#ap-gilt-sh)"/>
      <polygon points="46,0 14,6 0,0" fill="url(#ap-gilt-sh)"/>
      <polygon points="46,0 14,-6 0,0" fill="url(#ap-gilt-hi)"/>
      <polygon points="0,46 -6,14 0,0" fill="url(#ap-gilt-hi)"/>
      <polygon points="0,46 6,14 0,0" fill="url(#ap-gilt-sh)"/>
      <polygon points="-46,0 -14,-6 0,0" fill="url(#ap-gilt-sh)"/>
      <polygon points="-46,0 -14,6 0,0" fill="url(#ap-gilt-hi)"/>
    </g>

    <circle r="29.5" fill="url(#ap-bezel)" stroke="#4E3816" stroke-width="1"/>
    <circle r="24.5" fill="url(#ap-node-bg)" stroke="#F4DF9F" stroke-opacity=".55" stroke-width=".85"/>
    <circle r="20.5" stroke="#D6B268" stroke-opacity=".28" stroke-width=".65"/>

    <rect x="-8.5" y="-8.5" width="17" height="17" stroke="#F1D896" stroke-width="1.25"/>
    <rect x="-8.5" y="-8.5" width="17" height="17" transform="rotate(45)" stroke="#D4AF62" stroke-width="1.25"/>
    <circle r="4.6" stroke="#F1D896" stroke-width="1"/>
    <path d="M0 -4.2V4.2M-4.2 0H4.2" stroke="#F1D896" stroke-width=".95" stroke-linecap="round"/>
    <circle r="1.4" fill="#FAF0CE"/>
  </g>
</g>
</svg>`
  return `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="account-version" content="3"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title} | ${site}</title>
<style>
*{box-sizing:border-box}
:root{
  --felt-deep:#080B09;
  --felt-mid:#121914;
  --felt-lift:#18211B;
  --gilt:#D6B268;
  --gilt-bright:#F0D898;
  --gilt-dim:#9B7A3B;
  --ivory:#F2EBDC;
  --ash:#B4ADA0;
  --line:rgba(214,178,104,.22);
  --line-soft:rgba(214,178,104,.12);
  --line-strong:rgba(214,178,104,.46);
  --serif:'Palatino Linotype','Book Antiqua',Palatino,Georgia,'Times New Roman',serif;
  --sans:system-ui,-apple-system,'Segoe UI',sans-serif;
}
html{min-height:100%}
body{
  margin:0;min-height:100vh;min-height:100svh;
  display:flex;flex-direction:column;
  color:var(--ivory);
  background:
    radial-gradient(ellipse 68% 62% at calc(50% - min(270px,24vw)) 52%,rgba(36,52,41,.44),transparent 70%),
    radial-gradient(ellipse 52% 54% at 78% 36%,rgba(214,178,104,.07),transparent 66%),
    radial-gradient(ellipse 100% 100% at 50% 50%,var(--felt-mid) 0%,var(--felt-deep) 74%);
  font:15px/1.64 var(--sans);
  -webkit-font-smoothing:antialiased;
  overflow-x:clip;
}
body:before{
  content:"";position:fixed;inset:0;pointer-events:none;z-index:0;
  background:
    radial-gradient(circle at calc(50% - min(270px,24vw)) 54%,transparent 0 260px,rgba(214,178,104,.075) 261px,transparent 262px 395px,rgba(214,178,104,.05) 396px,transparent 397px 540px,rgba(214,178,104,.038) 541px,transparent 542px),
    linear-gradient(90deg,transparent 0 calc(50% - min(270px,24vw) - .5px),rgba(214,178,104,.045) calc(50% - min(270px,24vw)),transparent calc(50% - min(270px,24vw) + .5px));
}
.ap-topbar{
  position:relative;z-index:2;
  width:100%;
  border-bottom:1px solid var(--line-soft);
  background:rgba(8,11,9,.72);
  backdrop-filter:blur(8px);
}
.ap-topbar-inner{
  max-width:1240px;margin:0 auto;
  min-height:62px;padding:12px clamp(18px,4vw,44px);
  display:flex;align-items:center;justify-content:space-between;gap:16px;
}
.brand{
  display:inline-flex;align-items:center;gap:11px;
  color:var(--ivory);
  font:500 22px/1 var(--serif);letter-spacing:.01em;
}
.brand-mark{color:var(--gilt);flex:none}
.top-folio{
  font:600 11px/1 var(--sans);letter-spacing:.18em;text-transform:uppercase;
  color:var(--gilt);opacity:.78;white-space:nowrap;
}
main{
  position:relative;z-index:1;flex:1;
  width:100%;max-width:1200px;margin:0 auto;
  padding:clamp(24px,4.5vh,56px) clamp(18px,4vw,44px) clamp(28px,5vh,56px);
  display:grid;
  grid-template-columns:minmax(0,1.08fr) 1px minmax(0,.92fr);
  align-items:center;
  gap:clamp(24px,4vw,60px);
}
.ap-stage{
  position:relative;
  display:flex;flex-direction:column;align-items:center;justify-content:center;
  padding:clamp(8px,1.8vw,22px) 0;
}
.ap-stage-frame{
  position:relative;
  width:min(468px,100%);
  display:grid;place-items:center;
}
.ap-stage-frame:before,.ap-stage-frame:after{
  content:"";position:absolute;width:24px;height:24px;pointer-events:none;
  border-color:rgba(214,178,104,.32);border-style:solid;
}
.ap-stage-frame:before{top:6px;left:6px;border-width:1px 0 0 1px}
.ap-stage-frame:after{bottom:6px;right:6px;border-width:0 1px 1px 0}
.orrery-svg{width:100%;height:auto;display:block;overflow:visible}
.stage-caption{
  margin:14px 0 0;
  font:italic 13.5px/1.45 var(--serif);letter-spacing:.02em;
  color:rgba(242,235,220,.62);text-align:center;
}
.ap-spine{
  position:relative;align-self:stretch;min-height:380px;max-height:520px;margin:auto 0;
  background:linear-gradient(180deg,transparent,var(--line) 18%,var(--line) 82%,transparent);
}
.ap-spine:before{
  content:"";position:absolute;top:50%;left:50%;width:7px;height:7px;
  transform:translate(-50%,-50%) rotate(45deg);
  background:var(--felt-deep);border:1px solid var(--gilt);
}
.ap-editorial{
  position:relative;min-width:0;max-width:440px;width:100%;
  overflow-wrap:anywhere;
}
.eyebrow{
  display:inline-flex;align-items:center;gap:10px;
  margin:0 0 16px;
  font:600 11px/1 var(--sans);letter-spacing:.2em;text-transform:uppercase;
  color:var(--gilt);
}
.eyebrow:before{content:"";width:22px;height:1px;background:linear-gradient(90deg,transparent,var(--gilt))}
h1{
  margin:0;
  font:400 clamp(30px,3.6vw,44px)/1.12 var(--serif);
  letter-spacing:-.012em;
  color:var(--ivory);
}
.sku-line{
  margin:20px 0 0;padding:11px 15px;
  font:500 14px/1.45 var(--sans);font-variant-numeric:tabular-nums;
  color:var(--gilt-bright);
  background:rgba(214,178,104,.07);
  border-top:1px solid var(--line);border-bottom:1px solid var(--line);
}
.sku-line::first-letter{text-transform:uppercase}
p{color:rgba(242,235,220,.78);margin:16px 0 0}
#intro{font-size:15.5px;line-height:1.68;max-width:40ch}
.privacy-copy p{font-size:14.5px;line-height:1.72;color:rgba(242,235,220,.82);margin:14px 0 0}
.privacy-copy p:first-of-type{margin-top:18px}
#msg{
  margin:22px 0 0;padding:10px 0 10px 15px;
  border-left:2px solid var(--line-strong);
  font:400 14px/1.6 var(--sans);font-variant-numeric:tabular-nums;
  color:var(--ivory);
}
#google{
  display:inline-flex;align-items:center;justify-content:center;
  width:fit-content;max-width:100%;overflow:hidden;
  padding:2px;margin:26px 0 4px;
  background:#ffffff;border-radius:6px;line-height:0;
  box-shadow:0 14px 36px rgba(0,0,0,.52),0 0 0 1px rgba(214,178,104,.34);
}
#google iframe{display:block}
.actions{display:flex;flex-wrap:wrap;gap:12px;margin-top:22px}
.actions:not(:has(button:not([hidden]))){display:none}
button{
  cursor:pointer;min-height:44px;padding:0 20px;
  font:600 14px/1 var(--sans);letter-spacing:.01em;
  border:1px solid var(--line-strong);border-radius:4px;
  background:rgba(214,178,104,.07);color:var(--ivory);
  transition:border-color .16s ease,background-color .16s ease,color .16s ease,box-shadow .16s ease;
}
button:hover{border-color:var(--gilt);background:rgba(214,178,104,.14);color:var(--gilt-bright)}
button:focus-visible,a:focus-visible{outline:2px solid var(--gilt);outline-offset:3px}
button:disabled{opacity:.56;cursor:default}
#pay{
  flex:1 1 220px;min-height:46px;
  background:linear-gradient(180deg,#E5C67E 0%,#C59D50 100%);
  border-color:#F0D898;color:#0A0E0B;
  box-shadow:inset 0 1px 0 rgba(255,255,255,.35),0 10px 26px rgba(0,0,0,.42);
}
#pay:hover{
  background:linear-gradient(180deg,#EED492 0%,#CFA85B 100%);
  border-color:#FAF0CE;color:#080B09;
}
#out{min-width:124px}
a{color:var(--gilt);text-underline-offset:4px;transition:color .16s ease}
a:hover{color:var(--gilt-bright)}
.back-link{
  display:inline-flex;align-items:center;gap:8px;
  margin-top:22px;padding:10px 16px;
  border:1px solid var(--line-strong);border-radius:4px;
  background:rgba(214,178,104,.07);text-decoration:none;
  font:600 13.5px/1 var(--sans);color:var(--gilt-bright);
}
.back-link:hover{border-color:var(--gilt);background:rgba(214,178,104,.15)}
.back-link:before{
  content:"";width:7px;height:7px;
  border-left:1.5px solid currentColor;border-bottom:1.5px solid currentColor;
  transform:rotate(45deg);margin-left:2px;
}
footer{
  position:relative;
  margin-top:34px;padding-top:18px;
  border-top:1px solid var(--line);
  display:flex;align-items:center;justify-content:space-between;gap:16px;flex-wrap:wrap;
  font:500 13.5px/1.4 var(--sans);
}
footer:before{
  content:"";position:absolute;top:-4px;left:0;width:6px;height:6px;
  transform:rotate(45deg);background:var(--felt-deep);border:1px solid var(--gilt);
}
footer a{text-decoration:none}
footer a:hover{text-decoration:underline}
footer a:last-child{color:var(--ash)}
footer a:last-child:hover{color:var(--ivory)}
[hidden],p:empty,#google:empty{display:none!important}

@media(max-width:899px){
  body:before{
    background:radial-gradient(circle at 50% 24%,transparent 0 180px,rgba(214,178,104,.065) 181px,transparent 182px 290px,rgba(214,178,104,.04) 291px,transparent 292px);
  }
  .ap-topbar-inner{min-height:54px;padding:10px 18px}
  .brand{font-size:20px;gap:9px}
  main{
    grid-template-columns:minmax(0,1fr);
    gap:22px;padding:22px 18px 34px;
    align-content:start;
  }
  .ap-stage{padding:0}
  .ap-stage-frame{width:clamp(192px,54vw,272px)}
  .is-privacy .ap-stage-frame{width:clamp(138px,36vw,188px)}
  .stage-caption{display:none}
  .ap-spine{
    width:min(260px,74%);height:1px;min-height:0;max-height:none;margin:0 auto;
    background:linear-gradient(90deg,transparent,var(--line) 20%,var(--line) 80%,transparent);
  }
  .ap-editorial{max-width:460px;margin:0 auto;text-align:center}
  .is-privacy .ap-editorial{text-align:left}
  .eyebrow{justify-content:center}
  .eyebrow:after{content:"";width:22px;height:1px;background:linear-gradient(270deg,transparent,var(--gilt))}
  .is-privacy .eyebrow{justify-content:flex-start}
  .is-privacy .eyebrow:after{display:none}
  #intro{margin-inline:auto}
  #msg{border-left:0;border-top:1px solid var(--line);border-bottom:1px solid var(--line);padding:11px 8px;text-align:center}
  .actions{justify-content:center}
  footer:before{left:50%;transform:translateX(-50%) rotate(45deg)}
  .is-privacy footer:before{left:0;transform:rotate(45deg)}
}
@media(max-width:440px){
  .top-folio{display:none}
  .ap-topbar-inner{justify-content:center}
  main{padding:16px 14px 28px;gap:18px}
  h1{font-size:28px}
  #pay,#out{width:100%}
}
@media(max-width:899px) and (min-height:700px){
  main.is-access{
    align-content:center;
    align-content:safe center;
    gap:clamp(22px,3.4vh,32px);
    padding-top:clamp(22px,3.5vh,40px);
    padding-bottom:clamp(44px,8vh,76px);
  }
  .is-access #google{margin:28px 0 6px}
  .is-access footer{margin-top:clamp(38px,5.5vh,52px)}
}
</style>
<header class="ap-topbar"><div class="ap-topbar-inner"><div class="brand">${logoSvg}<span>ArcanaPair</span></div><span class="top-folio">Destiny Matrix · XXII Arcana</span></div></header>
<main class="${privacy?'is-privacy':'is-access'}">
<section class="ap-stage" aria-hidden="true">
  <div class="ap-stage-frame">${orrerySvg}</div>
  <p class="stage-caption">Engraved Orrery Plate · Twenty-Two Major Arcana</p>
</section>
<div class="ap-spine" aria-hidden="true"></div>
<section class="ap-editorial${privacy?' privacy-copy':''}">
  <p class="eyebrow">${eyebrow}</p>
  <h1 id="heading">${title}</h1>
${privacy?`<p>${app} provides Google sign-in for paid purchases on ${app==='LoopBatch'?site:'ArcanaPair, MapYourStars, BulkTechStack and CouchLobby'}. Free tools require no account.</p>
<p>Google receives a sign-in request when you visit the account page. We verify your Google ID token and use a separate identifier for each site to associate orders and restore paid access. We do not store the token, your full email or profile picture. A secure first-party cookie and a masked account label identify your session for up to 30 days. Sign out to end it.</p>
<p>We keep order references, the site-specific account identifier and payment status for access, refunds and accounting. Waffo processes payment separately. We do not send Google credentials to Waffo or use them for ads. Files and chart details stay on your device.</p>
<p>Contact <a href="mailto:qq1411919280@gmail.com">purchase support</a> for access or deletion requests. Records required for accounting or disputes may be retained.</p><a class="back-link" href="/api/pay/account">Back to account</a>`:`
  <p class="sku-line">${sku?sku.replaceAll('_',' ')+' · $'+(prices[sku]/100).toFixed(2)+' USD before tax':''}</p>
  <p id="intro">Buy and restore ArcanaPair readings with the same Google account. Free Destiny Matrix charts need no sign-in.</p>
  <p id="msg" role="status">Checking your account…</p>
  <div id="google"></div>
  <div class="actions"><button id="pay" hidden>Continue to Waffo</button><button id="out" hidden>Sign out</button></div>
<script nonce="${nonce}">
const sku=${JSON.stringify(sku)}, el=id=>document.getElementById(id)
const say=text=>el('msg').textContent=text
let withdrawn=false
addEventListener('shipsite:analytics-consent',event=>{if(event.detail===false)withdrawn=true})
function measureAllowed(){
  try{
    return !withdrawn && sku==='couples' && location.origin==='https://arcanapair.com' && !navigator.globalPrivacyControl &&
      ![navigator.doNotTrack, navigator.msDoNotTrack, window.doNotTrack].some(v=>/^(1|yes)$/i.test(v)) &&
      window.__SHIPSITE_ANALYTICS_CONSENT__!==false && window.__shipsiteAnalyticsConsent!==false &&
      localStorage.getItem('analytics-choice-v3')==='yes'
  }catch{return false}
}
async function call(path,data,headers={}){
  const r=await fetch('/api/pay/'+path,{cache:'no-store',headers:{'Content-Type':'application/json',...headers},method:data?'POST':'GET',body:data?JSON.stringify(data):undefined,signal:AbortSignal.timeout(25000)})
  if(!r.ok)throw Error('request failed')
  return r.json()
}
async function start(){
  const p=await call('plan')
  if(!p.account){
    el('heading').textContent=sku?'Sign in to continue':'Sign in with Google'
    say('Loading Google sign-in…')
    const script=document.createElement('script')
    script.src='https://accounts.google.com/gsi/client'
    script.onerror=()=>say('Google could not load. Check your connection and reload.')
    script.onload=()=>{
      google.accounts.id.initialize({client_id:'${client}',nonce:'${challengeHash}',auto_select:false,callback:async ({credential})=>{
        try{await call('login',{credential});if(!(await call('plan')).account)throw Error();location.reload()}
        catch{say('Sign-in failed. Allow cookies and reload to try again.')}
      }})
      google.accounts.id.renderButton(el('google'),{theme:'outline',size:'large',text:'continue_with'})
      say('')
    }
    document.head.append(script)
    return
  }
  el('google').hidden=true
  el('intro').hidden=true
  el('out').hidden=false
  el('out').onclick=async()=>{try{await call('logout',{});location.replace('/api/pay/account')}catch{say('Could not sign out. Please retry.')}}
  const owned=sku!=='csv'&&(p.access||p.grants).includes(sku)
  say('Signed in as '+p.account.label+'. '+(p.credits?'Batches left: '+p.credits:p.grants.length?'Active: '+p.grants.join(', '):'No active purchases.')+(owned?' You already have access. Return to the site.':''))
  if(!sku||owned||!p.products.includes(sku))return
  el('pay').hidden=false
  el('pay').onclick=async()=>{
    el('pay').disabled=true
    try{
      sessionStorage.removeItem('checkout.ref.v1')
      const {redirect,ref,handoff}=await call('checkout',{sku,confirmation:p.account.confirmation,measure:measureAllowed()})
      const target=new URL(redirect)
      if(target.protocol !== 'https:' || target.port || target.username || target.password ||
         !['waffo.ai', 'waffo.com'].some(domain =>
           target.hostname === domain || target.hostname.endsWith('.' + domain)) ||
         !/^[a-f0-9-]{36}$/.test(ref))throw Error()
      if((await call('plan',null,{'X-Checkout-Ref':ref})).receiptStatus!=='pending')throw Error()
      sessionStorage.setItem('checkout.ref.v1',ref)
      if(handoff===true && measureAllowed()){
        const form=document.createElement('form')
        form.method='POST'
        form.action='/api/pay/checkout'
        for(const [name,value] of Object.entries({ref,redirect:target.href,measure:'yes'})){
          const input=document.createElement('input')
          input.type='hidden';input.name=name;input.value=value;form.append(input)
        }
        document.body.append(form)
        try{form.submit()}catch{location.assign(target.href)}
      }else location.assign(target.href)
    }catch{say('Could not start checkout. Reload to check your account and purchases.')}
  }
}
window.onpageshow=e=>{if(e.persisted)location.reload()}
start().catch(()=>say('Account unavailable. Reload to retry.'))
</script>`}
  <footer><a href="${landing}">Return to site</a> <a href="/api/pay/privacy">Privacy</a></footer>
</section>
</main></html>`
}
