import { japonesAppCopy, japonesAppMedia, japonesAppTechnologies } from './japonesapp';

export type PortfolioLocale = 'en' | 'es' | 'ja';

export interface Testimonial {
  quote: string;
  excerpt?: string;
  author: string;
  role: string;
  relationship?: string;
  originalLanguage?: PortfolioLocale;
  url?: string;
  placeholder: boolean;
}

interface UnpublishedWork {
  title: string;
  context: string;
  contribution: string;
  outcome: string;
  published: false;
}

export const testimonialsByLocale: Record<PortfolioLocale, Testimonial[]> = {
  en: [
    {
      quote: 'On the different occasions when I have had the opportunity to work with Airán, it has been a real privilege, as he is a great professional and teammate. He has demonstrated extensive knowledge of both back-end and front-end development, implementing intelligent solutions using methodologies such as TDD or XP. His experience with code gives you tremendous confidence and peace of mind day to day, and he integrates perfectly into the team. I would genuinely love to work with Airán again on another project and continue learning from all the knowledge I know he has to offer.',
      excerpt: 'His experience with code gives you tremendous confidence and peace of mind day to day, and he integrates perfectly into the team.',
      author: 'Michael Reyes',
      role: 'Lead Frontend Specialist & Consultant · Lean Mind',
      url: 'https://www.mreysei.dev',
      relationship: 'We worked together at LeanMind.',
      originalLanguage: 'es',
      placeholder: false,
    },
    {
      quote: 'Add a recommendation about technical judgement, communication, or ownership.',
      author: 'Colleague name',
      role: 'Role · Company',
      placeholder: true,
    },
    {
      quote: 'Add a recommendation that explains the impact of sharing a project with Airán.',
      author: 'Colleague name',
      role: 'Role · Company',
      placeholder: true,
    },
  ],
  es: [
    {
      quote: 'En las distintas ocasiones en las que he podido trabajar con Airán ha sido todo un privilegio, ya que es un gran profesional y compañero de equipo. Ha demostrado grandes conocimientos tanto en back-end como en front-end e implementando soluciones inteligentes utilizando metodologías como TDD o XP. Su veteranía con el código te ofrece una tremenda confianza y tranquilidad en el día a día y se integra perfectamente en el equipo. Realmente me gustaría volver a coincidir con Airán en otro proyecto para poder seguir aprendiendo todo el conocimiento que sé que me va a ofrecer.',
      excerpt: 'Su veteranía con el código te ofrece una tremenda confianza y tranquilidad en el día a día y se integra perfectamente en el equipo.',
      author: 'Michael Reyes',
      role: 'Lead Frontend Specialist & Consultant · Lean Mind',
      url: 'https://www.mreysei.dev',
      relationship: 'Trabajamos juntos en LeanMind.',
      originalLanguage: 'es',
      placeholder: false,
    },
    {
      quote: 'Añade una recomendación sobre criterio técnico, comunicación o responsabilidad.',
      author: 'Nombre del compañero/a',
      role: 'Rol · Empresa',
      placeholder: true,
    },
    {
      quote: 'Añade una recomendación que explique qué aportó compartir un proyecto con Airán.',
      author: 'Nombre del compañero/a',
      role: 'Rol · Empresa',
      placeholder: true,
    },
  ],
  ja: [
    {
      quote: 'これまで何度かAiránと一緒に仕事をする機会がありましたが、それは本当に光栄なことでした。彼は優れたプロフェッショナルであり、素晴らしいチームメイトです。バックエンドとフロントエンドの両方に深い知識を持ち、TDDやXPといった手法を活用して、優れたソリューションを実装してきました。豊富なコーディング経験が日々の仕事に大きな安心感と信頼をもたらし、チームにも自然に溶け込みます。いつかまた別のプロジェクトでAiránと一緒に働き、彼が持つ多くの知識から学び続けたいと心から思います。',
      excerpt: '豊富なコーディング経験が日々の仕事に大きな安心感と信頼をもたらし、チームにも自然に溶け込みます。',
      author: 'Michael Reyes',
      role: 'リード・フロントエンド・スペシャリスト兼コンサルタント · Lean Mind',
      url: 'https://www.mreysei.dev',
      relationship: 'LeanMindで一緒に働きました。',
      originalLanguage: 'es',
      placeholder: false,
    },
    {
      quote: '技術的な判断、コミュニケーション、オーナーシップについての推薦文を追加してください。',
      author: '同僚の名前',
      role: '役職 · 会社',
      placeholder: true,
    },
    {
      quote: 'Airánとプロジェクトに取り組んだ価値が伝わる推薦文を追加してください。',
      author: '同僚の名前',
      role: '役職 · 会社',
      placeholder: true,
    },
  ],
};

