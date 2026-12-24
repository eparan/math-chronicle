export type EntityType = 'individual' | 'civilization';

export type EraId =
  | 'ancient-civilizations'
  | 'classical-greece'
  | 'medieval-global'
  | 'renaissance'
  | 'seventeenth-century'
  | 'eighteenth-century'
  | 'nineteenth-century'
  | 'twentieth-century';

export type MathField =
  | 'geometry'
  | 'algebra'
  | 'analysis'
  | 'number-theory'
  | 'probability'
  | 'logic'
  | 'topology';

export type ScaleMode = 'adaptive' | 'proportional';
export type ViewMode = 'timeline' | 'list';
export type ThemeMode = 'light' | 'dark';

export interface Achievement {
  id: string;
  /** 음수는 기원전 (예: -1800 = 기원전 1800년) */
  year: number;
  /** 기간형 업적의 종료 연도 (선택) */
  yearEnd?: number;
  /** 화면 표기용 연도 문자열 */
  yearDisplay: string;
  /** 추정 연대 여부 */
  isApproximate?: boolean;
  /** 업적 제목 */
  title: string;
  /** 대표 저서 또는 사료 */
  work?: string;
  /** 핵심 내용 해설 */
  summary: string;
  /** 선택적 KaTeX LaTeX 수식 */
  formula?: string;
  /** 관련 수학 분야 */
  fields: MathField[];
}

export interface MathEntity {
  id: string;
  nameKo: string;
  nameOriginal: string;
  type: EntityType;
  era: EraId;
  region: string;
  /** 출생년 또는 문명·학파 시작 연도 (음수=기원전) */
  startYear: number;
  /** 사망년 또는 문명·학파 종료 연도 */
  endYear: number;
  isLiving?: boolean;
  startApproximate?: boolean;
  endApproximate?: boolean;
  periodDisplay: string;
  tagline: string;
  bio: string;
  imageUrl?: string;
  fields: MathField[];
  references: string[];
  /** 반드시 시간순(year 오름차순)으로 정렬된 주요 업적 */
  achievements: Achievement[];
}

export interface EraMeta {
  id: EraId;
  labelKo: string;
  shortLabel: string;
  periodDisplay: string;
  startYear: number;
  endYear: number;
  colorLight: string;
  colorDark: string;
  description: string;
}

export interface FieldMeta {
  id: MathField;
  labelKo: string;
  shortLabel: string;
}
