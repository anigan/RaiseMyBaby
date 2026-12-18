export type Sex = 'boy' | 'girl';
export type MilkType = 'breast' | 'formula' | 'both';
export type BreastMethod = 'latching' | 'pumping' | 'both';
export type IntervalFrom = 'start' | 'end';
export type ReminderStyle = 'notification' | 'alarm';

export interface FeedingPlan {
  milkType: MilkType;
  formulaName?: string;
  /** Target volume per feed, stored in millilitres. */
  volumePerFeedMl: number;
  intervalHours: number;
  intervalFrom: IntervalFrom;
  remindersEnabled: boolean;
  reminderStyle: ReminderStyle;
  /** Minutes before the due time to remind. */
  reminderLeadMin: number;
  breastMethod?: BreastMethod;
  pumpRemindersEnabled: boolean;
  pumpIntervalHours: number;
  topUpCalcEnabled: boolean;
  /** Estimated milk transferred per minute of latching (ml/min) used when no test-weigh is done. */
  latchRateMlPerMin: number;
}

export interface PlanChange {
  /** ISO datetime the plan took effect. */
  date: string;
  milkType: MilkType;
  formulaName?: string;
  volumePerFeedMl: number;
  intervalHours: number;
  intervalFrom: IntervalFrom;
}

export interface Baby {
  id: string;
  name: string;
  sex: Sex;
  /** ISO date (yyyy-mm-dd) */
  birthDate: string;
  gestationWeeks: number;
  gestationDays: number;
  birthWeightKg?: number;
  birthLengthCm?: number;
  birthHeadCm?: number;
  avatar: string;
  color: string;
  feeding: FeedingPlan;
  /** Oldest first; the last entry mirrors the current plan. */
  planHistory?: PlanChange[];
  /** Remind to review the feeding plan every N weeks (0 = off). */
  planReviewWeeks?: number;
  planReviewedAt?: string;
  vaccineScheduleId?: string;
  /** Developmental milestones ticked off: milestone key -> date (yyyy-mm-dd) first noticed. */
  milestonesAchieved?: Record<string, string>;
  createdAt: string;
}

export type FeedKind = 'bottle' | 'latch';
export type Side = 'left' | 'right' | 'both';

export interface FeedLog {
  id: string;
  babyId: string;
  kind: FeedKind;
  start: string;
  end?: string;
  breastMilkMl?: number;
  formulaMl?: number;
  side?: Side;
  /** For latching: estimated or test-weighed transfer in ml. */
  latchTransferMl?: number;
  latchTransferMethod?: 'weighed' | 'estimated';
  note?: string;
}

export interface PumpLog {
  id: string;
  babyId: string;
  time: string;
  durationMin?: number;
  leftMl?: number;
  rightMl?: number;
  note?: string;
}

export type PoopColor = 'black' | 'green' | 'yellow' | 'brown' | 'orange' | 'red' | 'white';
export type PoopTexture = 'runny' | 'seedy' | 'soft' | 'formed' | 'hard' | 'mucousy';

export interface DiaperLog {
  id: string;
  babyId: string;
  time: string;
  wet: boolean;
  poop: boolean;
  poopColor?: PoopColor;
  poopTexture?: PoopTexture;
  photoUri?: string;
  note?: string;
}

export interface GrowthLog {
  id: string;
  babyId: string;
  date: string;
  weightKg?: number;
  lengthCm?: number;
  headCm?: number;
}

export type AppointmentKind = 'vaccine' | 'checkup';

export interface Vaccine {
  id: string;
  babyId: string;
  /** Missing = 'vaccine' (entries saved before well-child visits existed). */
  kind?: AppointmentKind;
  name: string;
  /** ISO datetime of the appointment */
  due: string;
  done: boolean;
  doneDate?: string;
  notes?: string;
  source: 'manual' | 'prescription' | 'schedule';
  /** `${scheduleId}:${doseKey}` for entries generated from a bundled schedule. */
  scheduleKey?: string;
  notificationIds?: string[];
  calendarEventId?: string;
  alarmSet?: boolean;
}

export type VolumeUnit = 'ml' | 'oz';
export type WeightUnit = 'kg' | 'lb';
export type LengthUnit = 'cm' | 'in';

export interface Units {
  volume: VolumeUnit;
  weight: WeightUnit;
  length: LengthUnit;
}

export interface Settings {
  units: Units;
  activeBabyId?: string;
  /** Device-local: id of the RaiseMyBaby calendar on this phone. Never synced. */
  calendarId?: string;
  onboarded: boolean;
  disclaimerAccepted: boolean;
}

export interface AppData {
  babies: Baby[];
  feeds: FeedLog[];
  pumps: PumpLog[];
  diapers: DiaperLog[];
  growth: GrowthLog[];
  vaccines: Vaccine[];
  settings: Settings;
}
