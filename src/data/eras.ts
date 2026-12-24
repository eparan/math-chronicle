import { EraMeta, FieldMeta } from '../types/chronicle';

export const ERAS: EraMeta[] = [
  {
    id: 'ancient-civilizations',
    labelKo: '고대 문명의 수학',
    shortLabel: '고대 문명',
    periodDisplay: 'BC 3000 – AD 900경',
    startYear: -3000,
    endYear: -600,
    colorLight: '#B45309',
    colorDark: '#F59E0B',
    description:
      '이집트, 바빌로니아, 고대 인도·중국·마야 문명이 측량·천문·교역을 위해 기수법, 방정식, 기하학적 계산 체계를 일군 시대',
  },
  {
    id: 'classical-greece',
    labelKo: '고대 그리스·헬레니즘',
    shortLabel: '그리스',
    periodDisplay: 'BC 624 – AD 415',
    startYear: -624,
    endYear: 420,
    colorLight: '#1D4ED8',
    colorDark: '#60A5FA',
    description:
      '연역적 증명과 공리 체계를 확립하며 수학을 순수 논증 학문으로 격상시킨 고전·헬레니즘 시대',
  },
  {
    id: 'medieval-global',
    labelKo: '중세 인도·중국·이슬람·유럽',
    shortLabel: '중세 세계',
    periodDisplay: '225 – 1425',
    startYear: 225,
    endYear: 1450,
    colorLight: '#047857',
    colorDark: '#34D399',
    description:
      '0과 십진 위치기수법의 완성, 대수학(al-jabr)의 독립, 무한급수의 선구적 발견이 아시아와 이슬람권, 유럽으로 전파된 시대',
  },
  {
    id: 'renaissance',
    labelKo: '르네상스 & 근대 초',
    shortLabel: '르네상스',
    periodDisplay: '1500 – 1620',
    startYear: 1500,
    endYear: 1620,
    colorLight: '#C2410C',
    colorDark: '#FB923C',
    description:
      '삼·사차방정식의 해법과 복소수의 등장, 기호 대수학과 로그의 발명으로 근대 계산 혁명이 열린 시대',
  },
  {
    id: 'seventeenth-century',
    labelKo: '17세기 — 해석기하·미적분·확률',
    shortLabel: '17세기',
    periodDisplay: '1596 – 1727',
    startYear: 1596,
    endYear: 1730,
    colorLight: '#BE123C',
    colorDark: '#FB7185',
    description:
      '좌표기하학, 확률론, 그리고 뉴턴과 라이프니츠의 미적분학 발명이 동시다발적으로 폭발한 과학혁명기',
  },
  {
    id: 'eighteenth-century',
    labelKo: '18세기 — 해석학의 확장',
    shortLabel: '18세기',
    periodDisplay: '1707 – 1833',
    startYear: 1707,
    endYear: 1835,
    colorLight: '#0F766E',
    colorDark: '#2DD4BF',
    description:
      '오일러와 프랑스 학파가 미적분학을 해석학·변분법·해석역학·푸리에 해석으로 거대하게 확장한 계몽 시대',
  },
  {
    id: 'nineteenth-century',
    labelKo: '19세기 — 현대수학의 황금기',
    shortLabel: '19세기',
    periodDisplay: '1777 – 1943',
    startYear: 1777,
    endYear: 1945,
    colorLight: '#4338CA',
    colorDark: '#818CF8',
    description:
      '비유클리드 기하학, 군론과 추상대수, 해석학의 엄밀화, 집합론과 위상수학이 탄생하며 현대수학의 토대가 놓인 시대',
  },
  {
    id: 'twentieth-century',
    labelKo: '20세기~ — 기초론과 현대 구조',
    shortLabel: '20세기~',
    periodDisplay: '1882 – 현재',
    startYear: 1882,
    endYear: 2026,
    colorLight: '#6D28D9',
    colorDark: '#C084FC',
    description:
      '불완전성 정리, 계산이론과 정보이론, 현대 대수기하학, 그리고 페르마의 마지막 정리 증명까지 이어진 현대 수학',
  },
];

export const ERA_MAP = new Map<string, EraMeta>(ERAS.map((e) => [e.id, e]));

export const MATH_FIELDS: FieldMeta[] = [
  { id: 'geometry', labelKo: '기하학', shortLabel: '기하' },
  { id: 'algebra', labelKo: '대수학', shortLabel: '대수' },
  { id: 'analysis', labelKo: '해석학·미적분', shortLabel: '해석' },
  { id: 'number-theory', labelKo: '정수론', shortLabel: '정수' },
  { id: 'probability', labelKo: '확률·통계', shortLabel: '확률' },
  { id: 'logic', labelKo: '논리·집합·계산', shortLabel: '논리·계산' },
  { id: 'topology', labelKo: '위상·현대구조', shortLabel: '위상·구조' },
];

export const FIELD_MAP = new Map<string, FieldMeta>(MATH_FIELDS.map((f) => [f.id, f]));
