import {
  CORNER_POSTS,
  GOAL_STRUCTURES,
  MEDIA_RESTRAINING_LINES,
  TRANSVERSE_MARKINGS,
} from './fieldGeometry';
import { getFieldValidationSummary } from './fieldValidation';

export default function PlayingFieldModel() {
  const validation = getFieldValidationSummary();

  return (
    <section className="playing-field-model" aria-label="Scaled NRL playing field model">
      <div className="playing-field-model-heading">
        <div>
          <span className="eyebrow">MASTER FIELD GEOMETRY</span>
          <h4>116 m × 68 m playing surface</h4>
          <p>Scaled top-down technical representation. Main field: 100 m between goal lines, plus two 8 m in-goals.</p>
        </div>
        <span className="field-model-status">GEOMETRY CHECK {validation.passed}/{validation.total}</span>
      </div>

      <div className="playing-field-canvas">
        <svg viewBox="-2 0 72 116" role="img" aria-labelledby="field-model-title field-model-description">
          <title id="field-model-title">DFM NRL playing field construction model</title>
          <desc id="field-model-description">A proportionally scaled 68 metre wide by 116 metre long rugby league field, with 100 metre main field, two 8 metre in-goals, two goal structures and four corner posts.</desc>
          <defs>
            <pattern id="field-grass" width="4" height="4" patternUnits="userSpaceOnUse">
              <rect width="4" height="4" fill="#245b32" />
              <path d="M0 0H4" stroke="#2b6639" strokeWidth=".45" />
            </pattern>
          </defs>
          <rect x="0" y="0" width="68" height="116" fill="url(#field-grass)" />
          <rect x="0" y="0" width="68" height="8" fill="#1d512b" />
          <rect x="0" y="108" width="68" height="8" fill="#1d512b" />
          {MEDIA_RESTRAINING_LINES.map(line => (
            <line key={line.x} x1={line.x} y1="0" x2={line.x} y2="116" className="field-media-line" />
          ))}
          <rect x=".35" y=".35" width="67.3" height="115.3" fill="none" stroke="#fff" strokeWidth=".3" />
          <line x1="0" y1="8" x2="68" y2="8" className="field-goal-line" />
          <line x1="0" y1="108" x2="68" y2="108" className="field-goal-line" />
          <line x1="0" y1="0" x2="68" y2="0" className="field-boundary-line" />
          <line x1="0" y1="116" x2="68" y2="116" className="field-boundary-line" />
          <line x1="0" y1="0" x2="0" y2="116" className="field-boundary-line" />
          <line x1="68" y1="0" x2="68" y2="116" className="field-boundary-line" />
          {TRANSVERSE_MARKINGS.map(mark => (
            <g key={mark.y}>
              <line x1="0" y1={mark.y} x2="68" y2={mark.y} className={mark.colour === 'red' ? 'field-distance-line red' : 'field-distance-line'} />
              <text x="3.1" y={mark.y - .65} className="field-distance-number" transform={'rotate(-90 3.1 ' + (mark.y - .65) + ')'}>{mark.distance}</text>
              <text x="64.9" y={mark.y - .65} className="field-distance-number" transform={'rotate(90 64.9 ' + (mark.y - .65) + ')'}>{mark.distance}</text>
              {mark.distance !== 50 && (
                <g className="field-distance-arrow">
                  <path d={mark.y < FIELD_GEOMETRY.halfwayY
                    ? 'M34 ' + (mark.y - 1.25) + ' l-.65 .8 h1.3 z'
                    : 'M34 ' + (mark.y + 1.25) + ' l-.65 -.8 h1.3 z'} />
                </g>
              )}
            </g>
          ))}
          <text x="34" y="4.7" textAnchor="middle" className="field-in-goal-label">IN-GOAL · 8 m</text>
          <text x="34" y="112.8" textAnchor="middle" className="field-in-goal-label">IN-GOAL · 8 m</text>
          {GOAL_STRUCTURES.map(goal => (
            <g key={goal.id} className="field-goal-structure">
              <line x1={goal.leftUprightX} y1={goal.goalLineY} x2={goal.rightUprightX} y2={goal.goalLineY} className="field-goal-crossbar-plan" />
              <circle cx={goal.leftUprightX} cy={goal.goalLineY} r=".48" />
              <circle cx={goal.rightUprightX} cy={goal.goalLineY} r=".48" />
            </g>
          ))}
          {CORNER_POSTS.map(point => (
            <rect key={point.x + '-' + point.y} x={point.x - .55} y={point.y - .55} width="1.1" height="1.1" rx=".2" className="field-corner-post" />
          ))}
          <text x="34" y="57.1" textAnchor="middle" className="field-halfway-label">HALFWAY</text>
        </svg>
      </div>

      <div className="field-model-legend">
        <span><i className="white" /> White principal markings</span>
        <span><i className="red" /> Red 20 m / 40 m markings</span>
        <span><i className="media" /> Media restraining lines</span>
      </div>
      <div className="field-model-validation">
        <b>{validation.passed} of {validation.total} geometry checks passed</b>
        <span>Regulatory approval: Not assessed</span>
      </div>
      <small className="field-model-footnote">Visual model uses the DFM master dimensions. Goal-post heights are vertical (Z-axis) values and cannot be validated from this top-down projection alone.</small>
    </section>
  );
}
