import type { ArcanaNumber } from '../types/matrix';

export type SupportedSoulMirrorLocale = 'en' | 'es' | 'pt-BR';

export interface LocalizedArcanaInfo {
  readonly number: ArcanaNumber;
  readonly roman: string;
  readonly title: string;
  readonly keyword: string;
  readonly moneyHint: string;
  readonly loveHint: string;
}

export interface LocalizedKarmicTailInfo {
  readonly title: string;
  readonly corePattern: string;
  readonly shadowLoop: string;
  readonly growthInvitation: string;
  readonly relationalEcho: string;
  readonly weeklyStep: string;
}

export const ARCANA_I18N_ES: Record<ArcanaNumber, LocalizedArcanaInfo> = {
  1: {
    number: 1,
    roman: 'I',
    title: 'El Mago',
    keyword: 'iniciativa consciente',
    moneyHint: 'oficio visible, propuestas claras y criterio propio al fijar precios',
    loveHint: 'pedir con claridad en lugar de resolver todo en silencio',
  },
  2: {
    number: 2,
    roman: 'II',
    title: 'La Suma Sacerdotisa',
    keyword: 'discernimiento sereno',
    moneyHint: 'investigación paciente, cuentas escritas y reservas tranquilas',
    loveHint: 'escucha sin prisa y permiso para pensar antes de responder',
  },
  3: {
    number: 3,
    roman: 'III',
    title: 'La Emperatriz',
    keyword: 'abundancia cultivada',
    moneyHint: 'cuidado práctico, calidad duradera y ahorro automático',
    loveHint: 'calidez cotidiana sin cargar con todo el trabajo invisible',
  },
  4: {
    number: 4,
    roman: 'IV',
    title: 'El Emperador',
    keyword: 'estructura confiable',
    moneyHint: 'acuerdos por escrito, responsabilidades nítidas y revisión mensual',
    loveHint: 'cumplir promesas sin esconder el afecto detrás de la agenda',
  },
  5: {
    number: 5,
    roman: 'V',
    title: 'El Hierofante',
    keyword: 'principios compartidos',
    moneyHint: 'formación continua, transparencia contable y metas con sentido',
    loveHint: 'respeto intelectual y curiosidad genuina ante otra perspectiva',
  },
  6: {
    number: 6,
    roman: 'VI',
    title: 'Los Enamorados',
    keyword: 'elección sincera',
    moneyHint: 'equilibrio entre disfrute compartido y límites claros de gasto',
    loveHint: 'expresar preferencias reales sin decir que sí por compromiso',
  },
  7: {
    number: 7,
    roman: 'VII',
    title: 'El Carro',
    keyword: 'impulso con dirección',
    moneyHint: 'metas concretas por etapas y enfoque sostenido en cada proyecto',
    loveHint: 'acompasar el ritmo cuando una conversación pide bajar la velocidad',
  },
  8: {
    number: 8,
    roman: 'VIII',
    title: 'La Justicia',
    keyword: 'reciprocidad clara',
    moneyHint: 'reparto proporcional, reglas transparentes y cero cuentas ocultas',
    loveHint: 'acuerdos directos sobre tiempo y tareas sin llevar marcador en silencio',
  },
  9: {
    number: 9,
    roman: 'IX',
    title: 'El Ermitaño',
    keyword: 'profundidad serena',
    moneyHint: 'oficio duradero, decisiones sobrias y poco ruido en el presupuesto',
    loveHint: 'pausas breves para recargar energía seguidas de presencia real',
  },
  10: {
    number: 10,
    roman: 'X',
    title: 'La Rueda de la Fortuna',
    keyword: 'ritmo en cambio',
    moneyHint: 'automatizar reservas en meses buenos para vivir los ciclos con calma',
    loveHint: 'combinar espontaneidad con un ritual semanal confiable',
  },
  11: {
    number: 11,
    roman: 'XI',
    title: 'La Fuerza',
    keyword: 'temple con ternura',
    moneyHint: 'constancia sostenible, reservas firmes y evitar el agotamiento',
    loveHint: 'pedir apoyo a tiempo antes de cargar presión hasta estallar',
  },
  12: {
    number: 12,
    roman: 'XII',
    title: 'El Colgado',
    keyword: 'mirada distinta',
    moneyHint: 'límites sanos al tiempo no remunerado y generosidad con medida',
    loveHint: 'elegir reciprocidad real en vez de postergarte siempre',
  },
  13: {
    number: 13,
    roman: 'XIII',
    title: 'La Transformación',
    keyword: 'renovación honesta',
    moneyHint: 'cerrar gastos obsoletos y dirigir recursos a etapas vivas',
    loveHint: 'soltar un hábito gastado en acuerdo mutuo sin cortes bruscos',
  },
  14: {
    number: 14,
    roman: 'XIV',
    title: 'La Templanza',
    keyword: 'proporción paciente',
    moneyHint: 'asignaciones equilibradas, constancia y calma financiera diaria',
    loveHint: 'decir verdades directas con tono sereno sin suavizar de más',
  },
  15: {
    number: 15,
    roman: 'XV',
    title: 'El Diablo',
    keyword: 'franqueza magnética',
    moneyHint: 'ambición canalizada con topes escritos contra compras impulsivas',
    loveHint: 'nombrar el deseo y la vulnerabilidad sin poner pruebas de lealtad',
  },
  16: {
    number: 16,
    roman: 'XVI',
    title: 'La Torre',
    keyword: 'verdad sin adornos',
    moneyHint: 'fondo de emergencia sólido, cero deudas ocultas y revisión honesta',
    loveHint: 'hablar de las grietas pequeñas a tiempo antes de acumular tensión',
  },
  17: {
    number: 17,
    roman: 'XVII',
    title: 'La Estrella',
    keyword: 'claridad inspirada',
    moneyHint: 'unir visión creativa con pagos fijos automatizados y orden simple',
    loveHint: 'cuidar la ilusión diaria con un gesto concreto compartido',
  },
  18: {
    number: 18,
    roman: 'XVIII',
    title: 'La Luna',
    keyword: 'sensibilidad profunda',
    moneyHint: 'ver ingresos y gastos en una sola hoja clara para calmar la mente',
    loveHint: 'pedir hechos claros y cálidos antes de imaginar silencios',
  },
  19: {
    number: 19,
    roman: 'XIX',
    title: 'El Sol',
    keyword: 'calidez transparente',
    moneyHint: 'generosidad planificada sobre reservas previas bien cuidadas',
    loveHint: 'dar espacio tanto a la alegría visible como a los días cansados',
  },
  20: {
    number: 20,
    roman: 'XX',
    title: 'El Juicio',
    keyword: 'memoria y renovación',
    moneyHint: 'escribir reglas financieras propias libres de guiones familiares heredados',
    loveHint: 'separar la conversación de hoy de viejas heridas del pasado',
  },
  21: {
    number: 21,
    roman: 'XXI',
    title: 'El Mundo',
    keyword: 'horizonte amplio',
    moneyHint: 'sistemas sencillos que sostengan proyectos globales y tiempo libre',
    loveHint: 'cerrar acuerdos cotidianos pequeños para disfrutar la amplitud',
  },
  22: {
    number: 22,
    roman: 'XXII',
    title: 'El Loco',
    keyword: 'ligereza con presencia',
    moneyHint: 'pagos esenciales en piloto automático para moverse sin sobresaltos',
    loveHint: 'sumar humor y frescura junto a un acuerdo sencillo que respira',
  },
};

