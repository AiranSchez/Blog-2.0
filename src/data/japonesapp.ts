import type { PortfolioLocale } from './portfolio-content';

export const japonesAppMedia = {
  video: '/kinetic/project-showcase.mp4',
  poster: '/kinetic/project-showcase-poster.png',
  width: 604,
  height: 1314,
};

export const japonesAppTechnologies = ['Rust', 'Leptos', 'WebAssembly', 'IndexedDB', 'FSRS 7'];

export const japonesAppCopy = {
  es: {
    status: 'Web · En pruebas',
    summary: 'Repasa kanjis y vocabulario en sesiones cortas.',
    focus: 'Tests de N5 a N3, cartas de kanji para coleccionar y progreso guardado en el navegador.',
    whyTitle: 'Por qué hice JaponesApp',
    why: 'Quería aprender japonés en sesiones cortas, distinguir lo nuevo de lo que toca repasar y ver el progreso. Empezó como un prototipo móvil y ahora se abre en el navegador.',
    decisions: [
      { title: 'Cómo se organiza el repaso', text: 'FSRS 7 decide cuándo volver a preguntar cada lectura y cada significado. Los tests rápidos van aparte y no cambian las fechas de repaso.' },
      { title: 'Cartas que se ganan estudiando', text: 'Al acabar un test puedes usar un objeto para intentar capturar un kanji que haya salido. El KanjiDex reúne 640 cartas de N5 a N3.' },
      { title: 'Estudiar sin cuenta', text: 'La aplicación está escrita en Rust con Leptos y compilada a WebAssembly. El progreso se queda en el navegador y se puede guardar en un archivo para llevarlo a otro dispositivo.' },
    ],
    limits: 'Las preguntas de los tests son borradores sin revisión lingüística y parte de los significados solo está en inglés. Las pantallas de estudio están en español. El progreso no se sincroniza entre dispositivos.',
    primary: 'Abrir JaponesApp',
    recording: 'Ver vídeo',
    proofLabel: 'Grabación real de un test y una captura en JaponesApp',
    proofCaption: 'Versión web en tamaño de móvil · 20 segundos · sin audio.',
    galleryLabels: ['Pantalla para elegir un test', 'KanjiDex con las cartas de N3', 'Resultado de un test de 10 preguntas'],
  },
  en: {
    status: 'Web · In testing',
    summary: 'Review kanji and vocabulary in short sessions.',
    focus: 'Tests from N5 to N3, kanji cards to collect and progress stored in your browser.',
    whyTitle: 'Why I built JaponesApp',
    why: 'I wanted to learn Japanese in short sessions, separate new material from reviews and see my progress. It began as a mobile prototype and now opens in the browser.',
    decisions: [
      { title: 'How reviews are scheduled', text: 'FSRS 7 decides when to ask each reading and each meaning again. Quick tests are separate and do not change the review dates.' },
      { title: 'Cards you earn by studying', text: 'After a test you can use an item to try to capture a kanji that came up. The KanjiDex holds 640 cards from N5 to N3.' },
      { title: 'Studying without an account', text: 'The application is written in Rust with Leptos and compiled to WebAssembly. Progress stays in the browser and can be saved to a file to move it to another device.' },
    ],
    limits: 'The test questions are drafts that have not had a language review, and some meanings are only in English. The study screens are in Spanish. Progress does not sync between devices.',
    primary: 'Open JaponesApp',
    recording: 'Watch video',
    proofLabel: 'Real recording of a test and a capture in JaponesApp',
    proofCaption: 'Web version at phone size · 20 seconds · no audio.',
    galleryLabels: ['Screen for choosing a test', 'KanjiDex with the N3 cards', 'Result of a 10-question test'],
  },
  ja: {
    status: 'ウェブ・テスト中',
    summary: '短い学習時間で漢字と語彙を復習できます。',
    focus: 'N5からN3までのテスト、集められる漢字カード、ブラウザー内に保存される学習記録。',
    whyTitle: 'JaponesAppを作った理由',
    why: '短い時間で日本語を勉強しながら、新しい内容と復習を分け、進捗が見えるようにしたかったからです。最初はモバイルの試作でしたが、今はブラウザーで開けます。',
    decisions: [
      { title: '復習のタイミングを決める', text: 'FSRS 7が、読み方と意味をそれぞれいつ再び出題するかを決めます。クイックテストは別扱いで、復習日は変わりません。' },
      { title: '学習して集めるカード', text: 'テストが終わると、アイテムを使って出題された漢字の捕獲に挑戦できます。KanjiDexにはN5からN3までの640枚のカードがあります。' },
      { title: 'アカウントなしで学習する', text: 'RustとLeptosで書き、WebAssemblyにコンパイルしています。学習記録はブラウザー内に残り、ファイルに保存して別の端末に移せます。' },
    ],
    limits: 'テストの問題は下書きで、言語面の確認は済んでいません。一部の意味は英語のみです。学習画面はスペイン語です。学習記録は端末間で同期されません。',
    primary: 'JaponesAppを開く',
    recording: '動画を見る',
    proofLabel: 'JaponesAppでのテストと漢字の捕獲を録画した動画',
    proofCaption: 'スマートフォンサイズのウェブ版・20秒・音声なし。',
    galleryLabels: ['テストを選ぶ画面', 'N3のカードを表示したKanjiDex', '10問のテストの結果'],
  },
} satisfies Record<PortfolioLocale, object>;
