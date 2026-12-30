import type { LocalLanguage } from '../lib/routes';

// Landing copy only. The calculator, sample and purchased reports remain in English.
export const landingLanguages = [
  { code: 'en', path: '/', label: 'English', menu: 'Languages', close: 'Hide languages' },
  { code: 'es', path: '/es/', label: 'Español', menu: 'Idiomas', close: 'Ocultar idiomas' },
  { code: 'de', path: '/de/', label: 'Deutsch', menu: 'Sprachen', close: 'Sprachen ausblenden' },
  { code: 'fr', path: '/fr/', label: 'Français', menu: 'Langues', close: 'Masquer les langues' },
  { code: 'ja', path: '/ja/', label: '日本語', menu: '言語を選ぶ', close: '言語選択を閉じる' },
  { code: 'pt', path: '/pt/', label: 'Português', menu: 'Idiomas', close: 'Ocultar idiomas' },
] as const;

export type LandingLanguage = typeof landingLanguages[number];
export type LocalizedLanguage = Extract<LandingLanguage, { code: 'fr' | 'ja' | 'pt' }>;

export function localizedLanguage(path: string): LocalizedLanguage | undefined {
  return landingLanguages.find((lang): lang is LocalizedLanguage =>
    (lang.code === 'fr' || lang.code === 'ja' || lang.code === 'pt') &&
    (path === lang.path || path + '/' === lang.path)
  );
}

export const landingMeta = {
  fr: {
    title: 'Matrice du destin : calcul de compatibilité amoureuse | ArcanaPair',
    description: 'Comparez gratuitement vos deux dates de naissance. Explorez les 22 arcanes de votre matrice de couple et trouvez une question à vous poser ce soir.',
  },
  ja: {
    title: '運命のマトリックスで見る、ふたりの相性｜ArcanaPair',
    description: 'ふたりの生年月日から運命のマトリックスを無料で作成。タロットの大アルカナ22枚を手がかりに、気持ちの伝え方や仲直りのきっかけを探してみませんか。計算はブラウザ内で完結します。',
  },
  pt: {
    title: 'Matriz do Destino: calcule a compatibilidade do casal | ArcanaPair',
    description: 'Calcule grátis a Matriz do Destino do casal com as duas datas de nascimento. Explore os 22 arcanos e descubra novas formas de conversar a dois.',
  },
};

interface LandingCopy {
  title: string;
  description: string;
  skip: string;
  heading: string;
  intro: string;
  pair: string;
  solo: string;
  languageNote: string;
  badges: [string, string, string];
  example: { number: 4 | 8; card: string; prompt: string };
  featuresTitle: string;
  features: [string, string][];
  stepsTitle: string;
  steps: [string, string, string];
  reportTitle: string;
  offer: (personal: string, couples: string) => string;
  sample: string;
  faqTitle: string;
  faq: { q: string; a: string }[];
  disclaimer: string;
  policies: string;
}

