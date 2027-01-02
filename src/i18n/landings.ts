import {
  landingLanguages,
  localizedLanguage,
  type LandingLanguage,
  type LocalLanguage,
  type LocalizedLanguage,
} from '../lib/routes';

export {
  landingLanguages,
  localizedLanguage,
  type LandingLanguage,
  type LocalizedLanguage,
};

export const landingMeta = {
  fr: {
    title: 'Matrice du destin : calcul de compatibilité amoureuse | ArcanaPair',
    description: 'Comparez gratuitement vos deux dates de naissance. Explorez les 22 arcanes de votre matrice de couple et trouvez une question à vous poser ce soir.',
  },
  ja: {
    title: '運命のマトリックスで見る、ふたりの相性｜ArcanaPair',
    description: 'ふたりの生年月日から運命のマトリックスを無料で作成。タロットの大アルカナ22枚を手がかりに、気持ちの伝え方や仲直りのきっかけを探してみませんか。計算はブラウザ内で完結します。',
  },
};

export interface LandingCopy {
  title: string;
  description: string;
  skip: string;
  heading: string;
  intro: string;
  pair: string;
  pairHref: string;
  solo: string;
  soloHref: string;
  karmicLabel?: string;
  karmicHref?: string;
  moneyLabel?: string;
  moneyHref?: string;
  languageNote: string;
  badges: [string, string, string];
  example: { number: 4 | 8 | 18; card: string; prompt: string };
  featuresTitle: string;
  features: [string, string][];
  stepsTitle: string;
  steps: [string, string, string];
  reportTitle: string;
  offer: (personal: string, couples: string, family: string) => string;
  sample: string;
  faqTitle: string;
  faq: { q: string; a: string }[];
  disclaimer: string;
  policies: string;
}

