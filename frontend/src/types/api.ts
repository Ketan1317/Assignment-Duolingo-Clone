export type ExerciseType =
  | "multiple_choice"
  | "word_bank"
  | "match_pairs"
  | "fill_in_blank"
  | "type_answer";

export interface UserSummary {
  id: number;
  username: string;
  display_name: string;
  avatar_color: string;
  total_xp: number;
  weekly_xp: number;
  daily_xp_goal: 10 | 20 | 30 | 50;
  daily_xp_earned: number;
  daily_goal_met: boolean;
  daily_lessons_completed: number;
  daily_best_accuracy: number;
  current_streak: number;
  longest_streak: number;
  last_activity_date: string | null;
  hearts: number;
  max_hearts: number;
  next_heart_at: string | null;
  gems: number;
  league_name: string;
  timezone: string;
  sound_enabled: boolean;
}

export interface LessonNode {
  id: number;
  skill_id: number;
  order_index: number;
  global_order: number;
  title: string;
  lesson_type: "standard" | "chest" | "legendary";
  xp_reward: number;
  status: "locked" | "available" | "completed";
  best_accuracy: number;
  crown_level: number;
}

export interface SkillPath {
  id: number;
  order_index: number;
  title: string;
  icon_name: string;
  guidebook_tip: string | null;
  completed_lessons: number;
  total_lessons: number;
  progress_percent: number;
  crown_level: number;
  lessons: LessonNode[];
}

export interface UnitPath {
  id: number;
  order_index: number;
  title: string;
  subtitle: string;
  theme_color: string;
  shadow_color: string;
  completed_lessons: number;
  total_lessons: number;
  progress_percent: number;
  skills: SkillPath[];
}

export interface LearningPathResponse {
  course_id: number;
  course_code: string;
  course_title: string;
  flag_code: string;
  units: UnitPath[];
}

export interface ExerciseOption {
  id: number;
  order_index: number;
  text: string;
  side?: "left" | "right" | null;
  icon_hint?: string | null;
}

export interface Exercise {
  id: number;
  order_index: number;
  exercise_type: ExerciseType;
  prompt_instruction: string;
  prompt_text: string;
  prompt_audio_text?: string | null;
  hint_text?: string | null;
  options: ExerciseOption[];
}

export interface LessonStartResponse {
  session_id: string;
  lesson_id: number;
  lesson_title: string;
  is_practice_mode: boolean;
  time_limit_seconds?: number | null;
  hearts: number;
  max_hearts: number;
  exercises: Exercise[];
}

export interface SessionResumeResponse extends LessonStartResponse {
  status: "in_progress" | "completed" | "failed" | "abandoned";
  completed_exercise_ids: number[];
  correct_count: number;
  incorrect_count: number;
}

export type AnswerPayload =
  | { option_id: number }
  | { option_ids: number[] }
  | { pairs: Array<{ left_id: number; right_id: number }>; had_mistakes?: boolean }
  | { text: string };

export interface AnswerResponse {
  is_correct: boolean;
  correct_display: string;
  feedback_message: string;
  hearts_remaining: number;
  session_status: "in_progress" | "completed" | "failed" | "abandoned";
}

export interface CompleteLessonResponse {
  session_id: string;
  xp_earned: number;
  perfect_bonus: number;
  total_xp: number;
  weekly_xp: number;
  daily_xp_earned: number;
  daily_xp_goal: number;
  daily_goal_met: boolean;
  accuracy_percent: number;
  streak_incremented: boolean;
  new_streak: number;
  hearts_restored: number;
  hearts: number;
  unlocked_lesson_id: number | null;
  newly_unlocked_achievements: string[];
}

export interface LeaderboardEntry {
  rank: number;
  user_id: number;
  username: string;
  display_name: string;
  avatar_color: string;
  weekly_xp: number;
  current_streak: number;
  is_current_user: boolean;
  zone: "promotion" | "safe" | "demotion";
}

export interface LeaderboardResponse {
  league_name: string;
  resets_in_days: number;
  entries: LeaderboardEntry[];
}

export interface DailyHistoryPoint {
  activity_date: string;
  xp_earned: number;
  lessons_completed: number;
  goal_met: boolean;
}

export interface AchievementItem {
  code: string;
  title: string;
  description: string;
  category: string;
  target_value: number;
  progress_value: number;
  badge_color: string;
  unlocked: boolean;
  unlocked_at: string | null;
}

export interface ProfileResponse {
  user: UserSummary;
  lessons_completed: number;
  total_lessons: number;
  weekly_history: DailyHistoryPoint[];
  achievements: AchievementItem[];
}
