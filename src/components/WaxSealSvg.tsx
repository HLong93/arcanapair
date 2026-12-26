import { useId } from 'react';

export type WaxSealState = 'intact' | 'stamping' | 'breaking' | 'broken';

export interface WaxSealSvgProps {
  size?: number;
  className?: string;
  monogram?: string;
  variant?: 'crimson' | 'copper';
  state?: WaxSealState;
  label?: string;
}

// Hand-sculpted organic scalloped sealing-wax silhouette (100x100 coordinate space)
const OUTER_WAX_PATH =
  'M 50.4,5.4 C 55.6,5.0 60.2,7.8 64.9,8.4 C 69.8,9.0 74.7,9.6 78.6,12.8 ' +
  'C 82.4,15.9 83.4,20.8 86.2,24.8 C 89.2,29.0 93.2,32.7 94.1,37.8 ' +
  'C 95.0,42.8 92.2,47.4 92.6,52.4 C 93.0,57.5 95.3,62.6 93.1,67.3 ' +
  'C 91.0,71.8 86.2,74.2 83.1,78.1 C 80.1,81.9 78.7,87.0 74.2,89.6 ' +
  'C 69.8,92.1 64.5,91.0 59.6,92.4 C 54.8,93.7 50.4,96.4 45.4,95.4 ' +
  'C 40.4,94.4 36.8,90.8 31.8,89.4 C 26.8,88.0 21.1,87.8 17.5,84.1 ' +
  'C 13.8,80.4 13.4,74.9 10.6,70.5 C 7.7,66.0 4.5,61.6 4.7,56.3 ' +
  'C 4.9,51.1 7.9,46.8 7.5,41.6 C 7.1,36.5 4.8,31.3 7.2,26.6 ' +
  'C 9.6,21.9 14.8,20.1 18.2,16.1 C 21.6,12.1 24.1,7.5 29.1,6.2 ' +
  'C 34.0,4.9 38.8,7.2 43.8,6.7 C 46.1,6.5 48.2,5.6 50.4,5.4 Z';

// Secondary extruded wax cushion ridge inside the scalloped lip
const RIDGE_WAX_PATH =
  'M 50.2,11.6 C 54.6,11.3 58.9,13.4 63.0,14.2 C 67.2,15.0 71.4,16.1 74.6,19.1 ' +
  'C 77.7,22.0 79.3,26.1 81.6,29.7 C 84.0,33.5 87.2,37.0 87.8,41.5 ' +
  'C 88.4,46.0 86.4,50.3 86.7,54.8 C 87.0,59.3 88.3,63.9 86.2,68.0 ' +
  'C 84.1,72.0 80.1,74.4 77.2,77.9 C 74.2,81.3 72.1,85.2 67.8,86.8 ' +
  'C 63.6,88.4 58.9,87.4 54.4,88.1 C 49.9,88.8 45.6,90.4 41.2,89.2 ' +
  'C 36.8,88.0 33.4,84.8 29.1,83.2 C 24.8,81.6 20.1,80.4 17.2,76.8 ' +
  'C 14.3,73.1 14.2,68.3 12.1,64.2 C 10.0,60.1 8.5,55.7 9.1,51.1 ' +
  'C 9.7,46.6 12.2,42.5 12.1,37.9 C 12.0,33.4 11.2,28.7 13.7,24.8 ' +
  'C 16.2,20.9 20.6,19.2 24.0,16.3 C 27.4,13.4 30.8,10.7 35.4,10.4 ' +
  'C 40.0,10.1 45.0,11.9 50.2,11.6 Z';

// Organic jagged diagonal fracture seam splitting the seal into two authentic wax halves
const CRACK_LINE_PATH =
  'M 71.5,6.5 L 62.5,21.5 L 66.8,29.5 L 54.2,42.5 L 57.6,49.5 L 43.8,61.5 L 47.2,69.5 L 34.4,82.5 L 28.5,94.5';

const CLIP_LEFT_HALF =
  'M -18,-18 L 76,-18 L 71.5,6.5 L 62.5,21.5 L 66.8,29.5 L 54.2,42.5 L 57.6,49.5 L 43.8,61.5 L 47.2,69.5 L 34.4,82.5 L 28.5,94.5 L 22,118 L -18,118 Z';

const CLIP_RIGHT_HALF =
  'M 76,-18 L 118,-18 L 118,118 L 22,118 L 28.5,94.5 L 34.4,82.5 L 47.2,69.5 L 43.8,61.5 L 57.6,49.5 L 54.2,42.5 L 66.8,29.5 L 62.5,21.5 L 71.5,6.5 Z';

