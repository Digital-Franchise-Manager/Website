import {
  CORNER_POSTS,
  FIELD_BOUNDARIES,
  FIELD_GEOMETRY,
  GOAL_STRUCTURES,
  MEDIA_RESTRAINING_LINES,
  TRANSVERSE_MARKINGS,
} from './fieldGeometry';

export type ValidationCheck = Readonly<{
  id: string;
  label: string;
  passed: boolean;
  expected: string;
  actual: string;
}>;

const closeTo = (actual: number, expected: number) => Math.abs(actual - expected) < 0.000001;

export function validateFieldGeometry(): ValidationCheck[] {
  const g = FIELD_GEOMETRY;
  const checks: ValidationCheck[] = [
    {
      id: 'main-length',
      label: 'Main field length is 100 m',
      passed: closeTo(g.oppositeGoalLineY - g.firstGoalLineY, g.mainLength),
      expected: '100 m between goal lines',
      actual: String(g.oppositeGoalLineY - g.firstGoalLineY) + ' m',
    },
    {
      id: 'width',
      label: 'Playing width is 68 m',
      passed: closeTo(g.rightTouchlineX - g.leftTouchlineX, g.width),
      expected: '68 m between touchlines',
      actual: String(g.rightTouchlineX - g.leftTouchlineX) + ' m',
    },
    {
      id: 'first-in-goal',
      label: 'First in-goal depth is 8 m',
      passed: closeTo(g.firstGoalLineY - g.firstDeadBallY, g.inGoalDepth),
      expected: '8 m',
      actual: String(g.firstGoalLineY - g.firstDeadBallY) + ' m',
    },
    {
      id: 'second-in-goal',
      label: 'Second in-goal depth is 8 m',
      passed: closeTo(g.oppositeDeadBallY - g.oppositeGoalLineY, g.inGoalDepth),
      expected: '8 m',
      actual: String(g.oppositeDeadBallY - g.oppositeGoalLineY) + ' m',
    },
    {
      id: 'total-length',
      label: 'Total playing surface length is 116 m',
      passed: closeTo(g.oppositeDeadBallY - g.firstDeadBallY, g.totalLength),
      expected: '116 m',
      actual: String(g.oppositeDeadBallY - g.firstDeadBallY) + ' m',
    },
    {
      id: 'area',
      label: 'Playing surface area is 7,888 m²',
      passed: closeTo(g.width * g.totalLength, g.area),
      expected: '7,888 m²',
      actual: String(g.width * g.totalLength) + ' m²',
    },
    {
      id: 'halfway',
      label: 'Halfway line divides the main field into equal halves',
      passed: closeTo(g.halfwayY - g.firstGoalLineY, 50) && closeTo(g.oppositeGoalLineY - g.halfwayY, 50),
      expected: '50 m on each side',
      actual: String(g.halfwayY - g.firstGoalLineY) + ' m / ' + String(g.oppositeGoalLineY - g.halfwayY) + ' m',
    },
    {
      id: 'transverse-count',
      label: 'Nine transverse distance markings are defined',
      passed: TRANSVERSE_MARKINGS.length === 9 && TRANSVERSE_MARKINGS.map(mark => mark.y).join(',') === '18,28,38,48,58,68,78,88,98',
      expected: '9 markings at Y=[18,28,38,48,58,68,78,88,98]',
      actual: TRANSVERSE_MARKINGS.length + ' markings at Y=[' + TRANSVERSE_MARKINGS.map(mark => mark.y).join(',') + ']',
    },
    {
      id: 'red-distance-markings',
      label: 'Both 20 m and 40 m markings are red',
      passed: TRANSVERSE_MARKINGS.filter(mark => mark.distance === 20 || mark.distance === 40).every(mark => mark.colour === 'red'),
      expected: '20 m and 40 m lines red in both halves',
      actual: TRANSVERSE_MARKINGS.filter(mark => mark.distance === 20 || mark.distance === 40).map(mark => mark.distance + ' m at Y=' + mark.y + ': ' + mark.colour).join('; '),
    },
    {
      id: 'principal-line-width',
      label: 'Principal field markings are 0.15 m wide',
      passed: closeTo(FIELD_BOUNDARIES.principalLineWidth, 0.15),
      expected: '0.15 m',
      actual: String(FIELD_BOUNDARIES.principalLineWidth) + ' m',
    },
    {
      id: 'goal-lines',
      label: 'Exactly two goal lines are positioned at Y=8 and Y=108',
      passed: FIELD_BOUNDARIES.goalLines.length === 2 && FIELD_BOUNDARIES.goalLines[0] === 8 && FIELD_BOUNDARIES.goalLines[1] === 108,
      expected: '[8, 108]',
      actual: JSON.stringify(FIELD_BOUNDARIES.goalLines),
    },
    {
      id: 'dead-ball-lines',
      label: 'Exactly two dead-ball lines are positioned at Y=0 and Y=116',
      passed: FIELD_BOUNDARIES.deadBallLines.length === 2 && FIELD_BOUNDARIES.deadBallLines[0] === 0 && FIELD_BOUNDARIES.deadBallLines[1] === 116,
      expected: '[0, 116]',
      actual: JSON.stringify(FIELD_BOUNDARIES.deadBallLines),
    },
    {
      id: 'goal-structures-count',
      label: 'Exactly two goal structures are defined',
      passed: GOAL_STRUCTURES.length === 2,
      expected: '2',
      actual: String(GOAL_STRUCTURES.length),
    },
    {
      id: 'goal-structure-centres',
      label: 'Both goal structures are centred on the field',
      passed: GOAL_STRUCTURES.every(goal => closeTo((goal.leftUprightX + goal.rightUprightX) / 2, g.centreX)),
      expected: 'Upright midpoint X=34',
      actual: GOAL_STRUCTURES.map(goal => String((goal.leftUprightX + goal.rightUprightX) / 2)).join(', '),
    },
    {
      id: 'upright-spacing',
      label: 'Goal upright spacing is 5.5 m',
      passed: GOAL_STRUCTURES.every(goal => closeTo(goal.rightUprightX - goal.leftUprightX, 5.5) && closeTo(goal.uprightSpacing, 5.5)),
      expected: '5.5 m',
      actual: GOAL_STRUCTURES.map(goal => String(goal.rightUprightX - goal.leftUprightX) + ' m').join(', '),
    },
    {
      id: 'upright-height',
      label: 'Goal upright height is 16 m',
      passed: GOAL_STRUCTURES.every(goal => closeTo(goal.uprightHeight, 16)),
      expected: '16 m',
      actual: GOAL_STRUCTURES.map(goal => String(goal.uprightHeight) + ' m').join(', '),
    },
    {
      id: 'crossbar-height',
      label: 'Goal crossbar height is 3 m',
      passed: GOAL_STRUCTURES.every(goal => closeTo(goal.crossbarHeight, 3)),
      expected: '3 m',
      actual: GOAL_STRUCTURES.map(goal => String(goal.crossbarHeight) + ' m').join(', '),
    },
    {
      id: 'goal-line-position',
      label: 'Goal structures are positioned on their goal lines',
      passed: GOAL_STRUCTURES.every(goal => FIELD_BOUNDARIES.goalLines.some(line => line === goal.goalLineY)),
      expected: 'Y=8 and Y=108',
      actual: GOAL_STRUCTURES.map(goal => String(goal.goalLineY)).join(', '),
    },
    {
      id: 'upright-padding',
      label: 'Recommended upright padding is 2 m',
      passed: GOAL_STRUCTURES.every(goal => closeTo(goal.recommendedPaddingHeight, 2)),
      expected: '2 m',
      actual: GOAL_STRUCTURES.map(goal => String(goal.recommendedPaddingHeight) + ' m').join(', '),
    },
    {
      id: 'corner-post-count',
      label: 'Exactly four corner posts are defined',
      passed: CORNER_POSTS.length === 4,
      expected: '4',
      actual: String(CORNER_POSTS.length),
    },
    {
      id: 'corner-post-position',
      label: 'Corner posts occupy goal-line/touchline intersections',
      passed: CORNER_POSTS.every(point => [0, 68].includes(point.x) && [8, 108].includes(point.y)),
      expected: 'X in [0,68], Y in [8,108]',
      actual: CORNER_POSTS.map(point => '(' + point.x + ',' + point.y + ')').join('; '),
    },
    {
      id: 'corner-post-specification',
      label: 'Corner posts are non-rigid and at least 1.25 m high',
      passed: CORNER_POSTS.every(post => post.rigid === false && post.height >= 1.25),
      expected: 'non-rigid; height >= 1.25 m',
      actual: CORNER_POSTS.map(post => (post.rigid ? 'rigid' : 'non-rigid') + ', ' + post.height + ' m').join('; '),
    },
    {
      id: 'media-line-width',
      label: 'Media restraining lines are 0.10 m wide',
      passed: MEDIA_RESTRAINING_LINES.every(line => closeTo(line.width, 0.1)),
      expected: '0.10 m',
      actual: MEDIA_RESTRAINING_LINES.map(line => String(line.width) + ' m').join(', '),
    },
    {
      id: 'media-offset',
      label: 'Media restraining lines are 1.5 m outside both touchlines',
      passed: MEDIA_RESTRAINING_LINES.length === 2 && closeTo(MEDIA_RESTRAINING_LINES[0].x, -1.5) && closeTo(MEDIA_RESTRAINING_LINES[1].x, 69.5),
      expected: 'X=-1.5 and X=69.5',
      actual: MEDIA_RESTRAINING_LINES.map(line => 'X=' + line.x).join(', '),
    },
  ];

  return checks;
}

export function getFieldValidationSummary() {
  const checks = validateFieldGeometry();
  const passed = checks.filter(check => check.passed).length;
  return {
    passed,
    failed: checks.length - passed,
    total: checks.length,
    checks,
    regulatoryStatus: 'not-assessed' as const,
    blockers: [
      'Current applicable NRL ground-marking diagram has not been verified.',
      'Scrum-marking geometry and exact placements require the official diagram.',
      'Numbering, arrow and television-camera orientation require diagram confirmation.',
      'Venue-specific run-off and current competition requirements require review.',
    ],
  };
}