const unpublishedWork: Record<PortfolioLocale, UnpublishedWork[]> = {
  en: [
    {
      title: 'Case study 01',
      context: 'Problem and context to be confirmed.',
      contribution: 'Airán’s contribution to be confirmed.',
      outcome: 'Outcome or learning to be confirmed.',
      published: false,
    },
    {
      title: 'Case study 02',
      context: 'Problem and context to be confirmed.',
      contribution: 'Airán’s contribution to be confirmed.',
      outcome: 'Outcome or learning to be confirmed.',
      published: false,
    },
    {
      title: 'Case study 03',
      context: 'Problem and context to be confirmed.',
      contribution: 'Airán’s contribution to be confirmed.',
      outcome: 'Outcome or learning to be confirmed.',
      published: false,
    },
  ],
  es: [
    {
      title: 'Caso de trabajo 01',
      context: 'Problema y contexto pendientes de confirmar.',
      contribution: 'Aportación de Airán pendiente de confirmar.',
      outcome: 'Resultado o aprendizaje pendiente de confirmar.',
      published: false,
    },
    {
      title: 'Caso de trabajo 02',
      context: 'Problema y contexto pendientes de confirmar.',
      contribution: 'Aportación de Airán pendiente de confirmar.',
      outcome: 'Resultado o aprendizaje pendiente de confirmar.',
      published: false,
    },
    {
      title: 'Caso de trabajo 03',
      context: 'Problema y contexto pendientes de confirmar.',
      contribution: 'Aportación de Airán pendiente de confirmar.',
      outcome: 'Resultado o aprendizaje pendiente de confirmar.',
      published: false,
    },
  ],
  ja: [
    {
      title: 'ケーススタディ 01',
      context: '課題と背景は確認待ちです。',
      contribution: 'Airánの貢献内容は確認待ちです。',
      outcome: '成果や学びは確認待ちです。',
      published: false,
    },
    {
      title: 'ケーススタディ 02',
      context: '課題と背景は確認待ちです。',
      contribution: 'Airánの貢献内容は確認待ちです。',
      outcome: '成果や学びは確認待ちです。',
      published: false,
    },
    {
      title: 'ケーススタディ 03',
      context: '課題と背景は確認待ちです。',
      contribution: 'Airánの貢献内容は確認待ちです。',
      outcome: '成果や学びは確認待ちです。',
      published: false,
    },
  ],
};

interface ProjectImage {
  src: string;
  width: number;
  height: number;
}

interface ProjectCopy {
  status: string;
  summary: string;
  focus: string;
  whyTitle: string;
  why: string;
  decisions: { title: string; text: string }[];
  limits: string;
  primary: string;
  proofLabel: string;
  proofCaption: string;
  galleryLabels?: string[];
  source?: string;
}

interface PublishedProject {
  slug: string;
  title: string;
  published: true;
  cover: ProjectImage;
  technologies: string[];
  sourceHref?: string;
  primaryHref: (locale: PortfolioLocale) => string;
  proof:
    | { kind: 'image'; image: ProjectImage }
    | { kind: 'video'; src: string; poster: string; width: number; height: number; gallery: ProjectImage[] };
  copy: Record<PortfolioLocale, ProjectCopy>;
}

const cover = (slug: string): ProjectImage => ({ src: `/dos-orillas/${slug}.png`, width: 1680, height: 732 });