export const ARCANA_I18N_PT_BR: Record<ArcanaNumber, LocalizedArcanaInfo> = {
  1: {
    number: 1,
    roman: 'I',
    title: 'O Mago',
    keyword: 'iniciativa consciente',
    moneyHint: 'ofício visível, propostas objetivas e autonomia para precificar',
    loveHint: 'pedir com clareza em vez de assumir todo o plano sozinho',
  },
  2: {
    number: 2,
    roman: 'II',
    title: 'A Sacerdotisa',
    keyword: 'discernimento sereno',
    moneyHint: 'pesquisa paciente, contas registradas e reserva tranquila',
    loveHint: 'escuta sem pressa e espaço para pensar antes de responder',
  },
  3: {
    number: 3,
    roman: 'III',
    title: 'A Imperatriz',
    keyword: 'abundância cultivada',
    moneyHint: 'cuidado prático, qualidade duradoura e poupança automática',
    loveHint: 'afeto concreto sem carregar todo o trabalho invisível da casa',
  },
  4: {
    number: 4,
    roman: 'IV',
    title: 'O Imperador',
    keyword: 'estrutura confiável',
    moneyHint: 'combinados por escrito, contas organizadas e revisão mensal',
    loveHint: 'cumprir promessas sem esconder o carinho atrás da agenda',
  },
  5: {
    number: 5,
    roman: 'V',
    title: 'O Hierofante',
    keyword: 'princípios compartilhados',
    moneyHint: 'estudo contínuo, clareza financeira e metas coerentes',
    loveHint: 'respeito intelectual e curiosidade genuína pelo ponto de vista do outro',
  },
  6: {
    number: 6,
    roman: 'VI',
    title: 'Os Enamorados',
    keyword: 'escolha sincera',
    moneyHint: 'equilíbrio entre prazer compartilhado e teto mensal de gastos',
    loveHint: 'dizer o que você realmente quer sem concordar apenas para agradar',
  },
  7: {
    number: 7,
    roman: 'VII',
    title: 'O Carro',
    keyword: 'direção e movimento',
    moneyHint: 'metas claras por etapa e foco consistente em cada entrega',
    loveHint: 'ajustar o ritmo quando a conversa pede calma antes da solução',
  },
  8: {
    number: 8,
    roman: 'VIII',
    title: 'A Justiça',
    keyword: 'reciprocidade limpa',
    moneyHint: 'divisão proporcional, regras claras e zero contas ocultas',
    loveHint: 'combinados diretos sobre tempo e rotina sem placar silencioso',
  },
  9: {
    number: 9,
    roman: 'IX',
    title: 'O Eremita',
    keyword: 'profundidade serena',
    moneyHint: 'trabalho de fôlego, escolhas sóbrias e orçamento sem excessos',
    loveHint: 'pausas breves para recarregar seguidas de presença inteira',
  },
  10: {
    number: 10,
    roman: 'X',
    title: 'A Roda da Fortuna',
    keyword: 'ritmo em mudança',
    moneyHint: 'reservas automáticas nos meses fortes para atravessar viradas em paz',
    loveHint: 'unir leveza e novidade a um ritual semanal confiável',
  },
  11: {
    number: 11,
    roman: 'XI',
    title: 'A Força',
    keyword: 'firmeza com gentileza',
    moneyHint: 'constância sustentável, reservas sólidas e proteção contra exaustão',
    loveHint: 'pedir ajuda cedo antes de segurar peso demais em silêncio',
  },
  12: {
    number: 12,
    roman: 'XII',
    title: 'O Pendurado',
    keyword: 'nova perspectiva',
    moneyHint: 'limites claros para tempo não remunerado e generosidade consciente',
    loveHint: 'escolher troca justa em vez de desaparecer nas demandas dos outros',
  },
  13: {
    number: 13,
    roman: 'XIII',
    title: 'A Transformação',
    keyword: 'renovação sincera',
    moneyHint: 'cortar gastos obsoletos e direcionar caixa para novos ciclos',
    loveHint: 'encerrar hábitos vencidos juntos em vez de romper de repente',
  },
  14: {
    number: 14,
    roman: 'XIV',
    title: 'A Temperança',
    keyword: 'medida paciente',
    moneyHint: 'divisão equilibrada de recursos, paciência e tranquilidade mensal',
    loveHint: 'falar verdades diretas com calma sem suavizar demais o pedido',
  },
  15: {
    number: 15,
    roman: 'XV',
    title: 'O Diabo',
    keyword: 'franqueza magnética',
    moneyHint: 'ambição bem direcionada com travas claras contra impulsos',
    loveHint: 'nomear desejo e insegurança sem criar testes de lealdade',
  },
  16: {
    number: 16,
    roman: 'XVI',
    title: 'A Torre',
    keyword: 'clareza sem disfarce',
    moneyHint: 'reserva de emergência firme, zero dívida escondida e conversa franca',
    loveHint: 'apontar pequenas rachaduras cedo antes que a pressão acumule',
  },
  17: {
    number: 17,
    roman: 'XVII',
    title: 'A Estrela',
    keyword: 'clareza inspirada',
    moneyHint: 'juntar visão criativa com contas essenciais no débito automático',
    loveHint: 'manter o encanto vivo com um gesto concreto na semana comum',
  },
  18: {
    number: 18,
    roman: 'XVIII',
    title: 'A Lua',
    keyword: 'sensibilidade profunda',
    moneyHint: 'enxergar entradas e saídas em uma única página simples',
    loveHint: 'pedir fatos claros com carinho antes de preencher o silêncio com medo',
  },
  19: {
    number: 19,
    roman: 'XIX',
    title: 'O Sol',
    keyword: 'calor transparente',
    moneyHint: 'generosidade planejada apoiada em reservas já construídas',
    loveHint: 'acolher tanto as conquistas alegres quanto os dias de cansaço',
  },
  20: {
    number: 20,
    roman: 'XX',
    title: 'O Julgamento',
    keyword: 'memória e recomeço',
    moneyHint: 'escrever regras financeiras próprias livres de medos herdados da família',
    loveHint: 'separar a conversa de hoje de mágoas antigas do passado',
  },
  21: {
    number: 21,
    roman: 'XXI',
    title: 'O Mundo',
    keyword: 'horizonte amplo',
    moneyHint: 'sistemas enxutos que financiam projetos abertos e tempo de respiro',
    loveHint: 'fechar pendências pequenas para aproveitar a liberdade a dois',
  },
  22: {
    number: 22,
    roman: 'XXII',
    title: 'O Louco',
    keyword: 'leveza com presença',
    moneyHint: 'contas essenciais automatizadas para manter o dia a dia leve',
    loveHint: 'trazer humor e frescor ao lado de um combinado simples e respirável',
  },
};

