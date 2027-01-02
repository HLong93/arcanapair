import type { LocalizedSubpageKind, LocalizedSubpagePath, Wave1RouteLang } from '../lib/routes';

export interface CommercialFaqItem {
  readonly q: string;
  readonly a: string;
}

export interface CommercialPageSpec {
  readonly kind: LocalizedSubpageKind;
  readonly lang: Wave1RouteLang;
  readonly locale: 'es' | 'pt-BR';
  readonly path: LocalizedSubpagePath;
  readonly enPath: '/compatibility' | '/karmic-tail' | '/destiny-matrix-money-line-calculator/';
  readonly seoTitle: string;
  readonly seoDescription: string;
  readonly eyebrow: string;
  readonly h1: string;
  readonly lead: string;
  readonly badges: readonly [string, string, string];
  readonly breadcrumbName: string;
  readonly appName: string;
  readonly featureList: readonly string[];
  readonly faqs: readonly CommercialFaqItem[];
  readonly disclaimer: string;
}

export const ES_DISCLAIMER =
  'Solo para reflexión simbólica y exploración cultural; no constituye asesoramiento médico, legal, financiero ni predicción del futuro.';

export const PT_BR_DISCLAIMER =
  'Apenas para reflexão simbólica e autoconhecimento; não substitui aconselhamento médico, jurídico, financeiro nem faz previsões garantidas.';