export const landings: Record<LocalLanguage, LandingCopy> = {
  es: {
    title: 'Calculadora de Matriz del Destino Gratis en Español | ArcanaPair',
    description: 'Calcula gratis tu Matriz del Destino, Compatibilidad de pareja, Cola Kármica y Línea del Dinero en tu navegador, sin registro. Los 22 Arcanos Mayores.',
    skip: 'Ir al contenido',
    heading: 'Tu Matriz del Destino, personal o en pareja',
    intro: 'Empieza por el arcano que ocupa el centro de tu matriz con la Regla v1.1 abierta. En pareja, comparen el centro de cada uno con el que comparten para descubrir en qué coinciden y cómo conversar mejor.',
    pair: 'Compatibilidad de pareja',
    pairHref: '/es/compatibilidad/',
    solo: 'Calcular mi matriz aquí',
    soloHref: '#calculadora-local',
    karmicLabel: 'Decodificar Cola Kármica',
    karmicHref: '/es/cola-karmica/',
    moneyLabel: 'Calcular Línea del Dinero',
    moneyHref: '/es/linea-del-dinero/',
    languageNote: 'Sin registro — cálculo 100% en tu navegador, con espejo editorial en español.',
    badges: [
      'Sin registro — cálculo 100% en tu navegador',
      'Regla v1.1 abierta con Los 22 Arcanos Mayores',
      'Pago único sin suscripción (US$9.99 / US$19.99 / US$29.99)',
    ],
    example: {
      number: 8,
      card: 'La Justicia',
      prompt: '¿Qué significa para cada uno repartir las tareas y los gastos de casa de forma justa?',
    },
    featuresTitle: 'Cómo leer tu Matriz del Destino',
    features: [
      [
        'Tu punto de partida en Los 22 Arcanos Mayores',
        'Mira primero el número central de tu matriz. En lugar de tomar la descripción como una etiqueta rígida, compárala con una escena concreta de esta semana en casa o en el trabajo.',
      ],
      [
        'Un centro compartido para conversar en pareja',
        'Si en el centro común aparece La Justicia, hablen también del esfuerzo que no siempre se nota: quién recuerda las citas, los pagos del mes y el descanso compartido.',
      ],
      [
        'Cola Kármica, Línea del Amor y Línea del Dinero',
        'Recorran cada línea por separado y elijan una pregunta directa: qué gasto conviene conversar antes de decidir y qué gesto baja la tensión en una noche difícil.',
      ],
      [
        'Privacidad real desde el primer cálculo',
        'Todo el cálculo de fechas ocurre localmente en tu navegador. Si prefieren compartir datos por separado, el enlace privado de pareja solo transmite cuatro valores derivados.',
      ],
    ],
    stepsTitle: 'Cómo empezar en tres pasos',
    steps: [
      'Ingresa tu fecha de nacimiento en la calculadora local aquí abajo o prueba primero con la fecha de ejemplo.',
      'Revisa tu centro, tu Cola Kármica, tu Línea del Dinero y tu Año Personal 2027, o abre la calculadora de Compatibilidad de pareja.',
      'Genera tu espejo emocional gratis en español y comparte una pregunta concreta sobre una situación que vivieron de forma distinta.',
    ],
    reportTitle: 'Informes digitales completos (pago único)',
    offer: (personal, couples, family) =>
      `La calculadora y las vistas previas son gratuitas. Si quieres el Informe PDF completo de pago único en USD (sin suscripción), elige ${personal} Personal, ${couples} Parejas o ${family} Familia (hasta 5 cartas en tu bóveda local). Revisa la muestra antes de comprar.`,
    sample: 'Ver un informe de muestra',
    faqTitle: 'Preguntas frecuentes sobre la Matriz del Destino',
    faq: [
      {
        q: '¿Qué datos necesito para calcular mi Matriz del Destino gratis?',
        a: 'Solo tu fecha de nacimiento para la matriz personal y dos fechas para la Compatibilidad de pareja. No hace falta la hora ni la ciudad de nacimiento, ni crear cuenta.',
      },
      {
        q: '¿Podemos probar la calculadora sin ingresar nuestras fechas reales?',
        a: 'Sí. Dejen la fecha de ejemplo para explorar el centro, la Cola Kármica y la Línea del Dinero, y luego ingresen sus propias fechas cuando se sientan cómodos.',
      },
      {
        q: '¿Mis fechas de nacimiento se guardan en algún servidor?',
        a: 'No. Todos los cálculos corren 100% en tu navegador. Cuando generas el espejo editorial Soul-Mirror, solo se envían números derivados de los Arcanos (1 al 22), nunca tu fecha ni tu nombre.',
      },
      {
        q: '¿El centro común en pareja es un porcentaje de compatibilidad?',
        a: 'No. Representa uno de Los 22 Arcanos Mayores que sirve como punto de partida para conversar. No califica cuánto se quieren ni predice rupturas.',
      },
      {
        q: '¿Por qué el centro de pareja no siempre coincide con la suma de los dos centros?',
        a: 'Bajo la Regla v1.1 primero se combinan los cuatro vértices externos de ambas matrices y a partir de esa unión se calcula el centro común, mostrando cada suma de forma transparente.',
      },
      {
        q: '¿Qué es la Cola Kármica y puedo buscarla si ya sé mis tres números?',
        a: 'La Cola Kármica reúne tres arcanos (D2-D1-D) como 18-9-9, 9-9-18 o 18-6-6. En nuestra página de Cola Kármica puedes calcularla por fecha o buscar directamente tus tres números.',
      },
      {
        q: '¿La Línea del Dinero garantiza ingresos o sirve como asesoría financiera?',
        a: 'No. Es una herramienta de reflexión simbólica sobre hábitos laborales y prioridades económicas; nunca reemplaza asesoría financiera ni garantiza ganancias.',
      },
      {
        q: '¿Hay suscripción mensual o puedo elegir pago único?',
        a: 'No existe ninguna suscripción. La calculadora es gratuita y los informes digitales opcionales son de pago único: US$9.99 Personal, US$19.99 Parejas o US$29.99 Familia, con garantía de reembolso de 7 días.',
      },
    ],
    disclaimer:
      'Solo para reflexión simbólica y exploración cultural; no constituye asesoramiento médico, legal, financiero ni predicción del futuro.',
    policies: 'Privacidad, condiciones y reembolsos',
  },
  pt: {
    title: 'Calculadora Matriz do Destino Grátis (pt-BR) | ArcanaPair',
    description: 'Calcule grátis sua Matriz do Destino, Compatibilidade de casal, Cauda Cármica e Linha do Dinheiro no navegador, sem cadastro. Os 22 Arcanos Maiores.',
    skip: 'Ir para o conteúdo',
    heading: 'Sua Matriz do Destino, individual ou de casal',
    intro: 'Comece pelo arcano no centro do seu mapa com a Regra v1.1 transparente. Em casal, comparem o centro de cada um com o centro compartilhado para abrir conversas mais leves e sinceras.',
    pair: 'Compatibilidade de casal',
    pairHref: '/pt/compatibilidade/',
    solo: 'Calcular minha matriz aqui',
    soloHref: '#calculadora-local',
    karmicLabel: 'Decifrar Cauda Cármica',
    karmicHref: '/pt/cauda-carmica/',
    moneyLabel: 'Calcular Linha do Dinheiro',
    moneyHref: '/pt/linha-do-dinheiro/',
    languageNote: 'Sem cadastro — cálculo 100% no seu navegador, com leitura editorial em português do Brasil.',
    badges: [
      'Sem cadastro — cálculo 100% no seu navegador',
      'Regra v1.1 aberta nos 22 Arcanos Maiores do tarô',
      'Pagamento único sem assinatura (US$ 9,99 / US$ 19,99 / US$ 29,99)',
    ],
    example: {
      number: 18,
      card: 'A Lua',
      prompt: 'Quando bate a insegurança, você prefere que eu só escute ou que a gente pense juntos numa saída?',
    },
    featuresTitle: 'Como ler a Matriz do Destino',
    features: [
      [
        'Comece pelos 22 Arcanos Maiores do tarô',
        'Observe o número no centro da sua matriz e traga o arquétipo para cenas reais da semana em casa, no trabalho e nas decisões de rotina.',
      ],
      [
        'Um centro em comum para conversar a dois',
        'Em vez de dar uma nota artificial de 0 a 100, a Matriz do Destino de casal mostra o tema que aproxima vocês e onde vale ajustar expectativas.',
      ],
      [
        'Cauda Cármica, Linha do Amor e Linha do Dinheiro',
        'Explore cada linha separadamente no seu navegador para reconhecer padrões repetitivos e alinhar prioridades de tempo, afeto e dinheiro.',
      ],
      [
        'Privacidade real sem criar conta',
        'Todo o cálculo roda localmente no celular ou computador. Suas datas de nascimento não são enviadas ao servidor nem ficam expostas no endereço da página.',
      ],
    ],
    stepsTitle: 'Como começar em três passos',
    steps: [
      'Digite sua data de nascimento na calculadora local abaixo ou teste primeiro com a data de exemplo.',
      'Veja seu centro, Cauda Cármica, Linha do Dinheiro e Ano Pessoal 2027, ou abra a página de Compatibilidade de casal.',
      'Gere seu espelho emocional grátis em português do Brasil e escolha uma pergunta concreta para refletir ou conversar hoje.',
    ],
    reportTitle: 'Relatórios PDF completos (pagamento único)',
    offer: (personal, couples, family) =>
      `A calculadora e as amostras são grátis. Se você quiser o Relatório PDF completo com pagamento único em dólar (sem assinatura), escolha ${personal} Individual, ${couples} Casal ou ${family} Família (até 5 mapas no cofre local). Veja o exemplo antes de comprar.`,
    sample: 'Ver relatório de exemplo',
    faqTitle: 'Perguntas frequentes sobre a Matriz do Destino',
    faq: [
      {
        q: 'Quais dados preciso informar para calcular minha Matriz do Destino grátis?',
        a: 'Apenas sua data de nascimento para a matriz individual e duas datas para a Compatibilidade de casal. Não precisa informar hora nem cidade de nascimento, nem fazer cadastro.',
      },
      {
        q: 'Podemos testar a calculadora antes de colocar nossas datas?',
        a: 'Sim. Vocês podem explorar o exemplo pronto para conhecer o centro, a Cauda Cármica e a Linha do Dinheiro antes de digitar as próprias datas.',
      },
      {
        q: 'Minhas datas de nascimento ficam salvas em algum servidor?',
        a: 'Não. Todo o cálculo acontece 100% no seu navegador. Ao gerar o espelho editorial Soul-Mirror, enviamos apenas números derivados dos Arcanos (1 a 22), nunca sua data nem seu nome.',
      },
      {
        q: 'A matriz de casal gera uma nota ou porcentagem de compatibilidade?',
        a: 'Não. O centro do casal aponta um dos 22 Arcanos Maiores como ponto de partida para diálogo — sem rótulos fechados nem previsões sobre o futuro do relacionamento.',
      },
      {
        q: 'Como funciona a Cauda Cármica e posso buscar meus 3 números sem informar aniversário?',
        a: 'A Cauda Cármica reúne três arcanos (D2-D1-D), como 18-9-9, 9-9-18 e 18-6-6. Na nossa página de Cauda Cármica você pode calcular pela data ou digitar seus três números direto.',
      },
      {
        q: 'A Linha do Dinheiro prevê renda ou substitui orientação financeira?',
        a: 'Não. Ela serve como espelho simbólico para revisar hábitos de trabalho, precificação e prioridades financeiras — nunca substitui consultoria financeira.',
      },
      {
        q: 'Existe mensalidade ou assinatura automática nos relatórios?',
        a: 'Não existe assinatura. Os relatórios digitais opcionais têm pagamento único em dólar: US$ 9,99 Individual, US$ 19,99 Casal ou US$ 29,99 Família, com política de reembolso de 7 dias.',
      },
      {
        q: 'Por que o centro do casal difere da soma direta dos dois centros individuais?',
        a: 'Na Regra v1.1 primeiro combinamos os quatro vértices externos de cada mapa e, a partir dessa fusão, calculamos o centro do casal com cada redução visível passo a passo.',
      },
    ],
    disclaimer:
      'Apenas para reflexão simbólica e autoconhecimento; não substitui aconselhamento médico, jurídico, financeiro nem faz previsões garantidas.',
    policies: 'Privacidade, termos e reembolso',
  },
  de: {
    title: 'Schicksalsmatrix berechnen mit den 22 Arkana | ArcanaPair',
    description: 'Berechnen Sie Ihre Schicksalsmatrix aus dem Geburtsdatum. Entdecken Sie die 22 Arkana des Tarot und vergleichen Sie als Paar zwei Geburtsdaten.',
    skip: 'Zum Inhalt',
    heading: 'Welche Zahl steht im Zentrum Ihrer Schicksalsmatrix?',
    intro: 'Ihr Geburtsdatum bestimmt, welche Tarotkarte im Zentrum Ihrer Matrix steht. Vergleichen Sie als Paar Ihre beiden Karten mit der gemeinsamen Karte. Welche Deutung passt zu Ihrem Alltag?',
    pair: 'Als Paar vergleichen',
    pairHref: '/compatibility',
    solo: 'Meine Matrix berechnen',
    soloHref: '/',
    languageNote: 'Die Rechner und Berichte sind auf Englisch.',
    badges: ['Berechnung im Browser', 'Kostenloser Paarvergleich', 'Rechenweg einsehbar'],
    example: {
      number: 4,
      card: 'Der Herrscher',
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
    offer: (personal, couples, family) =>
      `Die Grundberechnung ist kostenlos. Der digitale Einzelbericht „Personal“ kostet einmalig ${personal}, der Paarbericht „Couples“ ${couples} und „Family“ ${family}. Sie schließen kein Abo ab. Prüfen Sie vor dem Kauf den englischen Musterbericht.`,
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