export function WaxSealSvg({
  size = 64,
  className,
  monogram,
  variant = 'crimson',
  state = 'intact',
  label,
}: WaxSealSvgProps) {
  const uid = useId().replace(/:/g, '');
  const bodyGradId = `ap-wax-body-${uid}`;
  const wellGradId = `ap-wax-well-${uid}`;
  const rimGradId = `ap-wax-rim-${uid}`;
  const stampGradId = `ap-wax-stamp-${uid}`;
  const shadowId = `ap-wax-shadow-${uid}`;
  const crackGlowId = `ap-wax-crackglow-${uid}`;
  const clipLeftId = `ap-wax-left-${uid}`;
  const clipRightId = `ap-wax-right-${uid}`;

  const colors =
    variant === 'copper'
      ? {
          hi: '#DF7F5B',
          mid: '#A8462A',
          deep: '#7A2A15',
          edge: '#4D180B',
          wellTop: '#6A2210',
          wellBot: '#B44F31',
          spec: '#F1AF93',
          brassHi: '#F6DFB5',
          brassLo: '#C58A52',
        }
      : {
          hi: '#D4664E',
          mid: '#9E3422',
          deep: '#782215',
          edge: '#4D120A',
          wellTop: '#651B10',
          wellBot: '#A83A26',
          spec: '#E6917B',
          brassHi: '#F3D9AA',
          brassLo: '#C48358',
        };

  const isBroken = state === 'broken';
  const isBreaking = state === 'breaking';
  const isStamping = state === 'stamping';
  const stampOpacity = isBroken ? 0.72 : 1;

  const renderSealBody = () => (
    <>
      {/* Outer organic poured wax puddle */}
      <g filter={`url(#${shadowId})`}>
        <path d={OUTER_WAX_PATH} fill={`url(#${bodyGradId})`} stroke={colors.edge} strokeWidth="0.9" />
      </g>

      {/* Secondary melted cushion contour */}
      <path
        d={RIDGE_WAX_PATH}
        fill="none"
        stroke={colors.spec}
        strokeWidth="1.2"
        strokeOpacity={isBroken ? 0.18 : 0.28}
      />

      {/* Specular wax lip catchlight along top-left perimeter */}
      <path
        d="M 18.5,24.5 C 24.5,14.5 37.5,9.5 52.5,11.2"
        fill="none"
        stroke={colors.spec}
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeOpacity={isBroken ? 0.34 : 0.52}
      />
      <path
        d="M 74.5,79.5 C 67.5,86.2 56.5,89.8 44.5,88.6"
        fill="none"
        stroke={colors.edge}
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeOpacity="0.45"
      />

      {/* Raised outer brass-die lip */}
      <circle cx="50" cy="50" r="33.5" fill="none" stroke={`url(#${rimGradId})`} strokeWidth="3.2" />

      {/* Recessed circular die cavity */}
      <circle cx="50" cy="50" r="30.2" fill={`url(#${wellGradId})`} stroke={colors.edge} strokeWidth="0.95" />

      {/* Inner cavity catchlight arc */}
      <path
        d="M 27.5,70.2 A 30,30 0 0,0 71.2,29.2"
        fill="none"
        stroke={colors.spec}
        strokeWidth="1.1"
        strokeLinecap="round"
        strokeOpacity={isBroken ? 0.26 : 0.45}
      />

      {/* Fine engraved milled bezel dots inside well */}
      <circle
        cx="50"
        cy="50"
        r="26.4"
        fill="none"
        stroke={`url(#${stampGradId})`}
        strokeWidth="0.7"
        strokeDasharray="1.1 2.4"
        opacity={0.72 * stampOpacity}
      />

      {/* Debossed octagram shadow impression (+0.85, +0.95) */}
      <g
        transform="translate(0.85, 0.95)"
        fill="none"
        stroke={colors.edge}
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity={0.65 * stampOpacity}
      >
        <polygon points="50,27 73,50 50,73 27,50" strokeWidth="1.45" />
        <rect x="33.8" y="33.8" width="32.4" height="32.4" strokeWidth="1.15" />
        <circle cx="50" cy="50" r="8.2" strokeWidth="1.05" />
      </g>

      {/* Engraved brass-tinted octagram stamp */}
      <g
        fill="none"
        stroke={`url(#${stampGradId})`}
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity={stampOpacity}
      >
        <polygon points="50,27 73,50 50,73 27,50" strokeWidth="1.4" />
        <rect x="33.8" y="33.8" width="32.4" height="32.4" strokeWidth="1.08" opacity="0.88" />
        <line x1="50" y1="27" x2="50" y2="41.8" strokeWidth="0.7" opacity="0.65" />
        <line x1="50" y1="58.2" x2="50" y2="73" strokeWidth="0.7" opacity="0.65" />
        <line x1="27" y1="50" x2="41.8" y2="50" strokeWidth="0.7" opacity="0.65" />
        <line x1="58.2" y1="50" x2="73" y2="50" strokeWidth="0.7" opacity="0.65" />

        <circle cx="50" cy="50" r="8.2" strokeWidth="1.1" />
        {!monogram && (
          <>
            <polygon points="50,44.5 51.6,48.4 55.5,50 51.6,51.6 50,55.5 48.4,51.6 44.5,50 48.4,48.4" strokeWidth="0.85" />
            <circle cx="50" cy="50" r="1.4" fill={colors.brassHi} stroke="none" />
          </>
        )}
      </g>

      {/* Optional centered Roman / monogram imprint */}
      {monogram && (
        <text
          x="50"
          y="50.5"
          textAnchor="middle"
          dominantBaseline="central"
          fill={colors.brassHi}
          opacity={stampOpacity}
          fontFamily="Cormorant Garamond, Georgia, serif"
          fontWeight="600"
          fontSize={monogram.length > 2 ? '8.6' : '10.4'}
          style={{
            fontVariantNumeric: 'lining-nums tabular-nums',
            fontFeatureSettings: '"lnum" 1, "tnum" 1',
          }}
        >
          {monogram}
        </text>
      )}
    </>
  );

  const rootClasses = [
    'ap-wax-seal',
    `ap-wax-state-${state}`,
    className ?? '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <svg
      viewBox="0 0 100 100"
      width={size}
      height={size}
      className={rootClasses}
      data-wax-state={state}
      overflow={isBreaking ? 'visible' : 'hidden'}
      role={label ? 'img' : undefined}
      aria-hidden={label ? undefined : true}
      aria-label={label}
    >
      <defs>
        <style>{`
          .ap-wax-stamping-body {
            transform-origin: 50px 50px;
            animation: apWaxDiePress 320ms cubic-bezier(0.22, 1, 0.36, 1) both;
          }
          .ap-wax-stamping-ring {
            transform-origin: 50px 50px;
            animation: apWaxStampRing 320ms cubic-bezier(0.22, 1, 0.36, 1) both;
          }
          .ap-wax-half-left {
            transform-origin: 50px 50px;
            animation: apWaxShearLeft 680ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
          }
          .ap-wax-half-right {
            transform-origin: 50px 50px;
            animation: apWaxShearRight 680ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
          }
          .ap-wax-crack-flash {
            animation: apWaxCrackFlash 680ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
          }

          @keyframes apWaxDiePress {
            0% { transform: scale(1.12); opacity: 0.86; }
            55% { transform: scale(0.955); opacity: 1; }
            100% { transform: scale(1); opacity: 1; }
          }
          @keyframes apWaxStampRing {
            0% { transform: scale(0.84); opacity: 0.72; }
            100% { transform: scale(1.18); opacity: 0; }
          }
          @keyframes apWaxShearLeft {
            0% { transform: translate(0px, 0px) rotate(0deg); opacity: 1; }
            16% { transform: translate(-0.8px, -0.4px) rotate(-0.6deg); opacity: 1; }
            72% { transform: translate(-6.5px, -3.5px) rotate(-5.5deg); opacity: 0.82; }
            100% { transform: translate(-7.5px, -4.2px) rotate(-6.2deg); opacity: 0; }
          }
          @keyframes apWaxShearRight {
            0% { transform: translate(0px, 0px) rotate(0deg); opacity: 1; }
            16% { transform: translate(0.8px, 0.4px) rotate(0.6deg); opacity: 1; }
            72% { transform: translate(6.5px, 3.5px) rotate(5.5deg); opacity: 0.82; }
            100% { transform: translate(7.5px, 4.2px) rotate(6.2deg); opacity: 0; }
          }
          @keyframes apWaxCrackFlash {
            0% { opacity: 0; stroke-dashoffset: 100; }
            16% { opacity: 0.96; stroke-dashoffset: 0; }
            44% { opacity: 0.72; stroke-dashoffset: 0; }
            100% { opacity: 0; stroke-dashoffset: 0; }
          }

          @media (prefers-reduced-motion: reduce), print {
            .ap-wax-stamping-body,
            .ap-wax-stamping-ring,
            .ap-wax-half-left,
            .ap-wax-half-right,
            .ap-wax-crack-flash {
              animation: none !important;
            }
          }
        `}</style>

        <filter id={shadowId} x="-18%" y="-14%" width="136%" height="140%">
          <feDropShadow dx="0" dy="3.2" stdDeviation="2.8" floodColor="#180704" floodOpacity="0.48" />
        </filter>

        <filter id={crackGlowId} x="-25%" y="-25%" width="150%" height="150%">
          <feGaussianBlur stdDeviation="1.6" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>

        <clipPath id={clipLeftId}>
          <path d={CLIP_LEFT_HALF} />
        </clipPath>

        <clipPath id={clipRightId}>
          <path d={CLIP_RIGHT_HALF} />
        </clipPath>

        {/* Main molten wax radial shading with upper-left studio light */}
        <radialGradient id={bodyGradId} cx="35%" cy="29%" r="68%" fx="30%" fy="24%">
          <stop offset="0%" stopColor={colors.hi} />
          <stop offset="34%" stopColor={colors.mid} />
          <stop offset="76%" stopColor={colors.deep} />
          <stop offset="100%" stopColor={colors.edge} />
        </radialGradient>

        {/* Recessed stamped well shading */}
        <linearGradient id={wellGradId} x1="20%" y1="16%" x2="82%" y2="86%">
          <stop offset="0%" stopColor={colors.wellTop} />
          <stop offset="52%" stopColor={colors.mid} />
          <stop offset="100%" stopColor={colors.wellBot} />
        </linearGradient>

        {/* Raised collar specular ring */}
        <linearGradient id={rimGradId} x1="18%" y1="14%" x2="84%" y2="86%">
          <stop offset="0%" stopColor={colors.spec} stopOpacity="0.88" />
          <stop offset="45%" stopColor={colors.hi} stopOpacity="0.32" />
          <stop offset="78%" stopColor={colors.edge} stopOpacity="0.48" />
          <stop offset="100%" stopColor={colors.edge} stopOpacity="0.72" />
        </linearGradient>

        {/* Subtle warm brass sheen caught in the stamped octagram */}
        <linearGradient id={stampGradId} x1="15%" y1="15%" x2="85%" y2="85%">
          <stop offset="0%" stopColor={colors.brassHi} stopOpacity="0.88" />
          <stop offset="55%" stopColor={colors.spec} stopOpacity="0.78" />
          <stop offset="100%" stopColor={colors.brassLo} stopOpacity="0.7" />
        </linearGradient>
      </defs>

      {isBreaking ? (
        <>
          <g className="ap-wax-half-left" clipPath={`url(#${clipLeftId})`}>
            {renderSealBody()}
          </g>
          <g className="ap-wax-half-right" clipPath={`url(#${clipRightId})`}>
            {renderSealBody()}
          </g>
          {/* Warm antique-brass hairline crack flash along the jagged fracture seam */}
          <g className="ap-wax-crack-flash" filter={`url(#${crackGlowId})`} fill="none" strokeLinecap="round" strokeLinejoin="round">
            <path d={CRACK_LINE_PATH} pathLength={100} stroke="#360904" strokeWidth="2.4" strokeDasharray="100" />
            <path d={CRACK_LINE_PATH} pathLength={100} stroke="#F0D49B" strokeWidth="1.55" strokeDasharray="100" />
          </g>
        </>
      ) : isBroken ? (
        <>
          {/* Restrained unsealed heirloom wax badge with subtle hairline patina fissure */}
          <g transform="translate(-0.7, -0.35)" clipPath={`url(#${clipLeftId})`}>
            {renderSealBody()}
          </g>
          <g transform="translate(0.7, 0.35)" clipPath={`url(#${clipRightId})`}>
            {renderSealBody()}
          </g>
          <path
            d={CRACK_LINE_PATH}
            fill="none"
            stroke="#3B0C06"
            strokeWidth="1.45"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity="0.78"
          />
          <path
            d={CRACK_LINE_PATH}
            transform="translate(0.9, 0.45)"
            fill="none"
            stroke={colors.spec}
            strokeWidth="0.65"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity="0.45"
          />
        </>
      ) : (
        <>
          {isStamping && (
            <circle
              className="ap-wax-stamping-ring"
              cx="50"
              cy="50"
              r="42"
              fill="none"
              stroke="#F0D49B"
              strokeWidth="1.5"
              opacity="0"
            />
          )}
          <g className={isStamping ? 'ap-wax-stamping-body' : undefined}>
            {renderSealBody()}
          </g>
        </>
      )}
    </svg>
  );
}