export const COMMERCIAL_PAGE_SPECS: Record<LocalizedSubpagePath, CommercialPageSpec> = {
  '/es/compatibilidad/': {
    kind: 'compatibility',
    lang: 'es',
    locale: 'es',
    path: '/es/compatibilidad/',
    enPath: '/compatibility',
    seoTitle: 'Compatibilidad de Pareja Matriz del Destino Gratis | ArcanaPair',
    seoDescription:
      'Calcula gratis la Compatibilidad de pareja en la Matriz del Destino con dos fechas en tu navegador, sin registro. Incluye espejo Soul-Mirror en español.',
    eyebrow: 'Matriz de Pareja — Regla v1.1 abierta',
    h1: 'Calculadora de Compatibilidad de pareja en la Matriz del Destino',
    lead: 'Compara dos fechas de nacimiento en segundos directamente en tu navegador, sin hora ni registro. Explora el centro compartido de Los 22 Arcanos Mayores, su Cola Kármica común y un espejo editorial en español para conversar sin notas artificiales.',
    badges: [
      'Sin registro — cálculo 100% en tu navegador',
      'Fórmulas abiertas de la Regla v1.1 sin porcentaje falso',
      'Espejo Soul-Mirror gratis en español (US$19.99 edición completa opcional)',
    ],
    breadcrumbName: 'Compatibilidad de pareja',
    appName: 'Calculadora de Compatibilidad de pareja — Matriz del Destino | ArcanaPair',
    featureList: [
      'Cálculo local de Matriz de pareja con la Regla v1.1 y Los 22 Arcanos Mayores',
      'Contraste transparente entre suma directa de centros y centro fusionado E',
      'Espejo emocional Soul-Mirror gratis en español con cuatro lentes de relación',
      'Privacidad total: ninguna fecha de nacimiento sale de tu navegador',
    ],
    faqs: [
      {
        q: '¿Cómo se calcula la Compatibilidad de pareja en la Matriz del Destino?',
        a: 'Con la Regla v1.1 sumamos los cuatro vértices externos (A, B, C y D) de Persona A y Persona B, reducimos cada resultado entre 1 y 22 y derivamos el centro compartido E, la Línea del Amor L, el Puente M, la Línea del Dinero K y la Cola Kármica común.',
      },
      {
        q: '¿Esta calculadora asigna un porcentaje de compatibilidad o predice rupturas?',
        a: 'No. En lugar de reducir un vínculo a una calificación, muestra los arquetipos simbólicos que comparten para abrir conversaciones honestas sobre afecto, acuerdos domésticos y dinero.',
      },
      {
        q: '¿Necesitamos la hora o el lugar de nacimiento?',
        a: 'No. Solo hacen falta dos fechas de nacimiento del calendario gregoriano entre 1900 y 2100. Todo se calcula localmente en tu dispositivo sin crear cuenta.',
      },
      {
        q: '¿Qué incluye el informe digital de Parejas de US$19.99?',
        a: 'La calculadora y los dos primeros folios del espejo Soul-Mirror son gratuitos. La edición digital Parejas (US$19.99 pago único, sin suscripción) incluye los informes personales de ambos, la matriz combinada, guiones de reparación y formato imprimible en PDF. También existen US$9.99 Personal y US$29.99 Familia (hasta 5 cartas).',
      },
      {
        q: '¿Mis fechas se envían cuando genero el dossier Soul-Mirror en español?',
        a: 'Nunca. Tu navegador calcula las reducciones localmente y solo envía números derivados de los Arcanos (del 1 al 22), códigos de cola, lente elegida y año objetivo.',
      },
    ],
    disclaimer: ES_DISCLAIMER,
  },

  '/pt/compatibilidade/': {
    kind: 'compatibility',
    lang: 'pt',
    locale: 'pt-BR',
    path: '/pt/compatibilidade/',
    enPath: '/compatibility',
    seoTitle: 'Compatibilidade de Casal Matriz do Destino Grátis | ArcanaPair',
    seoDescription:
      'Calcule grátis a Compatibilidade de casal na Matriz do Destino com duas datas no navegador, sem cadastro. Inclui espelho Soul-Mirror em português do Brasil.',
    eyebrow: 'Matriz do Casal — Regra v1.1 transparente',
    h1: 'Calculadora de Compatibilidade de casal na Matriz do Destino',
    lead: 'Compare duas datas de nascimento grátis no seu navegador, sem horário nem cadastro. Descubra o centro compartilhado nos 22 Arcanos Maiores do tarô, a Cauda Cármica do casal e uma leitura editorial em português do Brasil sem notas artificiais.',
    badges: [
      'Sem cadastro — cálculo 100% no seu navegador',
      'Fórmulas abertas da Regra v1.1 sem nota artificial',
      'Espelho Soul-Mirror grátis em português (US$ 19,99 edição completa opcional)',
    ],
    breadcrumbName: 'Compatibilidade de casal',
    appName: 'Calculadora de Compatibilidade de casal — Matriz do Destino | ArcanaPair',
    featureList: [
      'Cálculo local da Matriz do Casal pela Regra v1.1 e 22 Arcanos Maiores',
      'Comparação transparente entre soma direta dos centros e centro fundido E',
      'Espelho emocional Soul-Mirror grátis em português do Brasil com quatro lentes',
      'Privacidade total: nenhuma data de nascimento sai do seu navegador',
    ],
    faqs: [
      {
        q: 'Como é calculada a Compatibilidade de casal na Matriz do Destino?',
        a: 'Na Regra v1.1 somamos os quatro vértices externos (A, B, C e D) de Pessoa A e Pessoa B, reduzimos cada valor para 1 a 22 e derivamos o centro do casal E, a Linha do Amor L, a Ponte M, a Linha do Dinheiro K e a Cauda Cármica compartilhada.',
      },
      {
        q: 'A calculadora dá uma porcentagem de compatibilidade ou prevê separação?',
        a: 'Não. Em vez de reduzir o relacionamento a uma nota, ela mostra os arquétipos simbólicos compartilhados para inspirar conversas sinceras sobre afeto, rotina e dinheiro.',
      },
      {
        q: 'Precisamos informar hora ou cidade de nascimento?',
        a: 'Não. Bastam duas datas de nascimento entre 1900 e 2100. Tudo roda localmente no seu celular ou computador, sem cadastro.',
      },
      {
        q: 'O que vem no Relatório PDF de Casal de US$ 19,99?',
        a: 'A calculadora e os dois primeiros fólios do Soul-Mirror são grátis. A edição Casal (US$ 19,99 pagamento único em dólar, sem assinatura) libera os dois relatórios individuais completos, a leitura combinada, roteiros de reparo e PDF para imprimir. Também há US$ 9,99 Individual e US$ 29,99 Família (até 5 mapas).',
      },
      {
        q: 'Nossas datas são enviadas ao servidor quando geramos o dossiê Soul-Mirror?',
        a: 'Nunca. O navegador faz as reduções localmente e envia somente os números derivados dos Arcanos (1 a 22), códigos de cauda, lente escolhida e ano de referência.',
      },
    ],
    disclaimer: PT_BR_DISCLAIMER,
  },

  '/es/cola-karmica/': {
    kind: 'karmic-tail',
    lang: 'es',
    locale: 'es',
    path: '/es/cola-karmica/',
    enPath: '/karmic-tail',
    seoTitle: 'Calculadora de Cola Kármica Gratis (18-9-9, 9-9-18) | ArcanaPair',
    seoDescription:
      'Calcula tu Cola Kármica en la Matriz del Destino por fecha de nacimiento o busca directo tus 3 números (18-9-9, 9-9-18, 18-6-6). Gratis y sin registro.',
    eyebrow: 'Decodificador de Cola Kármica — Regla v1.1',
    h1: 'Calculadora de Cola Kármica y consulta rápida de 3 números',
    lead: 'Calcula tu tríada D2-D1-D con tu fecha de nacimiento o busca directamente tus tres números sin ingresar fecha. Explora códigos frecuentes como 18-9-9, 9-9-18 y 18-6-6 con pasos claros de reflexión cotidiana.',
    badges: [
      'Sin registro — cálculo 100% en tu navegador',
      'Consulta directa con 3 números (sin fecha de nacimiento)',
      'Orden verificado D2-D1-D bajo la Regla v1.1 abierta',
    ],
    breadcrumbName: 'Cola Kármica',
    appName: 'Calculadora de Cola Kármica — Matriz del Destino | ArcanaPair',
    featureList: [
      'Cálculo local de Cola Kármica D2-D1-D desde tu fecha de nacimiento',
      'Búsqueda directa sin fecha para códigos como 18-9-9, 9-9-18 y 18-6-6',
      'Explicación clara de por qué cambia el significado al invertir el orden',
      'Espejo personal Soul-Mirror en español y pasos concretos de reflexión',
    ],
    faqs: [
      {
        q: '¿Cómo se calcula la Cola Kármica en la Matriz del Destino?',
        a: 'Reducimos día (A), mes (B) y año (C) a números del 1 al 22, calculamos el nodo externo D = R(A + B + C) y el centro E = R(A + B + C + D). Luego obtenemos el nodo interno D2 = R(D + E) y el nodo central D1 = R(D + D2), leyendo la tríada de adentro hacia afuera como D2-D1-D.',
      },
      {
        q: '¿Cuál es la diferencia entre la Cola Kármica 18-9-9 y la 9-9-18?',
        a: 'Cada posición cumple un papel distinto: D2 muestra la tendencia privada que abre tu Línea del Amor, D1 marca el punto de fricción repetitiva y D muestra lo visible afuera. En 18-9-9 la Luna (18) vive adentro tras doble reserva del Ermitaño (9-9); en 9-9-18 la introspección doble se enfrenta a la niebla externa de la Luna.',
      },
      {
        q: '¿Puedo buscar mi Cola Kármica si ya conozco mis 3 números?',
        a: 'Sí. Cambia a la pestaña «Ya conozco mis 3 números» y escribe cualquier tríada del 1 al 22 (como 18-9-9, 9-9-18 o 18-6-6) o toca uno de los accesos rápidos sin ingresar tu cumpleaños.',
      },
      {
        q: '¿Por qué en otra calculadora vi 9-21-12 y aquí sale 18-3-12?',
        a: 'Algunos sitios prerreducen A + B y C + D por separado antes de sumar el centro E. La Regla v1.1 suma los cuatro vértices en un solo paso, por lo que esas fechas individuales dan 18-3-12, mientras que 9-21-12 aparece naturalmente en matrices combinadas de pareja.',
      },
      {
        q: '¿La Cola Kármica demuestra vidas pasadas o diagnostica mi relación?',
        a: 'No. Es una herramienta simbólica de reflexión cultural para observar hábitos repetitivos y abrir conversaciones honestas; no sustituye terapia ni asesoramiento profesional.',
      },
    ],
    disclaimer: ES_DISCLAIMER,
  },

  '/pt/cauda-carmica/': {
    kind: 'karmic-tail',
    lang: 'pt',
    locale: 'pt-BR',
    path: '/pt/cauda-carmica/',
    enPath: '/karmic-tail',
    seoTitle: 'Calculadora de Cauda Cármica Grátis (18-9-9, 9-9-18) | ArcanaPair',
    seoDescription:
      'Calcule sua Cauda Cármica na Matriz do Destino pela data de nascimento ou busque seus 3 números direto (18-9-9, 9-9-18, 18-6-6). Grátis e sem cadastro.',
    eyebrow: 'Decodificador de Cauda Cármica — Regra v1.1',
    h1: 'Calculadora de Cauda Cármica e consulta rápida de 3 números',
    lead: 'Calcule sua tríade D2-D1-D com sua data de nascimento ou consulte seus três números direto sem informar aniversário. Veja leituras claras para códigos muito buscados como 18-9-9, 9-9-18 e 18-6-6.',
    badges: [
      'Sem cadastro — cálculo 100% no seu navegador',
      'Consulta direta por 3 números (sem precisar da data)',
      'Ordem transparente D2-D1-D pela Regra v1.1',
    ],
    breadcrumbName: 'Cauda Cármica',
    appName: 'Calculadora de Cauda Cármica — Matriz do Destino | ArcanaPair',
    featureList: [
      'Cálculo local da Cauda Cármica D2-D1-D pela data de nascimento',
      'Consulta rápida sem data para códigos como 18-9-9, 9-9-18 e 18-6-6',
      'Explicação direta da diferença entre ordens como 18-9-9 e 9-9-18',
      'Espelho individual Soul-Mirror em português do Brasil',
    ],
    faqs: [
      {
        q: 'Como calcular a Cauda Cármica na Matriz do Destino?',
        a: 'Reduzimos dia (A), mês (B) e ano (C) para valores entre 1 e 22, encontramos o nó externo D = R(A + B + C) e o centro E = R(A + B + C + D). Depois calculamos o nó interno D2 = R(D + E) e o nó central D1 = R(D + D2), lendo de dentro para fora como D2-D1-D.',
      },
      {
        q: 'Qual é a diferença entre a Cauda Cármica 18-9-9 e a 9-9-18?',
        a: 'Cada posição cumpre um papel: D2 revela o impulso íntimo que abre a Linha do Amor, D1 marca o ponto de atrito recorrente e D mostra o padrão visível por fora. Em 18-9-9, A Lua (18) fica protegida por duplo Eremita (9-9); em 9-9-18, a introspecção dupla encontra a neblina externa da Lua.',
      },
      {
        q: 'Posso consultar minha Cauda Cármica se eu já souber os 3 números?',
        a: 'Sim. Toque em «Já sei meus 3 números» e digite a sequência de 1 a 22 (como 18-9-9, 9-9-18 ou 18-6-6) ou escolha um dos atalhos prontos sem informar sua data.',
      },
      {
        q: 'Por que outra calculadora mostrou 9-21-12 e aqui aparece 18-3-12?',
        a: 'Alguns sites reduzem A + B e C + D em pares antes de somar o centro E. Na Regra v1.1 somamos os quatro vértices juntos, gerando 18-3-12 em mapas individuais, enquanto 9-21-12 surge naturalmente em matrizes de casal.',
      },
      {
        q: 'A Cauda Cármica comprova vidas passadas ou substitui terapia?',
        a: 'Não. É um recurso simbólico de autoconhecimento para observar hábitos repetidos com calma e nunca substitui acompanhamento psicológico, médico ou financeiro.',
      },
    ],
    disclaimer: PT_BR_DISCLAIMER,
  },

  '/es/linea-del-dinero/': {
    kind: 'money-line',
    lang: 'es',
    locale: 'es',
    path: '/es/linea-del-dinero/',
    enPath: '/destiny-matrix-money-line-calculator/',
    seoTitle: 'Línea del Dinero Matriz del Destino Gratis | ArcanaPair',
    seoDescription:
      'Calcula gratis tu Línea del Dinero (C2, M, K) en la Matriz del Destino con tu fecha de nacimiento. Fórmulas abiertas Regla v1.1, 100% en tu navegador.',
    eyebrow: 'Canal Financiero — Regla v1.1 abierta',
    h1: 'Calculadora de la Línea del Dinero en la Matriz del Destino',
    lead: 'Descubre tus tres nodos financieros (Entrada C2, Bisagra M y Amplificador K) con cada reducción a la vista. Identifica cómo se conectan tu vocación, tus bloqueos repetitivos y tu ritmo de trabajo sin salir de tu navegador.',
    badges: [
      'Sin registro — cálculo 100% en tu navegador',
      'Fórmulas verificables paso a paso: C2, M y K',
      'Informes completos opcionales US$9.99 / US$19.99 / US$29.99 (pago único)',
    ],
    breadcrumbName: 'Línea del Dinero',
    appName: 'Calculadora de la Línea del Dinero — Matriz del Destino | ArcanaPair',
    featureList: [
      'Cálculo local de los tres nodos de la Línea del Dinero: C2, M y K',
      'Trazado matemático transparente bajo la Regla v1.1 de Los 22 Arcanos Mayores',
      'Lectura simbólica de puerta de entrada, fricción central y flujo sostenible',
      'Espejo personal Soul-Mirror gratis en español sin subir tu fecha',
    ],
    faqs: [
      {
        q: '¿Cómo se calculan los tres números de la Línea del Dinero?',
        a: 'A partir de tu fecha reducimos A (día), B (mes), C (año), D = R(A + B + C) y el centro E = R(A + B + C + D). Luego obtenemos la entrada C2 = R(C + E), el nodo de vínculo D2 = R(D + E), la bisagra central M = R(D2 + C2) y el amplificador K = R(M + C2).',
      },
      {
        q: '¿Qué significa cada nodo (C2, M y K) en la Línea del Dinero?',
        a: 'C2 marca la puerta práctica y el oficio que abre oportunidades; M es la bisagra entre tu Línea del Amor y tus hábitos económicos donde suelen aparecer bloqueos; K describe el ritmo sostenible para sostener ingresos y orden financiero.',
      },
      {
        q: '¿Por qué la bisagra M aparece tanto en el amor como en el dinero?',
        a: 'Porque M nace de unir D2 (tu ancla de relaciones) con C2 (tu puerta material). Cuando tus límites afectivos o tu energía diaria están sobrecargados, ese desgaste suele reflejarse también en cómo cobras o gastas.',
      },
      {
        q: '¿Esta calculadora predice cuánto ganaré o reemplaza asesoría financiera?',
        a: 'No. Se ofrece únicamente para reflexión simbólica sobre talentos, organización y prioridades laborales; nunca constituye asesoramiento financiero ni promete ingresos.',
      },
      {
        q: '¿Cómo desbloqueo el informe completo si quiero profundizar?',
        a: 'La calculadora y el primer folio del espejo personal son gratuitos. Si deseas el informe PDF completo de pago único en USD (sin suscripción), puedes elegir US$9.99 Personal, US$19.99 Parejas o US$29.99 Familia.',
      },
    ],
    disclaimer: ES_DISCLAIMER,
  },

  '/pt/linha-do-dinheiro/': {
    kind: 'money-line',
    lang: 'pt',
    locale: 'pt-BR',
    path: '/pt/linha-do-dinheiro/',
    enPath: '/destiny-matrix-money-line-calculator/',
    seoTitle: 'Linha do Dinheiro Matriz do Destino Grátis | ArcanaPair',
    seoDescription:
      'Calcule grátis sua Linha do Dinheiro (C2, M, K) na Matriz do Destino pela data de nascimento. Fórmulas abertas Regra v1.1, 100% no seu navegador.',
    eyebrow: 'Canal Financeiro — Regra v1.1 aberta',
    h1: 'Calculadora da Linha do Dinheiro na Matriz do Destino',
    lead: 'Calcule os três nós da sua Linha do Dinheiro (Entrada C2, Dobradiça M e Amplificador K) com cada soma transparente. Entenda como trabalho, limites pessoais e prosperidade conversam direto no seu navegador, sem cadastro.',
    badges: [
      'Sem cadastro — cálculo 100% no seu navegador',
      'Passo a passo aberto da Regra v1.1: C2, M e K',
      'Relatórios completos opcionais US$ 9,99 / US$ 19,99 / US$ 29,99 (pagamento único)',
    ],
    breadcrumbName: 'Linha do Dinheiro',
    appName: 'Calculadora da Linha do Dinheiro — Matriz do Destino | ArcanaPair',
    featureList: [
      'Cálculo local dos três nós da Linha do Dinheiro: C2, M e K',
      'Reduções matemáticas verificáveis na Regra v1.1 dos 22 Arcanos Maiores',
      'Leitura simbólica da porta de entrada, ponto de bloqueio e ritmo financeiro',
      'Espelho individual Soul-Mirror grátis em português do Brasil sem enviar sua data',
    ],
    faqs: [
      {
        q: 'Como são calculados os três números da Linha do Dinheiro?',
        a: 'A partir da sua data reduzimos A (dia), B (mês), C (ano), D = R(A + B + C) e o centro E = R(A + B + C + D). Depois calculamos a entrada C2 = R(C + E), o nó afetivo D2 = R(D + E), a dobradiça M = R(D2 + C2) e o amplificador K = R(M + C2).',
      },
      {
        q: 'O que significa cada nó (C2, M e K) na Linha do Dinheiro?',
        a: 'C2 mostra a porta prática e o tipo de oferta que abre caminhos profissionais; M é a ponte entre relacionamentos e finanças onde costumam aparecer travas; K aponta o ritmo mais sustentável para organizar ganhos e escolhas.',
      },
      {
        q: 'Por que o nó M liga a Linha do Amor e a Linha do Dinheiro?',
        a: 'Porque M nasce da soma de D2 (base relacional) com C2 (porta material). Quando você exagera para agradar ou perde limites na rotina, esse padrão costuma aparecer também na forma de precificar e gastar.',
      },
      {
        q: 'A Linha do Dinheiro garante ganhos ou substitui orientação financeira?',
        a: 'Não. Ela é apenas um recurso simbólico de autoconhecimento para refletir sobre talentos, organização e rotina de trabalho; nunca substitui consultoria financeira.',
      },
      {
        q: 'Quanto custa o relatório completo e existe assinatura?',
        a: 'A calculadora e o primeiro fólio do espelho são grátis. Os relatórios completos são opcionais e têm pagamento único em dólar, sem assinatura: US$ 9,99 Individual, US$ 19,99 Casal ou US$ 29,99 Família.',
      },
    ],
    disclaimer: PT_BR_DISCLAIMER,
  },
};
