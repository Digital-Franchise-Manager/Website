export const FIELD_GEOMETRY = {
  units: 'metres',
  width: 68,
  mainLength: 100,
  inGoalDepth: 8,
  totalLength: 116,
  area: 7888,
  centreX: 34,
  leftTouchlineX: 0,
  rightTouchlineX: 68,
  firstDeadBallY: 0,
  firstGoalLineY: 8,
  halfwayY: 58,
  oppositeGoalLineY: 108,
  oppositeDeadBallY: 116,
  mediaLineOffset: 1.5,
} as const;

export type FieldPoint = Readonly<{ x: number; y: number }>;

export type GoalStructure = Readonly<{
  id: 'north' | 'south';
  goalLineY: number;
  leftUprightX: number;
  rightUprightX: number;
  uprightHeight: number;
  uprightSpacing: number;
  crossbarHeight: number;
  recommendedPaddingHeight: number;
}>;

export const TRANSVERSE_MARKINGS = [
  { label: '10 m', y: 18, distance: 10, colour: 'white' },
  { label: '20 m', y: 28, distance: 20, colour: 'red' },
  { label: '30 m', y: 38, distance: 30, colour: 'white' },
  { label: '40 m', y: 48, distance: 40, colour: 'red' },
  { label: '50 m', y: 58, distance: 50, colour: 'white' },
  { label: '40 m', y: 68, distance: 40, colour: 'red' },
  { label: '30 m', y: 78, distance: 30, colour: 'white' },
  { label: '20 m', y: 88, distance: 20, colour: 'red' },
  { label: '10 m', y: 98, distance: 10, colour: 'white' },
] as const;

export const GOAL_STRUCTURES: readonly GoalStructure[] = [
  {
    id: 'north',
    goalLineY: 8,
    leftUprightX: 31.25,
    rightUprightX: 36.75,
    uprightHeight: 16,
    uprightSpacing: 5.5,
    crossbarHeight: 3,
    recommendedPaddingHeight: 2,
  },
  {
    id: 'south',
    goalLineY: 108,
    leftUprightX: 31.25,
    rightUprightX: 36.75,
    uprightHeight: 16,
    uprightSpacing: 5.5,
    crossbarHeight: 3,
    recommendedPaddingHeight: 2,
  },
] as const;

export type CornerPost = Readonly<FieldPoint & { height: 1.25; rigid: false }>;

export const CORNER_POSTS: readonly CornerPost[] = [
  { x: 0, y: 8, height: 1.25, rigid: false },
  { x: 68, y: 8, height: 1.25, rigid: false },
  { x: 0, y: 108, height: 1.25, rigid: false },
  { x: 68, y: 108, height: 1.25, rigid: false },
] as const;

export const MEDIA_RESTRAINING_LINES = [
  { x: -1.5, offset: 1.5, colour: 'red', width: 0.1 },
  { x: 69.5, offset: 1.5, colour: 'red', width: 0.1 },
] as const;

// The DFM prompt requires scrum marks 10 m and 20 m from each touchline.
// Their exact geometry and longitudinal placement are intentionally not
// fabricated; those values must be taken from the applicable official diagram.
export const SCRUM_MARKING_REQUIREMENTS = {
  offsetsFromEachTouchline: [10, 20],
  colour: 'white',
  width: 0.1,
  geometryStatus: 'official-diagram-required',
} as const;

export const FIELD_BOUNDARIES = {
  touchlines: [0, 68] as const,
  goalLines: [8, 108] as const,
  deadBallLines: [0, 116] as const,
  principalLineWidth: 0.15,
} as const;