export function getLocalizedArcana(
  number: ArcanaNumber,
  locale: 'es' | 'pt-BR',
): LocalizedArcanaInfo {
  return locale === 'es' ? ARCANA_I18N_ES[number] : ARCANA_I18N_PT_BR[number];
}

export const FEATURED_KARMIC_TAILS_ES: Record<string, LocalizedKarmicTailInfo> = {
  '18-9-9': {
    title: 'La Lámpara Nocturna (Luna y doble Ermitaño)',
    corePattern:
      'Imaginación profunda de La Luna (18) resguardada detrás de una doble reserva de El Ermitaño (9-9): sientes mucho por dentro, pero dudas antes de compartir una frase vulnerable.',
    shadowLoop:
      'Cuando aparece la inseguridad, reescribes el mismo mensaje varias veces o te refugias en el silencio esperando no decir de más.',
    growthInvitation:
      'Bajar las conjeturas nocturnas a una frase corta y clara a la luz del día, sin exigirte explicar toda tu historia de una vez.',
    relationalEcho:
      'Tu pareja o tus cercanos pueden confundir tu necesidad de silencio con frialdad si no les avisas que solo necesitas una pausa breve.',
    weeklyStep:
      'Esta semana, envía un pedido concreto en menos de dos frases en lugar de editarlo cinco veces o dejarlo para después.',
  },
  '9-9-18': {
    title: 'La Linterna en la Niebla (doble Ermitaño y Luna)',
    corePattern:
      'Doble introspección de El Ermitaño (9-9) frente a la niebla imaginativa de La Luna (18): piensas con hondura, pero el exceso de análisis puede volver confuso lo que afuera es sencillo.',
    shadowLoop:
      'Dar vueltas en privado a una misma duda hasta que el silencio pesa más que la conversación real.',
    growthInvitation:
      'Contrastar tus hipótesis con un dato directo o una pregunta amable antes de sacar conclusiones definitivas.',
    relationalEcho:
      'Cuando compartes tu proceso en voz baja y sin prisa, la otra persona deja de adivinar qué pasa detrás de tu reserva.',
    weeklyStep:
      'Escribe en tres líneas una duda pendiente y pregúntala de frente con tono sereno antes de que termine la semana.',
  },
  '18-6-6': {
    title: 'El Doble Espejo del Afecto (Luna y doble Enamorados)',
    corePattern:
      'Sensibilidad de La Luna (18) combinada con el doble foco afectivo de Los Enamorados (6-6): buscas pertenencia real, pero a veces aceptas de más por miedo a perder calidez.',
    shadowLoop:
      'Decir que todo está bien para evitar roces mientras acumulas la duda de si el otro elegiría lo mismo sin que tú cedas.',
    growthInvitation:
      'Descubrir que una preferencia dicha con honestidad fortalece el vínculo mucho más que la complacencia silenciosa.',
    relationalEcho:
      'El cariño descansa cuando ambos pueden elegir con libertad sin temer que un desacuerdo pequeño enfríe la relación.',
    weeklyStep:
      'Esta semana expresa una preferencia sencilla — dónde comer o cómo descansar — sin pedir disculpas por tenerla.',
  },
  '15-20-5': {
    title: 'El Espejo Familiar (Diablo, Juicio y Hierofante)',
    corePattern:
      'Franqueza intensa de El Diablo (15), memoria familiar de El Juicio (20) y tradición de El Hierofante (5): aprendes a distinguir tus propios valores de los mandatos heredados.',
    shadowLoop:
      'Oscilar entre rebelarte con fuerza contra reglas viejas o exigirte cumplir expectativas ajenas para sentir pertenencia.',
    growthInvitation:
      'Construir acuerdos adultos y serenos donde la lealtad familiar no te impida elegir tu propio criterio.',
    relationalEcho:
      'En pareja, nombrar qué hábito viene de cada casa evita discutir por tradiciones invisibles.',
    weeklyStep:
      'Identifica una regla heredada sobre el tiempo o el dinero y decide qué parte conservas y qué parte actualizas.',
  },
  '6-17-11': {
    title: 'El Escenario Cuidado (Enamorados, Estrella y Fuerza)',
    corePattern:
      'Sensibilidad estética de Los Enamorados (6), visibilidad de La Estrella (17) y resistencia de La Fuerza (11): tienes talento para inspirar, pero conviene cuidar tu ritmo.',
    shadowLoop:
      'Exigirte brillar sin pausa hasta confundir el aplauso externo con el descanso real.',
    growthInvitation:
      'Sostener tu creatividad con horarios humanos, descansos reales y orgullo tranquilo por el proceso.',
    relationalEcho:
      'Quienes te quieren disfrutan más tu presencia relajada que una versión agotada intentando rendir al máximo.',
    weeklyStep:
      'Reserva una tarde esta semana sin métricas ni pendientes para disfrutar algo que hagas solo por gusto.',
  },
  '9-21-12': {
    title: 'El Horizonte Sin Enviar (patrón de pareja / variante)',
    corePattern:
      'En la Regla v1.1 de fecha única, las fechas que en calculadoras por pares dan 9-21-12 reducen a 18-3-12; sin embargo, 9-21-12 sí aparece de forma natural en matrices de Compatibilidad de pareja.',
    shadowLoop:
      'Postergar planes grandes por miedo a incomodar o quedarte en la antesala de un paso importante.',
    growthInvitation:
      'Convertir una visión amplia en un primer acuerdo concreto con fecha y pasos manejables.',
    relationalEcho:
      'En pareja, alinear la necesidad de espacio con un proyecto compartido devuelve ligereza.',
    weeklyStep:
      'Elige una idea guardada desde hace meses y da hoy un primer paso de quince minutos.',
  },
};

