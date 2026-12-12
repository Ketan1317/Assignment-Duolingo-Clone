import { z } from "zod";

import {
  LearningPathResponseSchema,
  LessonNodeSchema,
  SkillPathSchema,
  UnitPathSchema,
} from "./schemas";

export type LessonNode = z.infer<typeof LessonNodeSchema>;
export type SkillPath = z.infer<typeof SkillPathSchema>;
export type UnitPath = z.infer<typeof UnitPathSchema>;
export type LearningPathResponse = z.infer<typeof LearningPathResponseSchema>;