const projects: PublishedProject[] = [
  {
    slug: 'loglens',
    title: 'LogLens',
    published: true,
    cover: cover('loglens'),
    technologies: ['Blood', 'WebAssembly', 'Web Worker', 'TypeScript', 'Vite'],
    sourceHref: 'https://github.com/AiranSchez/loglens',
    primaryHref: (locale) => `/loglens/?lang=${locale}`,
    proof: { kind: 'image', image: { src: '/dos-orillas/loglens-demo.png', width: 1440, height: 1280 } },
    copy: {
      es: {
        status: 'Web · Código abierto',
        summary: 'Encuentra errores en tus logs sin subirlos a un servidor.',
        focus: 'Analiza archivos en el navegador: cronología, filtros, patrones, gráficas y exportación.',
        whyTitle: 'Por qué se ejecuta en local',
        why: 'Quería poder investigar un fallo en un archivo de logs sin tener que compartirlo. LogLens lee el archivo en el navegador; no lo envía a un servidor.',
        decisions: [
          { title: 'Del archivo a la cronología', text: 'Filtra por nivel, localiza eventos WARN, ERROR y FATAL, y revisa patrones repetidos y picos en las gráficas. Puedes exportar los resultados.' },
          { title: 'El motor fuera de la interfaz', text: 'El motor está escrito en Blood, compilado a WebAssembly y se ejecuta en un Web Worker. TypeScript y Vite sostienen la interfaz web.' },
        ],
        limits: 'La demo contiene 55.000 registros sintéticos. No son datos de clientes ni representan usuarios. La aplicación está publicada bajo licencia MIT.',
        primary: 'Abrir LogLens',
        source: 'Ver código',
        proofLabel: 'Panel de LogLens con cronología, niveles y patrones de logs',
        proofCaption: 'LogLens con 55.000 registros sintéticos.',
      },
      en: {
        status: 'Web · Open source',
        summary: 'Find errors in your logs without uploading them to a server.',
        focus: 'Analyse files in your browser with a timeline, filters, patterns, charts and export.',
        whyTitle: 'Why it runs locally',
        why: 'I wanted to investigate a failure in a log file without having to share it. LogLens reads the file in your browser and does not send it to a server.',
        decisions: [
          { title: 'From the file to the timeline', text: 'Filter by level, find WARN, ERROR and FATAL events, and use the charts to spot repeated patterns and spikes. You can export the results.' },
          { title: 'Keeping the engine off the UI thread', text: 'The engine is written in Blood, compiled to WebAssembly and runs in a Web Worker. The web interface uses TypeScript and Vite.' },
        ],
        limits: 'The demo contains 55,000 synthetic records. They are not customer data and do not represent users. The application is released under the MIT licence.',
        primary: 'Open LogLens',
        source: 'View source',
        proofLabel: 'LogLens dashboard showing a timeline, log levels and patterns',
        proofCaption: 'LogLens with 55,000 synthetic records.',
      },
      ja: {
        status: 'Web・オープンソース',
        summary: 'ログをサーバーに送らずにエラーを見つけます。',
        focus: 'タイムライン、フィルター、パターン、グラフ、エクスポートを備えたブラウザー内のログ分析ツールです。',
        whyTitle: 'なぜブラウザー内で処理するのか',
        why: 'ログファイルを共有せずに障害を調べたくて作りました。LogLensはブラウザー内でファイルを読み込み、サーバーには送信しません。',
        decisions: [
          { title: 'ファイルからタイムラインへ', text: 'レベルで絞り込んで WARN、ERROR、FATAL を探し、グラフで繰り返しや急増を確認できます。結果はエクスポートできます。' },
          { title: '画面と分析エンジンを分ける', text: 'エンジンはBloodで書き、WebAssemblyにコンパイルしてWeb Workerで動かします。Webの画面にはTypeScriptとViteを使っています。' },
        ],
        limits: 'デモには55,000件の人工ログを収録しています。顧客データや利用者数ではありません。アプリはMITライセンスで公開しています。',
        primary: 'LogLensを開く',
        source: 'ソースコードを見る',
        proofLabel: 'タイムライン、ログレベル、パターンを表示したLogLensの画面',
        proofCaption: '55,000件の人工ログを表示したLogLens。',
      },
    },
  },
  {
    slug: 'japonesapp',
    title: 'JaponesApp',
    published: true,
    cover: cover('japonesapp'),
    technologies: japonesAppTechnologies,
    primaryHref: (locale) => `/${locale}/projects/japonesapp/#recording`,
    proof: {
      kind: 'video',
      src: japonesAppMedia.video,
      poster: japonesAppMedia.poster,
      width: japonesAppMedia.width,
      height: japonesAppMedia.height,
      gallery: [
        { src: '/kinetic/rail-modes.png', width: 604, height: 360 },
        { src: '/kinetic/rail-kanji.png', width: 604, height: 336 },
        { src: '/kinetic/rail-status.png', width: 604, height: 336 },
      ],
    },
    copy: japonesAppCopy,
  },
];

export const projectPath = (locale: PortfolioLocale, slug: string) => `/${locale}/projects/${slug}/`;
export const portfolioLocales = ['es', 'en', 'ja'] as const;

export function publishedProjects(locale: PortfolioLocale) {
  const entries = [...projects, ...unpublishedWork[locale]];
  return entries.filter((entry) => entry.published).map((project) => ({
    ...project,
    href: projectPath(locale, project.slug),
    primaryHref: project.primaryHref(locale),
    text: project.copy[locale],
  }));
}

export const projectIndexCopy = {
  es: { applications: 'Aplicaciones', catalog: 'Ver catálogo', detail: 'Cómo la hice', back: 'Volver al catálogo', intro: 'Aplicaciones que he hecho para resolver problemas concretos.' },
  en: { applications: 'Applications', catalog: 'View catalogue', detail: 'How I built it', back: 'Back to the catalogue', intro: 'Applications I built to solve specific problems.' },
  ja: { applications: 'アプリ', catalog: 'アプリ一覧へ', detail: '開発の裏側', back: 'アプリ一覧へ戻る', intro: '身近な課題を解決するために作ったアプリです。' },
} satisfies Record<PortfolioLocale, object>;