export const FEATURED_KARMIC_TAILS_PT_BR: Record<string, LocalizedKarmicTailInfo> = {
  '18-9-9': {
    title: 'A Lâmpada da Madrugada (Lua e duplo Eremita)',
    corePattern:
      'Imaginação intensa de A Lua (18) protegida por uma dupla reserva de O Eremita (9-9): você sente fundo por dentro, mas hesita antes de abrir o que realmente importa.',
    shadowLoop:
      'Quando bate a insegurança, você reescreve a mesma mensagem seis vezes ou se fecha em silêncio com medo de falar demais.',
    growthInvitation:
      'Trazer o que ficou girando à noite para uma frase simples e clara à luz do dia, sem precisar explicar tudo de uma vez.',
    relationalEcho:
      'Quem convive com você pode confundir sua necessidade de silêncio com distância se você não avisar que precisa apenas de uma pausa curta.',
    weeklyStep:
      'Nesta semana, envie um pedido direto em duas frases sem apagar e reescrever cinco vezes.',
  },
  '9-9-18': {
    title: 'A Lanterna na Neblina (duplo Eremita e Lua)',
    corePattern:
      'Dupla introspecção de O Eremita (9-9) diante da sensibilidade nebulosa de A Lua (18): você observa muito fundo, mas o excesso de silêncio pode embaralhar fatos simples.',
    shadowLoop:
      'Guardar uma dúvida por dias até a imaginação pesar mais do que a conversa real.',
    growthInvitation:
      'Conferir suas hipóteses com um fato simples ou uma pergunta direta antes de fechar um veredito.',
    relationalEcho:
      'Quando você compartilha seu tempo de pensar com franqueza, a outra pessoa para de tentar adivinhar o que houve.',
    weeklyStep:
      'Anote uma dúvida recorrente em três linhas e converse sobre ela com calma ainda nesta semana.',
  },
  '18-6-6': {
    title: 'O Espelho Duplo do Afeto (Lua e duplo Enamorados)',
    corePattern:
      'Sensibilidade de A Lua (18) somada ao duplo foco afetivo de Os Enamorados (6-6): você valoriza vínculo verdadeiro, mas às vezes cede demais para preservar o clima.',
    shadowLoop:
      'Dizer que está tudo bem para evitar atrito enquanto fica a dúvida silenciosa sobre ser escolhido por inteiro.',
    growthInvitation:
      'Perceber que expressar uma preferência clara fortalece a confiança muito mais do que agradar em silêncio.',
    relationalEcho:
      'O relacionamento fica mais leve quando os dois podem escolher com sinceridade sem medo de perder afeto.',
    weeklyStep:
      'Nesta semana, diga uma preferência simples — onde jantar ou como descansar — sem se desculpar por ela.',
  },
  '15-20-5': {
    title: 'O Espelho da Família (Diabo, Julgamento e Hierofante)',
    corePattern:
      'Intensidade franca de O Diabo (15), memória familiar de O Julgamento (20) e tradição de O Hierofante (5): o convite é diferenciar valores próprios de roteiros herdados.',
    shadowLoop:
      'Alternar entre rejeitar regras antigas de forma brusca ou se cobrar para corresponder a expectativas alheias.',
    growthInvitation:
      'Criar combinados adultos e serenos em que lealdade familiar e autonomia caminham juntas.',
    relationalEcho:
      'No casal, nomear o que veio da casa de cada um evita discussões sobre regras invisíveis.',
    weeklyStep:
      'Escolha um costume herdado sobre rotina ou dinheiro e decida o que faz sentido manter hoje.',
  },
  '6-17-11': {
    title: 'O Palco Sustentável (Enamorados, Estrela e Força)',
    corePattern:
      'Sensibilidade estética de Os Enamorados (6), brilho de A Estrela (17) e vigor de A Força (11): há talento para inspirar, desde que o descanso acompanhe o ritmo.',
    shadowLoop:
      'Tentar manter alto rendimento sem pausa até o cansaço apagar o prazer pelo que você cria.',
    growthInvitation:
      'Sustentar sua expressão com ritmo humano, pausas reais e cuidado com a própria energia.',
    relationalEcho:
      'Quem ama você prefere sua presença inteira e descansada a uma versão esgotada tentando dar conta de tudo.',
    weeklyStep:
      'Separe um período nesta semana sem metas nem cobranças apenas para curtir algo que te nutre.',
  },
  '9-21-12': {
    title: 'O Horizonte Adiado (padrão de casal / variante)',
    corePattern:
      'Na Regra v1.1 para data individual, datas que em calculadoras por pares geram 9-21-12 reduzem para 18-3-12; já na Matriz de Compatibilidade de casal, 9-21-12 surge naturalmente.',
    shadowLoop:
      'Adiar uma mudança importante para não incomodar ou ficar tempo demais apenas no planejamento.',
    growthInvitation:
      'Transformar uma ideia grande em um combinado concreto com primeiro passo pequeno e claro.',
    relationalEcho:
      'No casal, equilibrar espaço individual com planos em comum devolve entusiasmo.',
    weeklyStep:
      'Pegue um projeto parado há meses e dê um primeiro passo de quinze minutos hoje.',
  },
};

