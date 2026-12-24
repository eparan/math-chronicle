export interface PortraitMeta {
  url: string;
  caption?: string;
  source: string;
}

/**
 * Wikimedia Commons / Wikipedia 공개 도메인 및 CC 라이선스 초상화·역사 사료
 * (외부 요청 제한 없이 빠르게 로드되도록 public/portraits/ 정적 에셋으로 번들)
 */
export const PORTRAIT_MAP: Record<string, PortraitMeta> = {
  'abel': {
    url: '/portraits/abel.jpg',
    source: 'Wikimedia Commons',
  },
  'al-khwarizmi': {
    url: '/portraits/al-khwarizmi.jpg',
    source: 'Wikimedia Commons',
  },
  'ancient-chinese': {
    url: '/portraits/ancient-chinese.jpg',
    caption: '《구장산술》 고판본 도해',
    source: 'Wikimedia Commons',
  },
  'ancient-egyptians': {
    url: '/portraits/ancient-egyptians.jpg',
    caption: '린드 수학 파피루스 (Rhind Mathematical Papyrus)',
    source: 'Wikimedia Commons',
  },
  'ancient-indians': {
    url: '/portraits/ancient-indians.jpg',
    caption: '고대 인도 바크샬리 사본 (Bakhshali Manuscript)',
    source: 'Wikimedia Commons',
  },
  'apollonius': {
    url: '/portraits/apollonius.jpg',
    source: 'Wikimedia Commons',
  },
  'archimedes': {
    url: '/portraits/archimedes.jpg',
    source: 'Wikimedia Commons',
  },
  'aryabhata': {
    url: '/portraits/aryabhata.jpg',
    source: 'Wikimedia Commons',
  },
  'babylonians': {
    url: '/portraits/babylonians.jpg',
    caption: '플림프턴 322 점토판 (Plimpton 322)',
    source: 'Wikimedia Commons',
  },
  'bhaskara-ii': {
    url: '/portraits/bhaskara-ii.jpg',
    source: 'Wikimedia Commons',
  },
  'boole': {
    url: '/portraits/boole.png',
    source: 'Wikimedia Commons',
  },
  'cantor': {
    url: '/portraits/cantor.jpg',
    source: 'Wikimedia Commons',
  },
  'cardano': {
    url: '/portraits/cardano.jpg',
    source: 'Wikimedia Commons',
  },
  'cauchy': {
    url: '/portraits/cauchy.jpg',
    source: 'Wikimedia Commons',
  },
  'dedekind': {
    url: '/portraits/dedekind.jpg',
    source: 'Wikimedia Commons',
  },
  'descartes': {
    url: '/portraits/descartes.jpg',
    source: 'Wikimedia Commons',
  },
  'diophantus': {
    url: '/portraits/diophantus.jpg',
    caption: '디오판토스 《산술》 (1621년판 · 페르마 여백 메모)',
    source: 'Wikimedia Commons',
  },
  'emmy-noether': {
    url: '/portraits/emmy-noether.jpg',
    source: 'Wikimedia Commons',
  },
  'euclid': {
    url: '/portraits/euclid.jpg',
    source: 'Wikimedia Commons',
  },
  'eudoxus': {
    url: '/portraits/eudoxus.png',
    caption: '에우독소스 동심 천구 모형 도해',
    source: 'Wikimedia Commons',
  },
  'euler': {
    url: '/portraits/euler.jpg',
    source: 'Wikimedia Commons',
  },
  'fermat': {
    url: '/portraits/fermat.jpg',
    source: 'Wikimedia Commons',
  },
  'fibonacci': {
    url: '/portraits/fibonacci.jpg',
    source: 'Wikimedia Commons',
  },
  'fourier': {
    url: '/portraits/fourier.jpg',
    source: 'Wikimedia Commons',
  },
  'galois': {
    url: '/portraits/galois.jpg',
    source: 'Wikimedia Commons',
  },
  'gauss': {
    url: '/portraits/gauss.jpg',
    source: 'Wikimedia Commons',
  },
  'godel': {
    url: '/portraits/godel.jpg',
    source: 'Wikimedia Commons',
  },
  'grothendieck': {
    url: '/portraits/grothendieck.jpg',
    source: 'Wikimedia Commons',
  },
  'hilbert': {
    url: '/portraits/hilbert.jpg',
    source: 'Wikimedia Commons',
  },
  'huygens': {
    url: '/portraits/huygens.jpg',
    source: 'Wikimedia Commons',
  },
  'hypatia': {
    url: '/portraits/hypatia.jpg',
    source: 'Wikimedia Commons',
  },
  'jacob-bernoulli': {
    url: '/portraits/jacob-bernoulli.jpg',
    source: 'Wikimedia Commons',
  },
  'lagrange': {
    url: '/portraits/lagrange.jpg',
    source: 'Wikimedia Commons',
  },
  'laplace': {
    url: '/portraits/laplace.jpg',
    source: 'Wikimedia Commons',
  },
  'legendre': {
    url: '/portraits/legendre.jpg',
    source: 'Wikimedia Commons',
  },
  'leibniz': {
    url: '/portraits/leibniz.jpg',
    source: 'Wikimedia Commons',
  },
  'liu-hui': {
    url: '/portraits/liu-hui.jpg',
    source: 'Wikimedia Commons',
  },
  'lobachevsky': {
    url: '/portraits/lobachevsky.jpg',
    source: 'Wikimedia Commons',
  },
  'madhava': {
    url: '/portraits/madhava.jpg',
    caption: '케랄라 학파 스승 계보 기록',
    source: 'Wikimedia Commons',
  },
  'mayans': {
    url: '/portraits/mayans.png',
    caption: '마야 20진 숫자 및 0 기호 체계',
    source: 'Wikimedia Commons',
  },
  'napier': {
    url: '/portraits/napier.jpg',
    source: 'Wikimedia Commons',
  },
  'newton': {
    url: '/portraits/newton.jpg',
    source: 'Wikimedia Commons',
  },
  'omar-khayyam': {
    url: '/portraits/omar-khayyam.jpg',
    source: 'Wikimedia Commons',
  },
  'pascal': {
    url: '/portraits/pascal.jpg',
    source: 'Wikimedia Commons',
  },
  'poincare': {
    url: '/portraits/poincare.png',
    source: 'Wikimedia Commons',
  },
  'pythagoreans': {
    url: '/portraits/pythagoreans.jpg',
    caption: '피타고라스 조각상 (로마)',
    source: 'Wikimedia Commons',
  },
  'ramanujan': {
    url: '/portraits/ramanujan.jpg',
    source: 'Wikimedia Commons',
  },
  'riemann': {
    url: '/portraits/riemann.jpg',
    source: 'Wikimedia Commons',
  },
  'shannon': {
    url: '/portraits/shannon.jpg',
    source: 'Wikimedia Commons',
  },
  'sophie-germain': {
    url: '/portraits/sophie-germain.jpg',
    source: 'Wikimedia Commons',
  },
  'thales': {
    url: '/portraits/thales.jpg',
    source: 'Wikimedia Commons',
  },
  'turing': {
    url: '/portraits/turing.jpg',
    source: 'Wikimedia Commons',
  },
  'viete': {
    url: '/portraits/viete.jpg',
    source: 'Wikimedia Commons',
  },
  'von-neumann': {
    url: '/portraits/von-neumann.gif',
    source: 'Wikimedia Commons',
  },
  'wiles': {
    url: '/portraits/wiles.jpg',
    source: 'Wikimedia Commons',
  },
  'zu-chongzhi': {
    url: '/portraits/zu-chongzhi.jpg',
    source: 'Wikimedia Commons',
  },
};