export const landings: Record<LocalLanguage, LandingCopy> = {
  es: {
    title: 'Matriz del destino personal y en pareja | ArcanaPair',
    description: 'Calcula tu matriz del destino con tu fecha de nacimiento. Explora los 22 arcanos del tarot y compara dos fechas sin reducir tu relación a una puntuación.',
    skip: 'Ir al contenido',
    heading: 'Tu matriz del destino, a solas o en pareja',
    intro: 'Empieza por el arcano que ocupa el centro de tu matriz. En pareja, comparad el centro de cada uno con el que compartís. ¿En qué os reconocéis y en qué no?',
    pair: 'Comparar nuestras fechas',
    solo: 'Calcular mi matriz',
    languageNote: 'Las calculadoras y los informes están en inglés.',
    badges: ['Cálculo en el navegador', 'Comparación básica gratuita', 'Método de cálculo visible'],
    example: {
      number: 8, card: 'La Justicia',
      prompt: '¿Qué significa para cada uno repartir las tareas de casa de forma justa?',
    },
    featuresTitle: 'Cómo leer la matriz',
    features: [
      ['Tu punto de partida', 'Busca el número central entre los 22 arcanos mayores del tarot. En lugar de tomar la descripción al pie de la letra, piensa en un momento concreto de esta semana.'],
      ['Un centro para conversar', 'Si en el centro común aparece la Justicia, hablad también del trabajo que no se ve. ¿Quién se acuerda de las citas y quién organiza la semana?'],
      ['El amor y el dinero, por separado', 'Recorred las dos líneas de la matriz y elegid una pregunta concreta: ¿qué gasto preferiríamos consultar antes de decidir?'],
      ['Una invitación sin pedir el cumpleaños', 'Si preferís introducir los datos por separado, enviad una invitación. El enlace comparte cuatro valores calculados, no la fecha de nacimiento.'],
    ],
    stepsTitle: 'Cómo empezar',
    steps: [
      'Abre la calculadora individual o la de pareja. Puedes probar primero con las fechas de ejemplo.',
      'Sustituye el ejemplo por tu fecha. Para comparar dos fechas, pide permiso a la otra persona o envíale una invitación.',
      'Lee el arcano central y elige una pregunta. En pareja, contad una situación en la que vivisteis lo mismo de forma distinta.',
    ],
    reportTitle: '¿Quieres seguir leyendo?',
    offer: (personal, couples) => `El cálculo básico es gratuito. El informe digital Personal cuesta ${personal} y el informe Couples, ${couples}. Es un pago único, sin suscripción. Consulta la muestra en inglés antes de comprar.`,
    sample: 'Ver un informe de muestra en inglés',
    faqTitle: 'Preguntas frecuentes',
    faq: [
      { q: '¿Qué datos hacen falta para calcular la matriz del destino?', a: 'Tu fecha de nacimiento para la matriz personal y dos fechas para la de pareja. No hacen falta la hora ni la ciudad de nacimiento.' },
      { q: '¿Podemos probarla sin dar nuestras fechas?', a: 'Sí. Dejad las fechas del ejemplo y explorad el centro común y las líneas antes de introducir las vuestras.' },
      { q: '¿Qué ve mi pareja si le envío una invitación?', a: 'El enlace incluye cuatro valores de tu matriz, la fecha de caducidad y, si lo añades, tu nombre. No incluye tu fecha de nacimiento. Compártelo solo con la persona invitada.' },
      { q: '¿El número del centro es un porcentaje de compatibilidad?', a: 'No. Representa un arcano que sirve de punto de partida para hablar. No mide cuánto os queréis ni predice una ruptura.' },
      { q: '¿Por qué el centro común no coincide con la suma de los dos centros?', a: 'Primero se combinan los cuatro vértices de ambas matrices. A partir de ellos se calcula el centro común. Puedes seguir los pasos de la regla v1.1 en la calculadora.' },
      { q: '¿La línea del dinero indica si nos irá bien económicamente?', a: 'No. Es una lectura simbólica. Podéis usarla para hablar de prioridades, pero no para tomar decisiones de inversión.' },
      { q: '¿Necesitamos comprar el informe para comparar las fechas?', a: 'No. Podéis ver la comparación básica gratis. El informe Couples es opcional y podéis consultar una muestra antes de pagar.' },
      { q: '¿En qué dispositivo se abre el informe comprado?', a: 'Volved al navegador de la compra. Antes de borrar sus datos o cambiar de dispositivo, guardad una copia del informe.' },
    ],
    disclaimer: 'La numerología y el tarot se ofrecen solo como entretenimiento y para la reflexión personal. No predicen el futuro ni sustituyen la terapia de pareja o el asesoramiento profesional.',
    policies: 'Privacidad, condiciones y reembolsos (en inglés)',
  },
  de: {
    title: 'Schicksalsmatrix berechnen mit den 22 Arkana | ArcanaPair',
    description: 'Berechnen Sie Ihre Schicksalsmatrix aus dem Geburtsdatum. Entdecken Sie die 22 Arkana des Tarot und vergleichen Sie als Paar zwei Geburtsdaten.',
    skip: 'Zum Inhalt',
    heading: 'Welche Zahl steht im Zentrum Ihrer Schicksalsmatrix?',
    intro: 'Ihr Geburtsdatum bestimmt, welche Tarotkarte im Zentrum Ihrer Matrix steht. Vergleichen Sie als Paar Ihre beiden Karten mit der gemeinsamen Karte. Welche Deutung passt zu Ihrem Alltag?',
    pair: 'Als Paar vergleichen',
    solo: 'Meine Matrix berechnen',
    languageNote: 'Die Rechner und Berichte sind auf Englisch.',
    badges: ['Berechnung im Browser', 'Kostenloser Paarvergleich', 'Rechenweg einsehbar'],
    example: {
      number: 4, card: 'Der Herrscher',
      prompt: 'Welche Aufgabe übernehmen Sie jede Woche, obwohl Sie sie teilen könnten?',
    },
    featuresTitle: 'So lesen Sie Ihre Matrix',
    features: [
      ['Mit der Mitte anfangen', 'Schauen Sie zuerst auf die Zahl in der Mitte. Sie steht für eines der 22 großen Arkana des Tarot. Lesen Sie die Deutung und überlegen Sie, wo Ihnen dieses Motiv begegnet.'],
      ['Vom Symbol zum Alltag', 'Beim Herrscher geht es etwa um Verantwortung. Denken Sie an Ihre letzte gemeinsame Entscheidung: Wer hat den ersten Vorschlag gemacht, wer hat ihn umgesetzt?'],
      ['Zwei Perspektiven vergleichen', 'Die gemeinsame Mitte ist keine Punktzahl. Sprechen Sie darüber, was für Sie beide eine faire Aufteilung von Zeit oder Geld bedeutet.'],
      ['Die Rechnung nachvollziehen', 'Öffnen Sie die Rechenansicht, wenn eine Zahl anders ausfällt als erwartet. Dort sehen Sie, wie die Regel v1.1 die Werte auf Zahlen von 1 bis 22 zurückführt.'],
    ],
    stepsTitle: 'In drei Schritten zur eigenen Deutung',
    steps: [
      'Öffnen Sie den Rechner und ersetzen Sie das Beispieldatum durch Ihr Geburtsdatum.',
      'Wählen Sie die Zahl im Zentrum und lesen Sie die zugehörige Karte. Notieren Sie eine Frage für die kommende Woche.',
      'Für einen Paarvergleich geben Sie mit Einverständnis der anderen Person ein zweites Datum ein oder schicken ihr einen Einladungslink.',
    ],
    reportTitle: 'Ihre Matrix zum Nachlesen',
    offer: (personal, couples) => `Die Grundberechnung ist kostenlos. Der digitale Einzelbericht „Personal“ kostet einmalig ${personal}, der Paarbericht „Couples“ ${couples}. Sie schließen kein Abo ab. Prüfen Sie vor dem Kauf den englischen Musterbericht.`,
    sample: 'Musterbericht auf Englisch lesen',
    faqTitle: 'Häufige Fragen',
    faq: [
      { q: 'Brauche ich meine genaue Geburtszeit?', a: 'Nein. Für die persönliche Schicksalsmatrix genügt Ihr Geburtsdatum. Uhrzeit und Geburtsort werden nicht benötigt.' },
      { q: 'Warum sehe ich im Rechner schon eine fertige Matrix?', a: 'Die erste Ansicht zeigt ein Beispiel. Ändern Sie das Datum, damit die angezeigten Zahlen zu Ihrer Eingabe gehören.' },
      { q: 'Wie passen 22 Arkana und 39 Positionen zusammen?', a: 'Das Schaubild hat 39 Positionen. An jeder steht eine Zahl von 1 bis 22. Dieselbe Karte kann also an mehreren Stellen erscheinen.' },
      { q: 'Was bedeutet die Zahl in der Mitte?', a: 'Sie verweist auf das zentrale Motiv der Deutung. Sie ist weder eine Leistungsbewertung noch eine feste Aussage über Ihren Charakter.' },
      { q: 'Warum ergibt ein anderer Rechner andere Zahlen?', a: 'Die Regeln zur Reduktion können sich unterscheiden. Vergleichen Sie beim selben Datum die Zwischenschritte mit der hier verwendeten Regel v1.1.' },
      { q: 'Zeigt die Paarmatrix, wie gut wir zusammenpassen?', a: 'Sie erhalten keinen Prozentwert. Aus zwei Geburtsdaten entsteht ein gemeinsames Schaubild, das zum Gespräch über Nähe, Konflikte und gemeinsame Entscheidungen anregen soll.' },
      { q: 'Wo werden meine gespeicherten Matrizen abgelegt?', a: 'Das Archiv speichert sie lokal in diesem Browser. Beim Löschen der Websitedaten können die Einträge verloren gehen.' },
      { q: 'Muss ich für die Berechnung einen Bericht kaufen?', a: 'Nein. Die Grundberechnung ist kostenlos. Sehen Sie sich den Musterbericht an, bevor Sie sich für eine digitale Ausgabe entscheiden.' },
    ],
    disclaimer: 'Numerologie und Tarot dienen ausschließlich der Unterhaltung und Selbstreflexion. Sie sagen die Zukunft nicht voraus und ersetzen weder eine Paartherapie noch eine fachliche Beratung.',
    policies: 'Datenschutz, Bedingungen und Erstattungen (auf Englisch)',
  },
};