export function describeLocalizedKarmicTail(
  inner: ArcanaNumber,
  middle: ArcanaNumber,
  outer: ArcanaNumber,
  locale: 'es' | 'pt-BR',
): LocalizedKarmicTailInfo {
  const key = `${inner}-${middle}-${outer}`;
  const table = locale === 'es' ? FEATURED_KARMIC_TAILS_ES : FEATURED_KARMIC_TAILS_PT_BR;
  if (table[key]) return table[key];

  const aInner = getLocalizedArcana(inner, locale);
  const aMid = getLocalizedArcana(middle, locale);
  const aOuter = getLocalizedArcana(outer, locale);

  if (locale === 'es') {
    return {
      title: `${aInner.title}, ${aMid.title} y ${aOuter.title}`,
      corePattern: `Tu tríada ${key} enlaza la tendencia privada de ${aInner.roman} ${aInner.title} (${aInner.keyword}), el punto de fricción de ${aMid.roman} ${aMid.title} (${aMid.keyword}) y la expresión visible de ${aOuter.roman} ${aOuter.title}.`,
      shadowLoop: `Bajo cansancio, ${aInner.title} se encierra en su reflejo habitual mientras ${aMid.title} repite la misma fricción antes de que puedas decir lo que necesitas con calma.`,
      growthInvitation: `Unir el criterio de ${aInner.title} con una conversación directa y concreta ayuda a que ${aOuter.title} se exprese con serenidad y menos desgaste.`,
      relationalEcho: `Como el nodo interno D2 (${inner}) abre tu Línea del Amor, notar a tiempo el gesto de ${aInner.title} evita malentendidos en pareja.`,
      weeklyStep: `Dedica diez minutos esta semana a observar en qué momento aparece el reflejo de ${aMid.title} y cambia la respuesta por una frase directa y amable.`,
    };
  }

  return {
    title: `${aInner.title}, ${aMid.title} e ${aOuter.title}`,
    corePattern: `Sua tríade ${key} conecta o impulso interno de ${aInner.roman} ${aInner.title} (${aInner.keyword}), o ponto de atrito de ${aMid.roman} ${aMid.title} (${aMid.keyword}) e o padrão visível de ${aOuter.roman} ${aOuter.title}.`,
    shadowLoop: `No cansaço, ${aInner.title} recorre ao reflexo de proteção enquanto ${aMid.title} repete o mesmo atrito antes que você consiga pedir com clareza.`,
    growthInvitation: `Juntar a consciência de ${aInner.title} a uma fala objetiva e serena ajuda ${aOuter.title} a aparecer com mais leveza na rotina.`,
    relationalEcho: `Como o nó interno D2 (${inner}) abre sua Linha do Amor, reconhecer cedo o sinal de ${aInner.title} evita ruídos no relacionamento.`,
    weeklyStep: `Separe dez minutos nesta semana para perceber quando o hábito de ${aMid.title} surge e troque o silêncio por um pedido claro.`,
  };
}
