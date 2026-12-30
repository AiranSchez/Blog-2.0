import type { PortfolioLocale } from './portfolio-content';

export const japonesAppMedia = {
  video: '/kinetic/project-showcase.mp4',
  poster: '/kinetic/project-showcase-poster.png',
  width: 604,
  height: 1314,
};

export const japonesAppTechnologies = ['React Native', 'TypeScript', 'SQLite', 'C++', 'FSRS-5'];

export const japonesAppCopy = {
  es: {
    status: 'Prototipo móvil',
    summary: 'Repasa kanjis y vocabulario en sesiones cortas.',
    focus: 'Tarjetas, práctica por niveles y progreso guardado en el dispositivo.',
    whyTitle: 'Por qué hice JaponesApp',
    why: 'Quería aprender japonés en sesiones cortas, distinguir lo nuevo de lo que toca repasar y ver el progreso.',
    decisions: [
      { title: 'Cómo se organiza el repaso', text: 'Un motor en C++ usa FSRS-5 para decidir cuándo volver a mostrar una tarjeta. La interfaz en React Native y TypeScript reúne el estudio, la práctica por niveles y el progreso.' },
      { title: 'Estudiar sin conexión', text: 'SQLite guarda las tarjetas y el progreso en el dispositivo, sin cuenta ni servidor propio. Las reglas de estudio no dependen de cómo se presenta cada pantalla.' },
    ],
    limits: 'Es un prototipo móvil sin publicar en tiendas. La grabación muestra el estado del prototipo, no valida todas sus funciones.',
    primary: 'Ver vídeo',
    proofLabel: 'Grabación real de JaponesApp en el simulador',
    proofCaption: 'Simulador de iPhone · 28 segundos · sin audio.',
    galleryLabels: ['Pantalla con los tres modos de estudio', 'Cuadrícula de kanjis N5', 'Estado de aprendizaje de kanjis N5'],
  },
  en: {
    status: 'Mobile prototype',
    summary: 'Review kanji and vocabulary in short sessions.',
    focus: 'Flashcards, practice by level and progress stored on your device.',
    whyTitle: 'Why I built JaponesApp',
    why: 'I wanted to learn Japanese in short sessions, separate new material from reviews and see my progress.',
    decisions: [
      { title: 'How reviews are scheduled', text: 'A C++ engine uses FSRS-5 to decide when a card should come back. The React Native and TypeScript interface brings together study, practice by level and progress.' },
      { title: 'Studying offline', text: 'SQLite keeps cards and progress on the device, with no account or dedicated server. The study rules do not depend on how each screen is presented.' },
    ],
    limits: 'This is a mobile prototype, not released in stores. The recording shows the state of the prototype and does not validate every feature.',
    primary: 'Watch video',
    proofLabel: 'Real JaponesApp recording from the simulator',
    proofCaption: 'iPhone simulator · 28 seconds · no audio.',
    galleryLabels: ['The three study modes', 'N5 kanji grid', 'N5 kanji learning progress'],
  },
  ja: {
    status: 'モバイル試作',
    summary: '短い学習時間で漢字と語彙を復習できます。',
    focus: '単語カード、レベル別の練習、端末内に保存される学習記録。',
    whyTitle: 'JaponesAppを作った理由',
    why: '短い時間で日本語を勉強しながら、新しい内容と復習を分け、進捗が見えるようにしたかったからです。',
    decisions: [
      { title: '復習のタイミングを決める', text: 'C++のエンジンがFSRS-5でカードを再表示する時期を決めます。React NativeとTypeScriptの画面で、学習、レベル別の練習、進捗を確認できます。' },
      { title: 'オフラインで学習する', text: 'SQLiteでカードと進捗を端末に保存します。アカウントや専用サーバーは不要です。学習ルールは画面の表示から分離しています。' },
    ],
    limits: 'ストア未公開のモバイル試作です。録画は試作の現状を示したもので、すべての機能を検証するものではありません。',
    primary: '動画を見る',
    proofLabel: 'シミュレーターで撮影したJaponesAppの動画',
    proofCaption: 'iPhoneシミュレーター・28秒・音声なし。',
    galleryLabels: ['3つの学習モード', 'N5漢字の一覧', 'N5漢字の学習状況'],
  },
} satisfies Record<PortfolioLocale, object>;
