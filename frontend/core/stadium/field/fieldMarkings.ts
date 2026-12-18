import {
  CORNER_POSTS,
  FIELD_BOUNDARIES,
  FIELD_GEOMETRY,
  GOAL_STRUCTURES,
  MEDIA_RESTRAINING_LINES,
  SCRUM_MARKING_REQUIREMENTS,
  TRANSVERSE_MARKINGS,
} from './fieldGeometry';

export const FIELD_MARKINGS = {
  transverse: TRANSVERSE_MARKINGS,
  boundaries: FIELD_BOUNDARIES,
  mediaRestrainingLines: MEDIA_RESTRAINING_LINES,
  scrumRequirements: SCRUM_MARKING_REQUIREMENTS,
  cornerPosts: CORNER_POSTS,
  goalStructures: GOAL_STRUCTURES,
} as const;

export const FIELD_LABELS = {
  mainField: {
    startY: FIELD_GEOMETRY.firstGoalLineY,
    endY: FIELD_GEOMETRY.oppositeGoalLineY,
    length: FIELD_GEOMETRY.mainLength,
  },
  firstInGoal: {
    startY: FIELD_GEOMETRY.firstDeadBallY,
    endY: FIELD_GEOMETRY.firstGoalLineY,
    depth: FIELD_GEOMETRY.inGoalDepth,
  },
  secondInGoal: {
    startY: FIELD_GEOMETRY.oppositeGoalLineY,
    endY: FIELD_GEOMETRY.oppositeDeadBallY,
    depth: FIELD_GEOMETRY.inGoalDepth,
  },
} as const;
