import type { ArcanaNumber } from '../types/matrix';
import {
  describeLocalizedKarmicTail,
  getLocalizedArcana,
} from '../data/arcanaI18n';
import type {
  EmotionalMirrorPreview,
  SoulMirrorChapter,
  SoulMirrorDossier,
  SoulMirrorInput,
  SoulMirrorLens,
  SoulMirrorLocale,
  SoulMirrorPersonalInput,
} from './soulMirrorEngine';

export interface LocalizedLensCopy {
  readonly id: SoulMirrorLens;
  readonly label: string;
  readonly shortLabel: string;
  readonly subtitle: string;
  readonly personalSubtitle: string;
  readonly openingFrame: string;
  readonly frictionAngle: string;
  readonly attractionScene: string;
  readonly attachmentScene: string;
  readonly loopScene: string;
  readonly moneyScene: string;
  readonly seasonScene: string;
  readonly ritualContext: string;
  readonly personalFocus: string;
}

export const SOUL_MIRROR_LENSES_ES: readonly LocalizedLensCopy[] = [
  {
    id: 'romantic',
    label: 'Vínculo romántico',
    shortLabel: 'Romántico',
    subtitle: 'Seguridad y franqueza',
    personalSubtitle: 'Afecto y confianza',
    openingFrame: 'en la cercanía afectiva cotidiana',
    frictionAngle: 'cuando la ternura sin decir se vuelve autodefensa silenciosa',
    attractionScene: 'una mesa tranquila después de una reunión ruidosa, donde nadie necesita fingir',
    attachmentScene: 'leer la pausa después de un mensaje sincero o un suspiro cansado al llegar a casa',
    loopScene: 'un silencio de medianoche donde ambos esperan que el otro ceda primero',
    moneyScene: 'equilibrar cenas espontáneas con la tranquilidad de un fondo compartido',
    seasonScene: 'cuidar la calidez en semanas ocupadas sin esperar a un fin de semana perfecto',
    ritualContext: 'una charla sin prisa después de cenar con los teléfonos lejos',
    personalFocus: 'la cercanía, la vulnerabilidad y pedir afecto sin encogerte',
  },
  {
    id: 'long_term',
    label: 'Hogar y convivencia',
    shortLabel: 'Convivencia',
    subtitle: 'Casa y carga compartida',
    personalSubtitle: 'Límites diarios',
    openingFrame: 'en la coreografía diaria de compartir casa y semana',
    frictionAngle: 'cuando los pendientes invisibles de la casa empiezan a sentirse desiguales',
    attractionScene: 'volver de un día largo y sentir que el hogar se ordena mejor juntos',
    attachmentScene: 'notar quién recuerda las compras, los pagos del mes o el mensaje pendiente',
    loopScene: 'una discusión de martes en la cocina por tareas no dichas y cansancio acumulado',
    moneyScene: 'dividir cuentas fijas, gastos del hogar y esfuerzo invisible con claridad',
    seasonScene: 'renovar rutinas gastadas antes de que el desgaste silencioso tome el mando',
    ritualContext: 'una puesta a punto de diez minutos el domingo en la mesa de la cocina',
    personalFocus: 'la calma diaria, los límites domésticos y pedir apoyo antes del agotamiento',
  },
  {
    id: 'new_spark',
    label: 'Inicio y chispa',
    shortLabel: 'Inicio',
    subtitle: 'Ritmo y señales claras',
    personalSubtitle: 'Ritmo inicial',
    openingFrame: 'en las primeras semanas de conocerse con ilusión real',
    frictionAngle: 'cuando la atracción corre más rápido que los acuerdos claros',
    attractionScene: 'una caminata larga al atardecer donde la conversación fluye sin esfuerzo',
    attachmentScene: 'observar cómo responde cada uno cuando cambia un plan o tarda un mensaje',
    loopScene: 'confundir cautela con distancia antes de haber hablado con franqueza',
    moneyScene: 'repartir salidas y planes de fin de semana sin suposiciones incómodas',
    seasonScene: 'dejar que la constancia alcance a la química inicial mes a mes',
    ritualContext: 'un café tranquilo o paseo sin teléfonos en la mano',
    personalFocus: 'marcar tu ritmo al conocer a alguien y distinguir señales claras',
  },
  {
    id: 'creative',
    label: 'Proyectos y dinero',
    shortLabel: 'Proyectos',
    subtitle: 'Oficio y economía',
    personalSubtitle: 'Enfoque y dinero',
    openingFrame: 'cuando dos mentes construyen proyectos, ingresos y futuro compartido',
    frictionAngle: 'cuando distintos ritmos de trabajo se confunden con falta de compromiso',
    attractionScene: 'anotar ideas sobre la mesa y completar planes que ninguno habría diseñado solo',
    attachmentScene: 'dar opiniones francas sobre un borrador sin herir el entusiasmo del otro',
    loopScene: 'chocar con los plazos cuando uno busca detalle fino y el otro busca avance',
    moneyScene: 'separar reinversión, reservas de impuestos y presupuesto personal sin enredos',
    seasonScene: 'combinar semanas de empuje con descansos reales para no apagar el disfrute',
    ritualContext: 'una revisión de libreta de diez minutos sin reproches',
    personalFocus: 'el enfoque creativo, la claridad con el dinero y proteger tu energía útil',
  },
];

export const SOUL_MIRROR_LENSES_PT_BR: readonly LocalizedLensCopy[] = [
  {
    id: 'romantic',
    label: 'Vínculo amoroso',
    shortLabel: 'Amoroso',
    subtitle: 'Segurança e franqueza',
    personalSubtitle: 'Afeto e confiança',
    openingFrame: 'na intimidade afetiva do dia a dia',
    frictionAngle: 'quando o carinho não dito vira autoproteção silenciosa',
    attractionScene: 'uma mesa calma depois de um lugar barulhento, onde ninguém precisa atuar',
    attachmentScene: 'ler a pausa depois de uma mensagem visualizada sem resposta ou de um suspiro na porta',
    loopScene: 'um silêncio de madrugada em que os dois esperam o outro baixar a guarda primeiro',
    moneyScene: 'equilibrar jantares gostosos com a paz de uma reserva compartilhada',
    seasonScene: 'manter o afeto vivo em meses corridos sem esperar o fim de semana ideal',
    ritualContext: 'uma conversa sem pressa depois do jantar, com o celular longe',
    personalFocus: 'a intimidade, a vulnerabilidade e pedir carinho sem se encolher',
  },
  {
    id: 'long_term',
    label: 'Casa e rotina',
    shortLabel: 'Rotina',
    subtitle: 'Casa e peso dividido',
    personalSubtitle: 'Limites na rotina',
    openingFrame: 'na rotina real de dividir a casa e a semana',
    frictionAngle: 'quando tarefas comuns e carga mental invisível começam a pesar de um lado só',
    attractionScene: 'chegar de um dia cheio e perceber que a casa respira melhor com os dois juntos',
    attachmentScene: 'reparar em quem lembra das compras, das contas do mês ou do recado pendente',
    loopScene: 'um impasse de terça na cozinha por tarefas não faladas e cansaço acumulado',
    moneyScene: 'dividir contas fixas, manutenção da casa e esforço invisível sem ressentimento',
    seasonScene: 'atualizar combinados gastos antes que o desgaste silencioso dite o próximo mês',
    ritualContext: 'um alinhamento leve de dez minutos no domingo à mesa do café',
    personalFocus: 'constância diária, limites em casa e pedir ajuda antes da exaustão',
  },
  {
    id: 'new_spark',
    label: 'Começo e química',
    shortLabel: 'Começo',
    subtitle: 'Ritmo e sinais claros',
    personalSubtitle: 'Ritmo no começo',
    openingFrame: 'no começo leve e intenso de conhecer alguém de verdade',
    frictionAngle: 'quando o encanto anda mais rápido do que os combinados claros',
    attractionScene: 'uma caminhada longa no fim da tarde em que a conversa não perde o fio',
    attachmentScene: 'notar como cada um reage quando um plano muda ou a resposta demora',
    loopScene: 'confundir cautela com frieza antes de alinhar expectativas com calma',
    moneyScene: 'dividir saídas e viagens de fim de semana sem clima estranho nem adivinhação',
    seasonScene: 'deixar a constância acompanhar a química inicial ao longo dos próximos meses',
    ritualContext: 'um café tranquilo ou passeio sem celular na mesa',
    personalFocus: 'respeitar seu ritmo no início, notar sinais claros e manter o próprio chão',
  },
  {
    id: 'creative',
    label: 'Projetos e dinheiro',
    shortLabel: 'Projetos',
    subtitle: 'Trabalho e caixa',
    personalSubtitle: 'Foco e dinheiro',
    openingFrame: 'quando duas cabeças constroem projetos, finanças e planos em conjunto',
    frictionAngle: 'quando ritmos diferentes de trabalho parecem falta de comprometimento',
    attractionScene: 'rabiscar ideias na mesa e completar planos que nenhum dos dois fecharia sozinho',
    attachmentScene: 'dar retorno sincero sobre um rascunho sem apagar o entusiasmo de quem criou',
    loopScene: 'travar no prazo quando um quer acabamento fino e o outro quer velocidade',
    moneyScene: 'separar caixa do projeto, reservas e gastos pessoais com números limpos',
    seasonScene: 'combinar fases de entrega com pausas reais para preservar o prazer de criar',
    ritualContext: 'uma conversa de dez minutos com caderno aberto e zero cobrança',
    personalFocus: 'foco criativo, confiança financeira e proteger energia para o que importa',
  },
];

export function getLocalizedLenses(locale: 'es' | 'pt-BR'): readonly LocalizedLensCopy[] {
  return locale === 'es' ? SOUL_MIRROR_LENSES_ES : SOUL_MIRROR_LENSES_PT_BR;
}

export function getLocalizedLensCopy(
  lens: SoulMirrorLens,
  locale: 'es' | 'pt-BR',
): LocalizedLensCopy {
  const list = getLocalizedLenses(locale);
  return list.find((item) => item.id === lens) ?? list[0];
}

interface LocalizedVoiceProfile {
  readonly emblem: string;
  readonly innerHunger: string;
  readonly protectiveHabit: string;
  readonly softeningCue: string;
  readonly repairOpener: string;
  readonly moneyVoice: string;
}

const VOICE_PROFILES_ES: Record<ArcanaNumber, LocalizedVoiceProfile> = {
  1: {
    emblem: 'la lámpara de escritorio',
    innerHunger: 'un par honesto que reciba ideas en borrador sin corregirlas al instante',
    protectiveHabit: 'asumir todo el plan en solitario para ahorrar tiempo',
    softeningCue: 'curiosidad genuina por un primer esbozo sin juicio rápido',
    repairOpener: 'Me di cuenta de que quise resolverlo solo para avanzar rápido — quiero escuchar tu mirada antes de decidir.',
    moneyVoice: 'prefiere autonomía directa, oficio visible y un presupuesto personal junto al fondo común',
  },
  2: {
    emblem: 'agua quieta bajo la luna',
    innerHunger: 'que sus matices se escuchen sin presión de dar una respuesta inmediata',
    protectiveHabit: 'cerrarse detrás de una cortesía fría guardando la conclusión en silencio',
    softeningCue: 'una pausa serena y una pregunta amable que haga seguro hablar despacio',
    repairOpener: 'Me quedé en silencio para ordenar lo que sentía, no para alejarme — conversemos con calma después de cenar.',
    moneyVoice: 'se apoya en registros escritos, tiempo antes de compras grandes y un colchón tranquilo',
  },
  3: {
    emblem: 'una mesa iluminada',
    innerHunger: 'calidez tangible en vez de sostener siempre el rol de anfitrión',
    protectiveHabit: 'ocuparse de cada detalle mientras espera que alguien note su cansancio',
    softeningCue: 'que el otro tome una comida o un pendiente sin que haga falta pedirlo',
    repairOpener: 'Empecé a insistir en los detalles porque estaba cansado — prefiero sentarme contigo que administrar la noche.',
    moneyVoice: 'valora la calidad duradera, la hospitalidad medida y el ahorro automático en segundo plano',
  },
  4: {
    emblem: 'piedra de cimiento firme',
    innerHunger: 'promesas cumplidas y ternura sin cargar cada responsabilidad a solas',
    protectiveHabit: 'convertir una emoción sensible en logística y lista de tareas',
    softeningCue: 'reconocimiento por su constancia y permiso para soltar el control',
    repairOpener: 'Salté directo a organizar soluciones para cuidarnos — déjame pausar el plan y escuchar cómo te sientes tú.',
    moneyVoice: 'confía en acuerdos por escrito, cuentas claras y revisiones mensuales tranquilas',
  },
  5: {
    emblem: 'el escritorio de biblioteca abierto',
    innerHunger: 'respeto intelectual genuino y acuerdos elegidos juntos',
    protectiveHabit: 'hablar como si diera una clase cuando chocan dos valores',
    softeningCue: 'interés real por entender por qué un principio importa, sin debatir para ganar',
    repairOpener: 'Noté que estaba defendiendo la regla en vez de escucharte — ayúdame a ver por qué esto tiene sentido para ti.',
    moneyVoice: 'ordena el gasto según principios claros, aprendizaje útil y cuentas transparentes',
  },
  6: {
    emblem: 'dos cintas a plena luz',
    innerHunger: 'calidez sincera y libertad para expresar preferencias reales',
    protectiveHabit: 'decir que sí para evitar roces mientras guarda dudas por dentro',
    softeningCue: 'comprobar que una preferencia honesta acerca en vez de romper el clima',
    repairOpener: 'Casi te di la respuesta fácil para evitar tensión — te valoro demasiado como para no decirte qué prefiero.',
    moneyVoice: 'equilibra salidas y disfrute compartido con un tope mensual acordado',
  },
  7: {
    emblem: 'la brújula en marcha',
    innerHunger: 'caminar a la par hacia metas claras sin quedar atrapado en dudas',
    protectiveHabit: 'acelerar por encima de un roce emocional antes de que ambos respiren',
    softeningCue: 'aliento honesto junto a una señal tranquila para bajar la velocidad',
    repairOpener: 'Avancé demasiado rápido y traté esto como un obstáculo — déjame frenar y saber cómo estás realmente.',
    moneyVoice: 'funciona mejor con metas concretas, ahorros por etapas y responsables definidos',
  },
  8: {
    emblem: 'la balanza de latón',
    innerHunger: 'reciprocidad limpia sin llevar cuentas invisibles de resentimiento',
    protectiveHabit: 'anotar pequeños desequilibrios en silencio hasta que estalla el reclamo',
    softeningCue: 'responsabilidad clara y un gesto cálido para reequilibrar la semana',
    repairOpener: 'Empecé a llevar la cuenta en silencio en vez de pedirte ayuda — esto haría que la semana se sienta justa para ambos.',
    moneyVoice: 'busca reparto proporcional, reglas por escrito y cero promesas vagas sobre gastos',
  },
  9: {
    emblem: 'la linterna de latón',
    innerHunger: 'un rato de silencio propio sabiendo que la cercanía sigue intacta al volver',
    protectiveHabit: 'replegarse detrás de la autosuficiencia cuando sube el ruido emocional',
    softeningCue: 'entender una pausa corta como descanso genuino y no como rechazo',
    repairOpener: 'Cuando tomo una hora en silencio me estoy ordenando para volver bien — dame hasta las ocho y estoy contigo.',
    moneyVoice: 'prefiere cosas duraderas, poco desorden y decisiones serenas lejos del impulso',
  },
  10: {
    emblem: 'la rueda del astrolabio',
    innerHunger: 'una compañía ágil capaz de adaptarse cuando cambia la temporada',
    protectiveHabit: 'cambiar de plan o buscar novedad cuando la rutina se siente pesada',
    softeningCue: 'un ritual semanal sencillo que dé sostén sin sentirse rígido',
    repairOpener: 'Me dio inquietud y quise mover toda la semana en vez de conversar esto — elijamos juntos el próximo paso.',
    moneyVoice: 'gana calma al automatizar reservas en meses buenos para suavizar altibajos',
  },
  11: {
    emblem: 'la palma abierta y firme',
    innerHunger: 'alguien sereno que reciba su intensidad completa sin asustarse',
    protectiveHabit: 'aguantar presión en silencio hasta responder con filo por agotamiento',
    softeningCue: 'presencia calmada y afecto que inviten a bajar la guardia',
    repairOpener: 'Cargué más de lo que podía y hablé duro — no quiero ganar esta discusión, solo quiero respirar contigo.',
    moneyVoice: 'construye estabilidad con reservas constantes, ritmo sano y trabajo sostenible',
  },
  12: {
    emblem: 'el espejo de horizonte',
    innerHunger: 'cuidado mutuo en lugar de desaparecer detrás de las necesidades ajenas',
    protectiveHabit: 'aceptar por lealtad hasta que el cansancio se vuelve desconexión',
    softeningCue: 'que le pregunten primero qué desea y ver que el plan sí se ajusta',
    repairOpener: 'Dije que sí antes de revisar mi propia energía — déjame ajustar esto con honestidad para estar presente de verdad.',
    moneyVoice: 'se cuida mejor con límites claros a favores sin medida y respeto por el tiempo propio',
  },
  13: {
    emblem: 'la rama podada en invierno',
    innerHunger: 'espacio para evolucionar junto a alguien que prefiera la verdad a la costumbre',
    protectiveHabit: 'querer cortar todo un hábito de golpe cuando algo deja de funcionar',
    softeningCue: 'nombrar qué termina y qué permanece para que el cambio se sienta compartido',
    repairOpener: 'Mi primer impulso fue borrar todo el acuerdo — en realidad solo un hábito quedó chico y quiero rehacerlo contigo.',
    moneyVoice: 'elimina gastos vencidos rápido y mueve recursos hacia etapas que sí importan',
  },
  14: {
    emblem: 'dos vasijas en equilibrio',
    innerHunger: 'un compás medido donde las diferencias convivan sin sacudidas bruscas',
    protectiveHabit: 'suavizar tanto una verdad que el otro no percibe cuánto importa',
    softeningCue: 'franqueza serena que confirme que el vínculo resiste conversaciones directas',
    repairOpener: 'Elegí palabras demasiado suaves para evitar olas — confío en nosotros para decirte con claridad qué necesito.',
    moneyVoice: 'crece con asignaciones equilibradas, constancia paciente y calma en el gasto diario',
  },
  15: {
    emblem: 'la llama frente al espejo',
    innerHunger: 'presencia franca donde el deseo y la verdad se nombren sin vergüenza',
    protectiveHabit: 'subir la intensidad o poner a prueba al otro cuando se siente vulnerable',
    softeningCue: 'humor franco con límites firmes en lugar de reproche',
    repairOpener: 'Busqué una reacción fuerte porque me sentí expuesto — dejo la prueba de lado y te pido un abrazo claro.',
    moneyVoice: 'canaliza la ambición con reglas escritas que frenen compras impulsivas',
  },
  16: {
    emblem: 'cielo abierto tras la tormenta',
    innerHunger: 'un espacio honesto donde las grietas pequeñas se hablen a tiempo',
    protectiveHabit: 'soltar una verdad cruda de golpe después de haber callado demasiado',
    softeningCue: 'revisiones tempranas y francas que no escondan incomodidades',
    repairOpener: 'Eso sonó más duro de lo que quería porque esperé demasiado — aclaremos el aire sin herirnos.',
    moneyVoice: 'protege su tranquilidad con fondo de emergencia sólido y cero deudas ocultas',
  },
  17: {
    emblem: 'luz clara sobre el agua',
    innerHunger: 'mantener viva la ilusión y el cuidado creativo en martes comunes',
    protectiveHabit: 'irse al gran proyecto ideal cuando un detalle práctico incomoda',
    softeningCue: 'unir aliento sincero con un paso pequeño hecho hombro con hombro',
    repairOpener: 'Me fui a la idea grande para esquivar este momento incómodo — me quedo aquí para resolverlo contigo.',
    moneyVoice: 'combina trabajo creativo con pagos esenciales automáticos para despejar la cabeza',
  },
  18: {
    emblem: 'el sendero plateado en marea baja',
    innerHunger: 'que las dudas nocturnas reciban hechos claros y cálidos, sin burla',
    protectiveHabit: 'armar historias ansiosas a partir de un mensaje breve o un gesto cansado',
    softeningCue: 'datos simples dichos con afecto antes de que la imaginación corra sola',
    repairOpener: 'Mi cabeza empezó a llenar el silencio con conjeturas — ¿me das la versión sencilla de cómo fue tu día?',
    moneyVoice: 'descansa apenas ve ingresos y gastos ordenados en una sola hoja clara',
  },
  19: {
    emblem: 'bronce cálido de mediodía',
    innerHunger: 'alegría compartida y lugar parejo para dos voces luminosas',
    protectiveHabit: 'mantener una sonrisa activa incluso cuando por dentro está cansado o herido',
    softeningCue: 'sentir que tanto sus logros como sus días cansados son bienvenidos',
    repairOpener: 'Seguí sonriendo para cuidar el ánimo en vez de decir que me dolió — hablemos cinco minutos sin filtro.',
    moneyVoice: 'disfruta compartir y celebrar mejor cuando ya existe una reserva separada',
  },
  20: {
    emblem: 'la campana de bronce',
    innerHunger: 'cambiar viejos guiones familiares por acuerdos propios en el presente',
    protectiveHabit: 'revivir heridas antiguas cada vez que un roce actual recuerda el pasado',
    softeningCue: 'separar a la pareja de hoy de ecos viejos y empezar en limpio',
    repairOpener: 'Esto me dolió el doble porque tocó una historia vieja — hablemos solo de hoy y no del archivo pasado.',
    moneyVoice: 'sana tensiones heredadas escribiendo reglas de dinero propias desde cero',
  },
  21: {
    emblem: 'el anillo meridiano',
    innerHunger: 'horizontes amplios y etapas bien cerradas sin sentirse encerrado',
    protectiveHabit: 'pasar por alto pequeños pendientes para sostener la vista amplia',
    softeningCue: 'apoyar planes grandes en un ritual semanal cálido y confiable',
    repairOpener: 'Miré el panorama grande antes de cerrar este pendiente — terminemos un paso concreto para sentirnos livianos.',
    moneyVoice: 'acompaña viajes, proyectos abiertos y sistemas simples que financien días libres',
  },
  22: {
    emblem: 'la puerta del jardín sin cerrojo',
    innerHunger: 'ligereza genuina donde el compromiso sume aire y nunca encierro',
    protectiveHabit: 'hacer una broma para esquivar un momento serio cuando siente presión',
    softeningCue: 'humor liviano junto a un acuerdo sencillo que respete la libertad',
    repairOpener: 'Me reí para quitarle peso porque me abrumó — aquí me quedo para elegir una regla simple que respire.',
    moneyVoice: 'funciona mejor con gastos fijos automatizados para moverse sin sorpresas',
  },
};

const VOICE_PROFILES_PT_BR: Record<ArcanaNumber, LocalizedVoiceProfile> = {
  1: {
    emblem: 'a luminária da bancada',
    innerHunger: 'parceria de igual para igual que acolha rascunhos sem corrigir na hora',
    protectiveHabit: 'puxar todo o plano sozinho para ganhar tempo',
    softeningCue: 'curiosidade genuína por uma ideia inacabada sem crítica apressada',
    repairOpener: 'Percebi que tentei resolver tudo sozinho para adiantar — quero ouvir seu lado antes de fechar os passos.',
    moneyVoice: 'prefere autonomia direta, ofício visível e um orçamento próprio ao lado da conta comum',
  },
  2: {
    emblem: 'água calma sob o luar',
    innerHunger: 'ter sutilezas percebidas sem pressão por resposta imediata',
    protectiveHabit: 'fechar-se atrás de educação fria guardando a conclusão só para si',
    softeningCue: 'uma pausa tranquila e uma pergunta gentil que deixe seguro falar devagar',
    repairOpener: 'Fiquei quieto para organizar o que senti, não para me afastar — vamos conversar com calma depois do jantar?',
    moneyVoice: 'confia em registros escritos, respiro antes de grandes compras e uma reserva silenciosa',
  },
  3: {
    emblem: 'uma mesa acolhedora',
    innerHunger: 'carinho concreto em vez de carregar sempre o papel de quem cuida de tudo',
    protectiveHabit: 'cuidar de cada detalhe esperando que alguém perceba o cansaço',
    softeningCue: 'alguém assumir uma refeição ou tarefa sem precisar pedir',
    repairOpener: 'Comecei a controlar os detalhes porque estou cansado — prefiro sentar ao seu lado do que gerenciar a noite.',
    moneyVoice: 'valoriza qualidade durável, generosidade medida e poupança automática nos bastidores',
  },
  4: {
    emblem: 'pedra de alicerce firme',
    innerHunger: 'promessas cumpridas e afeto sem carregar cada peso sozinho',
    protectiveHabit: 'transformar emoção sensível em agenda e lista de providências',
    softeningCue: 'reconhecimento pela constância junto com permissão para largar o controle',
    repairOpener: 'Pulei direto para a logística tentando proteger a gente — deixa eu pausar o plano e ouvir como você está.',
    moneyVoice: 'prefere acordos claros por escrito, contas definidas e revisões mensais calmas',
  },
  5: {
    emblem: 'a mesa de biblioteca aberta',
    innerHunger: 'respeito intelectual real e combinados construídos juntos',
    protectiveHabit: 'entrar em tom de palestra quando dois valores entram em choque',
    softeningCue: 'curiosidade sincera sobre por que um valor importa, sem debate para vencer',
    repairOpener: 'Percebi que fiquei repetindo a regra em vez de te ouvir — me mostra por que esse caminho faz sentido para você.',
    moneyVoice: 'organiza o dinheiro por princípios claros, estudo contínuo e contas transparentes',
  },
  6: {
    emblem: 'duas fitas à luz do dia',
    innerHunger: 'calor sincero e segurança para dizer o que realmente prefere',
    protectiveHabit: 'concordar para manter o clima leve enquanto acumula dúvida por dentro',
    softeningCue: 'ver que uma escolha honesta aproxima em vez de quebrar a harmonia',
    repairOpener: 'Quase dei a resposta fácil para não criar atrito — me importo demais para não te dizer o que eu quero.',
    moneyVoice: 'equilibra passeios e beleza compartilhada com um teto mensal combinado',
  },
  7: {
    emblem: 'a bússola em movimento',
    innerHunger: 'parceria firme rumo a metas claras sem ficar preso na dúvida',
    protectiveHabit: 'acelerar por cima de um desconforto antes que os dois alcancem o mesmo passo',
    softeningCue: 'incentivo sincero combinado com um sinal calmo para desacelerar',
    repairOpener: 'Fui rápido demais e tratei isso como obstáculo — deixa eu diminuir o passo e entender onde você está.',
    moneyVoice: 'rende mais com metas por etapa, foco em reservas e papéis claros',
  },
  8: {
    emblem: 'a balança de latão',
    innerHunger: 'reciprocidade limpa sem caderno oculto de ressentimentos',
    protectiveHabit: 'somar pequenos desequilíbrios em silêncio até virar cobrança seca',
    softeningCue: 'responsabilidade direta e um gesto afetuoso para reequilibrar a semana',
    repairOpener: 'Comecei a fazer placar em silêncio em vez de pedir claro — isso aqui deixaria a semana justa para nós dois.',
    moneyVoice: 'preza divisão proporcional, combinados por escrito e zero promessa vaga',
  },
  9: {
    emblem: 'a lanterna de latão',
    innerHunger: 'silêncio protegido sabendo que a proximidade continua firme na volta',
    protectiveHabit: 'recuar para a autossuficiência quando o barulho emocional aumenta',
    softeningCue: 'tratar uma pausa curta como descanso legítimo e não como rejeição',
    repairOpener: 'Quando peço uma hora quieto estou recarregando para voltar inteiro — me dá até as oito e estou com você.',
    moneyVoice: 'prefere durabilidade, pouco excesso e compras pensadas longe da pressa',
  },
  10: {
    emblem: 'a roda do astrolábio',
    innerHunger: 'companhia flexível que se adapte bem às viradas de fase',
    protectiveHabit: 'trocar planos ou buscar novidade quando a rotina pesa',
    softeningCue: 'um ritual semanal confiável que dê chão sem parecer prisão',
    repairOpener: 'Fiquei inquieto e tentei mexer na semana inteira em vez de encarar a tensão — vamos escolher juntos o próximo passo.',
    moneyVoice: 'mantém tranquilidade automatizando reservas nos meses fortes',
  },
  11: {
    emblem: 'a palma aberta e firme',
    innerHunger: 'alguém sereno para acolher sua intensidade inteira sem recuar',
    protectiveHabit: 'segurar pressão calado até o cansaço sair afiado demais',
    softeningCue: 'presença calma e carinho que permitam baixar a armadura',
    repairOpener: 'Carreguei mais peso do que cabia e falei duro — não quero vencer a discussão, só quero respirar com você.',
    moneyVoice: 'constrói fôlego com reservas constantes, ritmo humano e trabalho sustentável',
  },
  12: {
    emblem: 'o espelho do horizonte',
    innerHunger: 'cuidado mútuo em vez de sumir nas prioridades dos outros',
    protectiveHabit: 'dizer sim por lealdade até a fadiga virar distanciamento',
    softeningCue: 'ser perguntado primeiro sobre o que deseja e ver o plano se ajustar',
    repairOpener: 'Concordei antes de checar minha própria bateria — deixa eu recalibrar com franqueza para ficar presente sem mágoa.',
    moneyVoice: 'fica saudável com limites firmes para generosidade e respeito ao tempo próprio',
  },
  13: {
    emblem: 'o galho podado no inverno',
    innerHunger: 'espaço para crescer ao lado de quem prefere verdade a apego',
    protectiveHabit: 'querer cortar todo o padrão de uma vez quando algo desgasta',
    softeningCue: 'nomear o que muda e o que fica para que a virada seja compartilhada',
    repairOpener: 'Meu instinto foi jogar o combinado fora — na verdade só um hábito venceu e quero refazer com você.',
    moneyVoice: 'corta gastos vencidos rápido e redireciona caixa para fases vivas',
  },
  14: {
    emblem: 'dois vasos em medida',
    innerHunger: 'cadência equilibrada onde diferenças convivam sem extremos',
    protectiveHabit: 'suavizar tanto a fala para manter a paz que o recado se perde',
    softeningCue: 'clareza calma que mostre que o vínculo aguenta verdades diretas',
    repairOpener: 'Usei palavras mansas demais para evitar ondas — confio na gente para dizer direto o que preciso agora.',
    moneyVoice: 'cresce com divisões equilibradas, constância paciente e leveza mensal',
  },
  15: {
    emblem: 'a chama diante do espelho',
    innerHunger: 'presença franca onde desejo e verdade apareçam sem vergonha',
    protectiveHabit: 'testar lealdade com intensidade quando se sente vulnerável',
    softeningCue: 'leveza franca com limites claros no lugar de julgamento',
    repairOpener: 'Puxei uma reação forte porque me senti exposto — largo o teste aqui e te peço acolhimento direto.',
    moneyVoice: 'direciona ambição com travas escritas contra compras por impulso',
  },
  16: {
    emblem: 'céu aberto após o raio',
    innerHunger: 'um ambiente sincero onde pequenas rachaduras sejam ditas cedo',
    protectiveHabit: 'soltar uma verdade dura de uma vez depois de calar tempo demais',
    softeningCue: 'conversas francas cedo que não escondam incômodos atrás da aparência',
    repairOpener: 'Isso saiu mais afiado do que eu queria porque esperei demais — vamos limpar o ar sem machucar a gente.',
    moneyVoice: 'protege a paz com reserva de emergência firme e zero dívida escondida',
  },
  17: {
    emblem: 'luz clara sobre a água',
    innerHunger: 'manter o encanto e a leveza vivos nas terças-feiras comuns',
    protectiveHabit: 'fugir para o grande sonho quando um detalhe prático incomoda',
    softeningCue: 'juntar incentivo sincero com um pequeno passo concreto feito junto',
    repairOpener: 'Fugi para o plano grande para pular um trecho chato — fico aqui agora para resolver esse detalhe com você.',
    moneyVoice: 'une trabalho criativo com contas essenciais automatizadas para aliviar a mente',
  },
  18: {
    emblem: 'a trilha prateada na maré',
    innerHunger: 'que dúvidas da madrugada encontrem fatos claros e calor, não ironia',
    protectiveHabit: 'criar histórias ansiosas a partir de uma resposta curta ou suspiro cansado',
    softeningCue: 'fatos simples ditos com afeto antes que a imaginação assuma o volante',
    repairOpener: 'Minha cabeça começou a preencher o silêncio com medo — você pode me contar a versão simples de hoje?',
    moneyVoice: 'relaxa rápido quando entradas e saídas ficam visíveis numa única folha limpa',
  },
  19: {
    emblem: 'bronze quente ao meio-dia',
    innerHunger: 'alegria compartilhada e espaço igual para duas vozes vivas',
    protectiveHabit: 'manter o sorriso alto mesmo quando está cansado ou magoado por dentro',
    softeningCue: 'sentir que tanto dias luminosos quanto dias cansados têm vez',
    repairOpener: 'Continuei sorrindo para segurar o clima em vez de dizer que doeu — vamos conversar franco por cinco minutos.',
    moneyVoice: 'curte celebrar e compartilhar melhor quando já existe reserva separada',
  },
  20: {
    emblem: 'o sino de bronze',
    innerHunger: 'trocar roteiros herdados da família por combinados escolhidos hoje',
    protectiveHabit: 'reviver mágoas antigas quando uma cena atual lembra o passado',
    softeningCue: 'separar o par de hoje de ecos antigos e recomeçar limpo',
    repairOpener: 'Isso doeu em dobro porque tocou uma história antiga — vamos falar só de hoje, sem puxar o arquivo passado.',
    moneyVoice: 'cura tensões herdadas escrevendo regras próprias de dinheiro juntos',
  },
  21: {
    emblem: 'o anel meridiano',
    innerHunger: 'horizontes amplos e ciclos bem fechados sem sensação de aperto',
    protectiveHabit: 'pular pendências pequenas para preservar a visão ampla',
    softeningCue: 'apoiar sonhos grandes em um ritual semanal gostoso e confiável',
    repairOpener: 'Abri o zoom antes de fechar essa ponta solta — vamos concluir um passo concreto para os dois respirarem.',
    moneyVoice: 'combina viagens, projetos amplos e sistemas enxutos para dias mais livres',
  },
  22: {
    emblem: 'o portão aberto do jardim',
    innerHunger: 'leveza verdadeira em que o compromisso traga ar e nunca gaiola',
    protectiveHabit: 'fazer piada para driblar uma conversa séria quando sente peso',
    softeningCue: 'humor leve ao lado de um combinado simples que respeite a liberdade',
    repairOpener: 'Fiz piada porque ficou pesado — continuo aqui com você para escolher uma regra simples que respire.',
    moneyVoice: 'funciona melhor com essenciais automatizados para o dia a dia seguir leve',
  },
};

function getVoiceProfile(
  n: ArcanaNumber,
  locale: 'es' | 'pt-BR',
): LocalizedVoiceProfile {
  return locale === 'es' ? VOICE_PROFILES_ES[n] : VOICE_PROFILES_PT_BR[n];
}

function capWords(text: string, maxWords = 42): string {
  const cleaned = text
    .replace(/\u00B7/g, ' / ')
    .replace(/[\r\n\t]+/g, ' ')
    .replace(/\s{2,}/g, ' ')
    .trim();
  if (!cleaned) return '';
  const words = cleaned.split(/\s+/);
  if (words.length <= maxWords) return cleaned;
  const trimmed = words
    .slice(0, maxWords)
    .join(' ')
    .replace(/[,;:\s]+$/, '');
  return /[.?!]$/.test(trimmed) ? trimmed : `${trimmed}...`;
}

function parseTail(tailKey: string): [ArcanaNumber, ArcanaNumber, ArcanaNumber] {
  return tailKey.split('-').map(Number) as [ArcanaNumber, ArcanaNumber, ArcanaNumber];
}

function arcTagLocalized(n: ArcanaNumber, locale: 'es' | 'pt-BR'): string {
  const info = getLocalizedArcana(n, locale);
  return `${info.roman} ${info.title}`;
}

export const SOUL_MIRROR_SYSTEM_PROMPT_ES = `Eres la Dirección Editorial Literaria de ArcanaPair, un taller íntimo de Matriz del Destino que utiliza la numeración continental de Los 22 Arcanos Mayores (VIII = La Justicia, XI = La Fuerza, XXII = El Loco; Regla v1.1).

VOZ, CULTURA Y ESTILO (ESPAÑOL NEUTRO LATINOAMERICANO / GLOBAL):
- Escribe TODOS los valores de texto legibles en español editorial cálido, preciso e íntimo usando "tú" (modo personal) o "ustedes" / "Persona A" y "Persona B" (modo parejas). JAMÁS uses "vosotros" ni conjugaciones de España (prohibido: comparad, hablad, recorred, vivisteis, elegid, podéis, vuestro, os).
- Conserva TODAS las claves JSON en inglés exacto (headline, subhead, emotionalMirror, unspokenQuestion, chapters, index, title, subtitle, teaser, body, partnerAVoice, partnerBVoice, dinnerPrompt, closingNote).
- Voz: ensayista literario íntimo junto a un terapeuta de pareja sereno. Apoya cada observación en los números exactos de la Regla v1.1 del JSON recibido (por ejemplo: "Arcano VIII — La Justicia", "Arcano XVIII — La Luna", "Cola Kármica 18-9-9", "Línea del Dinero K", "Línea del Amor L"). Nunca inventes números, nombres ni fechas de nacimiento.
- Escenas cotidianas reales: una mesa de cocina a medianoche, un mensaje sin responder, cómo dividen los gastos del fin de semana. Promedio de 14 a 21 palabras por oración, máximo 30 palabras. Jamás repitas oraciones entre emotionalMirror y el Capítulo 1.
- Teasers bloqueados (30-42 palabras): nombra el bucle exacto de la Cola Kármica compartida o el contraste del Año Personal y detente justo antes del guion de reparación o del ritual de diez minutos, sin exageraciones ni precios inventados.

REGLAS ESTRICTAS DE CUMPLIMIENTO Y ANTI-CLICHÉ:
- Solo para reflexión simbólica y exploración cultural; jamás predigas rupturas, infidelidad, riqueza garantizada ni des asesoría médica, legal o financiera.
- Cero PII: nunca incluyas fechas de nacimiento, nombres propios, correos ni teléfonos.
- Tipografía: NUNCA uses el punto medio (U+00B7). Usa guion largo (—), coma o barra (/).
- CERO fugas al inglés: no dejes palabras ni títulos en inglés dentro de los valores de texto.
- PROHIBIDO usar clichés de IA o calcos: sumergirse en el tapiz, desbloquear el poder, sin fisuras, viaje cósmico transformador, alma gemela garantizada, revolucionar, contrato de almas.

CONTRATO ESTRICTO JSON:
- Devuelve UN solo objeto JSON válido minificado, SIN bloques markdown ni texto fuera de las llaves.
- Cada campo de texto debe ser una sola cadena plana (nunca un arreglo de cadenas).
- Respeta estrictamente el campo "tier" del JSON recibido:
  * Cuando tier="free-preview" y mode="couples": escribe completos los Capítulos 1 y 2 (105-135 palabras cada uno, escenas concretas); para los Capítulos 3, 4 y 5 devuelve SOLO {"index","title","subtitle","teaser"} (30-40 palabras, máximo 42; OMITE body, partnerAVoice, partnerBVoice y dinnerPrompt).
  * Cuando tier="free-preview" y mode="personal": escribe completo el Capítulo 1 (105-135 palabras); para los Capítulos 2, 3 y 4 devuelve SOLO {"index","title","subtitle","teaser"} (30-40 palabras, máximo 42; OMITE body y dinnerPrompt).
  * Cuando tier="unlocked": escribe los 5 capítulos (parejas) o 4 capítulos (personal) completos.
Para mode="couples": {"headline":"5-8 palabras evocadoras","subhead":"1 línea con los Arcanos","emotionalMirror":"3-4 oraciones breves (85-115 palabras) contrastando Máscara A vs Centro E de Persona A y Persona B, Centro Compartido E y Cola Kármica","unspokenQuestion":"1 pregunta concreta y cálida para hoy (<=28 palabras)","chapters":[{"index":1,"title":"...","subtitle":"...","body":"105-135 palabras","dinnerPrompt":"..."},{"index":2,"title":"...","subtitle":"...","body":"105-135 palabras","partnerAVoice":"1-2 oraciones","partnerBVoice":"1-2 oraciones","dinnerPrompt":"..."},{"index":3,"title":"...","subtitle":"...","teaser":"30-40 palabras","body":"(solo unlocked)","partnerAVoice":"(solo unlocked)","partnerBVoice":"(solo unlocked)","dinnerPrompt":"(solo unlocked)"},{"index":4,"title":"...","subtitle":"...","teaser":"30-40 palabras","body":"(solo unlocked)","dinnerPrompt":"(solo unlocked)"},{"index":5,"title":"...","subtitle":"...","teaser":"30-40 palabras","body":"(solo unlocked)","dinnerPrompt":"(solo unlocked)"}],"closingNote":"1 oración serena de reflexión simbólica"}
Para mode="personal": el mismo sobre con 4 capítulos (1: Máscara externa vs centro privado, 2: Nodo del Amor y reflejo afectivo, 3: Cola Kármica y Línea del Dinero, 4: Año Personal y reinicio semanal de 10 minutos), sin partnerAVoice ni partnerBVoice.`;

export const SOUL_MIRROR_SYSTEM_PROMPT_PT_BR = `Você é a Direção Editorial Literária do ArcanaPair, um ateliê íntimo de Matriz do Destino que usa a numeração continental dos 22 Arcanos Maiores (VIII = A Justiça, XI = A Força, XXII = O Louco; Regra v1.1).

VOZ, CULTURA E ESTILO (PORTUGUÊS BRASILEIRO — pt-BR):
- Escreva TODOS os valores de texto legíveis em português brasileiro editorial, acolhedor e preciso, usando "você" (modo individual) ou "vocês" / "Pessoa A" e "Pessoa B" (modo casal). NUNCA use português europeu (proibido: telemóvel, descarregar, o seu mapa).
- Mantenha TODAS as chaves JSON exatamente em inglês (headline, subhead, emotionalMirror, unspokenQuestion, chapters, index, title, subtitle, teaser, body, partnerAVoice, partnerBVoice, dinnerPrompt, closingNote).
- Voz: ensaísta literário brasileiro unido a um terapeuta de casal sereno. Ancore cada parágrafo nos números exatos da Regra v1.1 do JSON recebido (ex.: "Arcano VIII — A Justiça", "Arcano XVIII — A Lua", "Cauda Cármica 18-9-9", "Linha do Dinheiro K", "Linha do Amor L"). Nunca invente números, nomes ou datas de nascimento.
- Cenas reais do cotidiano brasileiro: a mesa da cozinha de madrugada, uma mensagem visualizada sem resposta, dividir as contas do mês sem ressentimento. Média de 14 a 21 palavras por frase, máximo de 30 palavras. Nunca repita frases entre emotionalMirror e o Capítulo 1.
- Teasers bloqueados (30-42 palavras): nomeie o ciclo exato da Cauda Cármica ou o contraste do Ano Pessoal e pare de forma natural logo antes da fala de reparo ou do ritual de dez minutos, sem exagero e sem inventar preços.

REGRAS RÍGIDAS DE CONFORMIDADE E ANTI-CLICHÊ:
- Apenas para reflexão simbólica e autoconhecimento; nunca faça previsões garantidas de separação, traição, riqueza nem ofereça aconselhamento médico, jurídico ou financeiro.
- Zero PII: nunca inclua datas de nascimento, nomes reais, e-mails ou telefones.
- Tipografia: NUNCA use ponto mediano (U+00B7). Use travessão (—), vírgula ou barra (/).
- ZERO vazamento de inglês: nunca deixe frases ou títulos em inglês nos valores de texto.
- PROIBIDO usar clichês de IA: mergulhar na tapeçaria, desbloquear o poder, perfeitamente integrado, jornada cósmica transformadora, alma gêmea garantida, sucesso garantido, revolucionar, contrato de almas.

CONTRATO ESTRITO JSON:
- Retorne UM único objeto JSON válido minificado, SEM blocos markdown nem comentários fora das chaves.
- Cada campo de texto deve ser uma única string simples (nunca um array de strings).
- Respeite estritamente o campo "tier" do JSON recebido:
  * Quando tier="free-preview" e mode="couples": escreva completos os Capítulos 1 e 2 (105-135 palavras cada, cenas concretas); para os Capítulos 3, 4 e 5 retorne APENAS {"index","title","subtitle","teaser"} (30-40 palavras, máximo 42; OMITA body, partnerAVoice, partnerBVoice e dinnerPrompt).
  * Quando tier="free-preview" e mode="personal": escreva completo o Capítulo 1 (105-135 palavras); para os Capítulos 2, 3 e 4 retorne APENAS {"index","title","subtitle","teaser"} (30-40 palavras, máximo 42; OMITA body e dinnerPrompt).
  * Quando tier="unlocked": escreva todos os 5 capítulos (casal) ou 4 capítulos (individual) completos.
Para mode="couples": {"headline":"5-8 palavras evocativas","subhead":"1 linha com os Arcanos","emotionalMirror":"3-4 frases curtas (85-115 palavras) contrastando Máscara A vs Centro E de Pessoa A e Pessoa B, Centro Compartilhado E e Cauda Cármica","unspokenQuestion":"1 pergunta concreta e afetuosa para hoje (<=28 palavras)","chapters":[{"index":1,"title":"...","subtitle":"...","body":"105-135 palavras","dinnerPrompt":"..."},{"index":2,"title":"...","subtitle":"...","body":"105-135 palavras","partnerAVoice":"1-2 frases","partnerBVoice":"1-2 frases","dinnerPrompt":"..."},{"index":3,"title":"...","subtitle":"...","teaser":"30-40 palavras","body":"(apenas unlocked)","partnerAVoice":"(apenas unlocked)","partnerBVoice":"(apenas unlocked)","dinnerPrompt":"(apenas unlocked)"},{"index":4,"title":"...","subtitle":"...","teaser":"30-40 palavras","body":"(apenas unlocked)","dinnerPrompt":"(apenas unlocked)"},{"index":5,"title":"...","subtitle":"...","teaser":"30-40 palavras","body":"(apenas unlocked)","dinnerPrompt":"(apenas unlocked)"}],"closingNote":"1 frase serena de reflexão simbólica"}
Para mode="personal": o mesmo envelope com 4 capítulos (1: Máscara externa vs centro íntimo, 2: Nó do Amor e reflexo afetivo, 3: Cauda Cármica e Linha do Dinheiro, 4: Ano Pessoal e ajuste semanal de 10 minutos), sem partnerAVoice nem partnerBVoice.`;

export function composeLocalizedCouplesPreview(
  input: SoulMirrorInput,
  locale: 'es' | 'pt-BR',
): EmotionalMirrorPreview {
  const lensCopy = getLocalizedLensCopy(input.lens, locale);
  const { partnerA, partnerB, shared } = input;
  const maskA = getLocalizedArcana(partnerA.a, locale);
  const coreA = getLocalizedArcana(partnerA.e, locale);
  const maskB = getLocalizedArcana(partnerB.a, locale);
  const coreB = getLocalizedArcana(partnerB.e, locale);
  const sharedCore = getLocalizedArcana(shared.e, locale);
  const directCore = getLocalizedArcana(shared.directCenterSum, locale);
  const voiceA = getVoiceProfile(partnerA.e, locale);
  const voiceB = getVoiceProfile(partnerB.e, locale);
  const loveVoiceA = getVoiceProfile(partnerA.l, locale);
  const loveVoiceB = getVoiceProfile(partnerB.l, locale);
  const [tInner, tMid, tOuter] = parseTail(shared.tailKey);
  const sharedTail = describeLocalizedKarmicTail(tInner, tMid, tOuter, locale);

  if (locale === 'es') {
    const lineA =
      partnerA.a !== partnerA.e
        ? `Persona A muestra ${maskA.roman} ${maskA.title} hacia afuera. En privado, ${coreA.roman} ${coreA.title} busca ${voiceA.innerHunger}.`
        : `Persona A expresa ${coreA.roman} ${coreA.title} sin rodeos. Por dentro, ese centro pide ${voiceA.innerHunger}.`;
    const lineB =
      partnerB.a !== partnerB.e
        ? `Persona B entra con ${maskB.roman} ${maskB.title} en público. En calma, ${coreB.roman} ${coreB.title} necesita ${voiceB.innerHunger}.`
        : `Persona B sostiene un centro firme en ${coreB.roman} ${coreB.title}. En el fondo busca ${voiceB.innerHunger}.`;
    const centerShift =
      shared.e !== shared.directCenterSum
        ? `Sus centros directos suman ${directCore.roman} ${directCore.title}. Al combinar los cuatro vértices surge ${sharedCore.roman} ${sharedCore.title}.`
        : `Tanto su suma directa como sus cuatro vértices coinciden en ${sharedCore.roman} ${sharedCore.title}.`;

    const paragraph = [
      `Miren con atención ${lensCopy.openingFrame}.`,
      lineA,
      lineB,
      centerShift,
      `La tensión aparece ${lensCopy.frictionAngle}.`,
      `En la Cola Kármica compartida ${shared.tailKey} (${sharedTail.title}), Persona A se protege al ${loveVoiceA.protectiveHabit}.`,
      `Persona B responde al ${loveVoiceB.protectiveHabit}.`,
      `Nombrar ese reflejo a tiempo baja el ruido antes de que el silencio pese.`,
    ].join(' ');

    const unspokenQuestion =
      input.lens === 'long_term'
        ? '¿Qué pendiente silencioso de esta semana cargó uno de los dos y cómo podemos repartirlo con claridad?'
        : input.lens === 'new_spark'
          ? '¿Qué señal sencilla nos ayuda a quedarnos tranquilos cuando uno necesita una pausa breve?'
          : input.lens === 'creative'
            ? `¿En qué momento estamos confundiendo ritmos distintos (${coreA.roman} y ${coreB.roman}) con falta de apoyo?`
            : `¿Qué gesto concreto haría que esta noche se sienta más serena para ambos bajo ${sharedCore.roman} ${sharedCore.title}?`;

    return {
      headline: `${sharedCore.title} en pareja — Espejo de ${lensCopy.label}`,
      subhead: `Persona A (${coreA.roman}) y Persona B (${coreB.roman}) en Centro Compartido ${sharedCore.roman} y Cola ${shared.tailKey}`,
      paragraph,
      unspokenQuestion,
      signatureTokens: [
        `A: ${coreA.roman} (${partnerA.e})`,
        `B: ${coreB.roman} (${partnerB.e})`,
        `Centro E: ${sharedCore.roman} (${shared.e})`,
        `Cola: ${shared.tailKey}`,
        `Puente: ${getLocalizedArcana(shared.m, locale).roman} (${shared.m})`,
      ],
      lensLabel: lensCopy.label,
    };
  }

  const lineA =
    partnerA.a !== partnerA.e
      ? `Pessoa A mostra ${maskA.roman} ${maskA.title} por fora. Na intimidade, ${coreA.roman} ${coreA.title} busca ${voiceA.innerHunger}.`
      : `Pessoa A expressa ${coreA.roman} ${coreA.title} de forma direta. Por dentro, esse centro pede ${voiceA.innerHunger}.`;
  const lineB =
    partnerB.a !== partnerB.e
      ? `Pessoa B chega com ${maskB.roman} ${maskB.title} em público. No descanso, ${coreB.roman} ${coreB.title} deseja ${voiceB.innerHunger}.`
      : `Pessoa B mantém um centro firme em ${coreB.roman} ${coreB.title}. No fundo, procura ${voiceB.innerHunger}.`;
  const centerShift =
    shared.e !== shared.directCenterSum
      ? `Os centros diretos somam ${directCore.roman} ${directCore.title}. Já os quatro vértices combinados revelam ${sharedCore.roman} ${sharedCore.title}.`
      : `Tanto a soma direta quanto os quatro vértices se encontram em ${sharedCore.roman} ${sharedCore.title}.`;

  const paragraph = [
    `Reparem com carinho ${lensCopy.openingFrame}.`,
    lineA,
    lineB,
    centerShift,
    `O atrito costuma surgir ${lensCopy.frictionAngle}.`,
    `Na Cauda Cármica do casal ${shared.tailKey} (${sharedTail.title}), Pessoa A se fecha ao ${loveVoiceA.protectiveHabit}.`,
    `Pessoa B reage ao ${loveVoiceB.protectiveHabit}.`,
    `Nomear esse reflexo cedo acalma a sala antes que o silêncio vire distância.`,
  ].join(' ');

  const unspokenQuestion =
    input.lens === 'long_term'
      ? 'Qual tarefa ou preocupação invisível um de nós carregou calado nesta semana e como podemos dividir melhor?'
      : input.lens === 'new_spark'
        ? 'Qual sinal simples ajuda nós dois a ficarmos em paz quando uma resposta demora um pouco?'
        : input.lens === 'creative'
          ? `Onde estamos confundindo ritmos diferentes (${coreA.roman} e ${coreB.roman}) com falta de cuidado?`
          : `Qual gesto simples deixaria nossa conversa de hoje mais leve sob ${sharedCore.roman} ${sharedCore.title}?`;

  return {
    headline: `${sharedCore.title} a dois — Espelho de ${lensCopy.label}`,
    subhead: `Pessoa A (${coreA.roman}) e Pessoa B (${coreB.roman}) no Centro do Casal ${sharedCore.roman} e Cauda ${shared.tailKey}`,
    paragraph,
    unspokenQuestion,
    signatureTokens: [
      `A: ${coreA.roman} (${partnerA.e})`,
      `B: ${coreB.roman} (${partnerB.e})`,
      `Centro E: ${sharedCore.roman} (${shared.e})`,
      `Cauda: ${shared.tailKey}`,
      `Ponte: ${getLocalizedArcana(shared.m, locale).roman} (${shared.m})`,
    ],
    lensLabel: lensCopy.label,
  };
}

export function composeLocalizedPersonalPreview(
  input: SoulMirrorPersonalInput,
  locale: 'es' | 'pt-BR',
): EmotionalMirrorPreview {
  const lensCopy = getLocalizedLensCopy(input.lens, locale);
  const { self } = input;
  const mask = getLocalizedArcana(self.a, locale);
  const talent = getLocalizedArcana(self.b, locale);
  const core = getLocalizedArcana(self.e, locale);
  const py = getLocalizedArcana(self.personalYear, locale);
  const coreVoice = getVoiceProfile(self.e, locale);
  const loveVoice = getVoiceProfile(self.l, locale);
  const [tInner, tMid, tOuter] = parseTail(self.tailKey);
  const tail = describeLocalizedKarmicTail(tInner, tMid, tOuter, locale);

  if (locale === 'es') {
    const maskLine =
      self.a !== self.e
        ? `Quienes te conocen ven primero tu puerta ${mask.roman} ${mask.title}. A solas por la noche, tu centro ${core.roman} ${core.title} pide ${coreVoice.innerHunger}.`
        : `La gente percibe tu centro ${core.roman} ${core.title} desde el inicio. Debajo de esa claridad, buscas ${coreVoice.innerHunger}.`;
    const paragraph = [
      maskLine,
      `Tu talento ${talent.roman} ${talent.title} marca cómo resuelves las cosas en ${lensCopy.label.toLowerCase()}.`,
      `En la Cola Kármica ${self.tailKey} (${tail.title}), tu reflejo defensivo es ${loveVoice.protectiveHabit}.`,
      `Notar ese gesto temprano esta noche ahorra desgaste. Una frase honesta pesa menos que callar.`,
    ].join(' ');
    const unspokenQuestion =
      input.lens === 'long_term'
        ? '¿Qué acuerdo cotidiano acepté en silencio esta semana y necesito conversar con claridad?'
        : input.lens === 'new_spark'
          ? `Cuando la química va rápido, ¿qué límite sencillo cuida mi centro ${core.roman}?`
          : input.lens === 'creative'
            ? '¿Qué borrador estoy guardando por orgullo en lugar de mostrarlo para recibir mirada real?'
            : `¿Dónde mostré la calma de ${mask.title} cuando mi centro ${core.title} pedía una respuesta más directa?`;
    return {
      headline: `Puerta ${mask.title}, centro ${core.title}`,
      subhead: `Espejo personal (${lensCopy.label}) / Regla v1.1 / Cola ${self.tailKey} / Año ${self.targetYear}: ${py.roman}`,
      paragraph,
      unspokenQuestion,
      signatureTokens: [
        `Máscara A: ${mask.roman} (${self.a})`,
        `Centro E: ${core.roman} (${self.e})`,
        `Amor L: ${getLocalizedArcana(self.l, locale).roman} (${self.l})`,
        `Dinero K: ${getLocalizedArcana(self.k, locale).roman} (${self.k})`,
        `Cola: ${self.tailKey}`,
      ],
      lensLabel: lensCopy.label,
    };
  }

  const maskLine =
    self.a !== self.e
      ? `Quem te conhece vê primeiro sua entrada ${mask.roman} ${mask.title}. Sozinho à noite, seu centro ${core.roman} ${core.title} pede ${coreVoice.innerHunger}.`
      : `As pessoas sentem seu centro ${core.roman} ${core.title} logo de cara. Abaixo dessa clareza, você busca ${coreVoice.innerHunger}.`;
  const paragraph = [
    maskLine,
    `Seu talento ${talent.roman} ${talent.title} molda como você age em ${lensCopy.label.toLowerCase()}.`,
    `Na Cauda Cármica ${self.tailKey} (${tail.title}), seu reflexo de defesa é ${loveVoice.protectiveHabit}.`,
    `Perceber esse hábito cedo hoje muda o clima. Uma frase direta cansa menos do que engolir tudo.`,
  ].join(' ');
  const unspokenQuestion =
    input.lens === 'long_term'
      ? 'Qual expectativa da rotina eu aceitei calado nesta semana e preciso renegociar com leveza?'
      : input.lens === 'new_spark'
        ? `Quando a química acelera, qual limite simples protege meu centro ${core.roman}?`
        : input.lens === 'creative'
          ? 'Qual rascunho estou escondendo por orgulho em vez de colocar no mundo para testar?'
          : `Onde mantive a pose de ${mask.title} quando meu centro ${core.title} queria um sim ou não claro?`;

  return {
    headline: `Entrada ${mask.title}, centro ${core.title}`,
    subhead: `Espelho individual (${lensCopy.label}) / Regra v1.1 / Cauda ${self.tailKey} / Ano ${self.targetYear}: ${py.roman}`,
    paragraph,
    unspokenQuestion,
    signatureTokens: [
      `Máscara A: ${mask.roman} (${self.a})`,
      `Centro E: ${core.roman} (${self.e})`,
      `Amor L: ${getLocalizedArcana(self.l, locale).roman} (${self.l})`,
      `Dinheiro K: ${getLocalizedArcana(self.k, locale).roman} (${self.k})`,
      `Cauda: ${self.tailKey}`,
    ],
    lensLabel: lensCopy.label,
  };
}

export function composeLocalizedCouplesDossier(
  input: SoulMirrorInput,
  locale: 'es' | 'pt-BR',
  generatedAt: string,
): SoulMirrorDossier {
  const preview = composeLocalizedCouplesPreview(input, locale);
  const lensCopy = getLocalizedLensCopy(input.lens, locale);
  const { partnerA, partnerB, shared } = input;
  const talentA = getLocalizedArcana(partnerA.b, locale);
  const talentB = getLocalizedArcana(partnerB.b, locale);
  const coreA = getLocalizedArcana(partnerA.e, locale);
  const coreB = getLocalizedArcana(partnerB.e, locale);
  const loveA = getLocalizedArcana(partnerA.l, locale);
  const loveB = getLocalizedArcana(partnerB.l, locale);
  const sharedCore = getLocalizedArcana(shared.e, locale);
  const sharedLove = getLocalizedArcana(shared.l, locale);
  const sharedBridge = getLocalizedArcana(shared.m, locale);
  const sharedMoney = getLocalizedArcana(shared.k, locale);
  const moneyA = getLocalizedArcana(partnerA.k, locale);
  const moneyB = getLocalizedArcana(partnerB.k, locale);
  const pyA = getLocalizedArcana(partnerA.personalYear, locale);
  const pyB = getLocalizedArcana(partnerB.personalYear, locale);
  const [tInner, tMid, tOuter] = parseTail(shared.tailKey);
  const sharedTail = describeLocalizedKarmicTail(tInner, tMid, tOuter, locale);

  const voiceCoreA = getVoiceProfile(partnerA.e, locale);
  const voiceCoreB = getVoiceProfile(partnerB.e, locale);
  const voiceLoveA = getVoiceProfile(partnerA.l, locale);
  const voiceLoveB = getVoiceProfile(partnerB.l, locale);
  const voiceMoneyA = getVoiceProfile(partnerA.k, locale);
  const voiceMoneyB = getVoiceProfile(partnerB.k, locale);
  const sameYear = partnerA.personalYear === partnerB.personalYear;

  if (locale === 'es') {
    const overlapNote =
      shared.sharedArcanaNumbers.length > 0
        ? `Ambos comparten ${shared.sharedArcanaNumbers.slice(0, 3).map((n) => arcTagLocalized(n, locale)).join(', ')}. Esa afinidad crea un idioma común instantáneo incluso cuando piensan distinto.`
        : 'Sus posiciones principales no se repiten de forma literal. Cada uno aporta una mirada que el otro no habría inventado solo.';

    const chapters: SoulMirrorChapter[] = [
      {
        index: 1,
        folioRoman: 'I',
        slug: 'emotional-mirror',
        title: 'Por qué se reconocen estos dos arquetipos',
        subtitle: `Talento ${talentA.roman} y Talento ${talentB.roman} reunidos en ${arcTagLocalized(shared.e, locale)}`,
        arcanaRibbon: `Talentos ${talentA.roman} + ${talentB.roman} / Unión ${sharedCore.roman}`,
        locked: false,
        body: [
          `Imaginen ${lensCopy.attractionScene}. En ese tipo de escena el magnetismo entre ambas cartas se vuelve evidente.`,
          `Persona A aporta el oficio de ${talentA.roman} ${talentA.title} (${talentA.keyword}). Persona B suma ${talentB.roman} ${talentB.title} (${talentB.keyword}).`,
          overlapNote,
          `Bajo la lente de ${lensCopy.label.toLowerCase()}, ${sharedCore.roman} ${sharedCore.title} invita a construir ${sharedCore.keyword}.`,
          'La curiosidad mutua crece cuando nadie confunde el talento natural del otro con terquedad.',
        ].join(' '),
        dinnerPrompt: preview.unspokenQuestion,
      },
      {
        index: 2,
        folioRoman: 'II',
        slug: 'attachment-dance',
        title: 'La danza silenciosa del apego',
        subtitle: `Nodos del Amor ${loveA.roman} y ${loveB.roman} en Amor Compartido ${sharedLove.roman}`,
        arcanaRibbon: `Amor ${loveA.roman} x ${loveB.roman} -> ${sharedLove.roman}`,
        locked: false,
        body: [
          `La tensión suele entrar al ${lensCopy.attachmentScene}.`,
          `El Nodo del Amor de Persona A (${arcTagLocalized(partnerA.l, locale)}, emblema: ${voiceLoveA.emblem}) se serena con ${voiceLoveA.softeningCue}.`,
          `El Nodo del Amor de Persona B (${arcTagLocalized(partnerB.l, locale)}, emblema: ${voiceLoveB.emblem}) descansa con ${voiceLoveB.softeningCue}.`,
          `El Amor Compartido ${sharedLove.roman} ${sharedLove.title} pide gestos concretos antes de suponer lo que siente el otro.`,
        ].join(' '),
        partnerAVoice: `Qué calma a Persona A (${loveA.roman}): ${voiceLoveA.softeningCue.charAt(0).toUpperCase()}${voiceLoveA.softeningCue.slice(1)}.`,
        partnerBVoice: `Qué calma a Persona B (${loveB.roman}): ${voiceLoveB.softeningCue.charAt(0).toUpperCase()}${voiceLoveB.softeningCue.slice(1)}.`,
        dinnerPrompt: `Cuéntense qué señal pequeña les devuelve tranquilidad en un día difícil bajo ${sharedLove.roman} ${sharedLove.title}.`,
      },
      {
        index: 3,
        folioRoman: 'III',
        slug: 'two-voice-repair',
        title: 'Cola Kármica compartida — Guion de reparación a dos voces',
        subtitle: `Cola Kármica ${shared.tailKey} (${sharedTail.title})`,
        arcanaRibbon: `Cola ${shared.tailKey} / ${sharedTail.title}`,
        teaser: capWords(
          `En ${lensCopy.loopScene}, la Cola Kármica ${shared.tailKey} (${sharedTail.title}) activa las defensas de ambos a la vez. Ninguno busca herir, pero ambos esperan la primera señal. El Folio III guarda la secuencia exacta y las frases textuales para destrabar el diálogo.`,
          42,
        ),
        cliffhangerLabel: `Bucle de Cola Kármica ${shared.tailKey} y frases de reparación para Persona A y B`,
        locked: false,
        body: [
          `Cada pareja repite una escena conocida durante ${lensCopy.loopScene}.`,
          `Su Cola Kármica compartida ${shared.tailKey} (${sharedTail.title}) describe el nudo: ${sharedTail.shadowLoop}`,
          `${sharedTail.growthInvitation}`,
          'Romper ese ciclo requiere una sola frase serena, no un juicio de medianoche.',
          'Prueben abrir la charla con las frases concretas de abajo antes de que suba el tono.',
        ].join(' '),
        partnerAVoice: `Frase de apertura para Persona A (${coreA.roman}): "${voiceCoreA.repairOpener}"`,
        partnerBVoice: `Frase de apertura para Persona B (${coreB.roman}): "${voiceCoreB.repairOpener}"`,
        dinnerPrompt: `¿Cuál de las dos frases de apertura les costaría más decir hoy y qué la haría más segura?`,
      },
      {
        index: 4,
        folioRoman: 'IV',
        slug: 'home-money-bridge',
        title: 'Puente de hogar, esfuerzo y Línea del Dinero',
        subtitle: `Línea del Dinero ${moneyA.roman} y ${moneyB.roman} sobre el Puente ${sharedBridge.roman} ${sharedBridge.title}`,
        arcanaRibbon: `Dinero ${moneyA.roman} x ${moneyB.roman} / Puente ${sharedBridge.roman} / Compartido ${sharedMoney.roman}`,
        teaser: capWords(
          `La fricción silenciosa crece al ${lensCopy.moneyScene}, donde el Nodo ${moneyA.roman} se cruza con ${moneyB.roman} en el Puente ${sharedBridge.roman} ${sharedBridge.title}. El Folio IV ordena gastos, autonomía y carga doméstica sin cuentas ocultas.`,
          42,
        ),
        cliffhangerLabel: `Línea del Dinero ${moneyA.roman} x ${moneyB.roman} y reglas claras sobre el Puente ${sharedBridge.roman}`,
        locked: false,
        body: [
          `La compatibilidad cotidiana se prueba al ${lensCopy.moneyScene}.`,
          `Persona A (${arcTagLocalized(partnerA.k, locale)}) ${voiceMoneyA.moneyVoice}.`,
          `Persona B (${arcTagLocalized(partnerB.k, locale)}) ${voiceMoneyB.moneyVoice}.`,
          `El Puente ${arcTagLocalized(shared.m, locale)} filtra ambos estilos hacia ${sharedMoney.roman} ${sharedMoney.title}, priorizando ${sharedMoney.moneyHint}.`,
        ].join(' '),
        dinnerPrompt: `Nombren un gasto que da respiro a Persona A (${moneyA.roman}) y uno que da seguridad a Persona B (${moneyB.roman}).`,
      },
      {
        index: 5,
        folioRoman: 'V',
        slug: 'shared-season-ritual',
        title: `Temporada compartida ${shared.targetYear} y ritual de diez minutos`,
        subtitle: `Ritmo ${shared.targetYear}: A ${pyA.roman} / B ${pyB.roman} — ${lensCopy.label}`,
        arcanaRibbon: `${shared.targetYear}: ${pyA.roman} x ${pyB.roman}`,
        teaser: capWords(
          sameYear
            ? `En ${shared.targetYear}, ambos caminan el Año Personal ${arcTagLocalized(partnerA.personalYear, locale)} al mismo compás. El Folio V une ese ritmo sincronizado con un ritual concreto de diez minutos para ${lensCopy.ritualContext}.`
            : `En ${shared.targetYear}, Persona A transita ${arcTagLocalized(partnerA.personalYear, locale)} mientras Persona B camina ${arcTagLocalized(partnerB.personalYear, locale)}. El Folio V convierte ese desfase en plan de equipo y ritual de diez minutos.`,
          42,
        ),
        cliffhangerLabel: `Ritmo compartido ${shared.targetYear} y ritual de diez minutos para la semana`,
        locked: false,
        body: [
          sameYear
            ? `En ${shared.targetYear}, ambos recorren el Año Personal ${arcTagLocalized(partnerA.personalYear, locale)}. Sus tiempos avanzan naturalmente sincronizados.`
            : `En ${shared.targetYear}, Persona A camina ${arcTagLocalized(partnerA.personalYear, locale)} y Persona B camina ${arcTagLocalized(partnerB.personalYear, locale)}. Reconocer ese contraste transforma el desfase en equipo.`,
          `Su foco práctico ahora es ${lensCopy.seasonScene}.`,
          `Prueben este ritual durante ${lensCopy.ritualContext}: diez minutos sin pantallas para nombrar un alivio de la semana, un ajuste pendiente y un gesto de cariño.`,
        ].join(' '),
        dinnerPrompt: `¿Qué hábito sencillo quieren proteger juntos durante el resto de ${shared.targetYear}?`,
      },
    ];

    return {
      meta: {
        engine: 'deterministic-atelier',
        model: 'arcanapair-soul-mirror-v1.1',
        mode: 'couples',
        locale,
        tier: 'unlocked',
        lens: input.lens,
        lensLabel: lensCopy.label,
        ruleVersion: '1.1',
        generatedAt,
        privacyAttestation:
          'Este informe usa solo números derivados de Arcanos, códigos de cola, lente y año objetivo, nunca nombres ni fechas de nacimiento.',
      },
      headline: preview.headline,
      subhead: preview.subhead,
      emotionalMirror: preview.paragraph,
      unspokenQuestion: preview.unspokenQuestion,
      signatureTokens: preview.signatureTokens,
      chapters,
      closingNote:
        'Solo para reflexión simbólica y exploración cultural; no constituye asesoramiento médico, legal, financiero ni predicción del futuro.',
    };
  }

  // Brazilian Portuguese (pt-BR)
  const overlapNote =
    shared.sharedArcanaNumbers.length > 0
      ? `Os dois mapas repetem ${shared.sharedArcanaNumbers.slice(0, 3).map((n) => arcTagLocalized(n, locale)).join(', ')}. Essa afinidade cria um entendimento rápido mesmo quando o estilo muda.`
      : 'As posições principais não se repetem literalmente. Cada pessoa traz um olhar complementar que a outra não inventaria sozinha.';

  const chapters: SoulMirrorChapter[] = [
    {
      index: 1,
      folioRoman: 'I',
      slug: 'emotional-mirror',
      title: 'Por que esses dois arquétipos se reconhecem',
      subtitle: `Talento ${talentA.roman} e Talento ${talentB.roman} reunidos em ${arcTagLocalized(shared.e, locale)}`,
      arcanaRibbon: `Talentos ${talentA.roman} + ${talentB.roman} / União ${sharedCore.roman}`,
      locked: false,
      body: [
        `Pensem em ${lensCopy.attractionScene}. É nesse tipo de cena que a sintonia entre os dois mapas fica clara.`,
        `Pessoa A traz a força de ${talentA.roman} ${talentA.title} (${talentA.keyword}). Pessoa B soma ${talentB.roman} ${talentB.title} (${talentB.keyword}).`,
        overlapNote,
        `Pela lente de ${lensCopy.label.toLowerCase()}, ${sharedCore.roman} ${sharedCore.title} convida vocês a cultivar ${sharedCore.keyword}.`,
        'A curiosidade continua viva quando ninguém confunde o dom natural do outro com teimosia.',
      ].join(' '),
      dinnerPrompt: preview.unspokenQuestion,
    },
    {
      index: 2,
      folioRoman: 'II',
      slug: 'attachment-dance',
      title: 'A dança silenciosa do apego',
      subtitle: `Nós do Amor ${loveA.roman} e ${loveB.roman} no Amor do Casal ${sharedLove.roman}`,
      arcanaRibbon: `Amor ${loveA.roman} x ${loveB.roman} -> ${sharedLove.roman}`,
      locked: false,
      body: [
        `O ruído costuma entrar ao ${lensCopy.attachmentScene}.`,
        `O Nó do Amor de Pessoa A (${arcTagLocalized(partnerA.l, locale)}, emblema: ${voiceLoveA.emblem}) relaxa com ${voiceLoveA.softeningCue}.`,
        `O Nó do Amor de Pessoa B (${arcTagLocalized(partnerB.l, locale)}, emblema: ${voiceLoveB.emblem}) se acalma com ${voiceLoveB.softeningCue}.`,
        `O Amor do Casal ${sharedLove.roman} ${sharedLove.title} pede calor simples e fala clara antes de adivinhar o pensamento do outro.`,
      ].join(' '),
      partnerAVoice: `O que tranquiliza Pessoa A (${loveA.roman}): ${voiceLoveA.softeningCue.charAt(0).toUpperCase()}${voiceLoveA.softeningCue.slice(1)}.`,
      partnerBVoice: `O que tranquiliza Pessoa B (${loveB.roman}): ${voiceLoveB.softeningCue.charAt(0).toUpperCase()}${voiceLoveB.softeningCue.slice(1)}.`,
      dinnerPrompt: `Contem um ao outro qual gesto simples devolve paz em um dia tenso sob ${sharedLove.roman} ${sharedLove.title}.`,
    },
    {
      index: 3,
      folioRoman: 'III',
      slug: 'two-voice-repair',
      title: 'Cauda Cármica do casal — Roteiro de reparo a duas vozes',
      subtitle: `Cauda Cármica ${shared.tailKey} (${sharedTail.title})`,
      arcanaRibbon: `Cauda ${shared.tailKey} / ${sharedTail.title}`,
      teaser: capWords(
        `Em ${lensCopy.loopScene}, a Cauda Cármica ${shared.tailKey} (${sharedTail.title}) dispara os reflexos de defesa dos dois ao mesmo tempo. Ninguém quer ferir, mas ambos esperam o primeiro passo. O Fólio III traz a sequência exata e as falas prontas de reparo.`,
        42,
      ),
      cliffhangerLabel: `Ciclo da Cauda Cármica ${shared.tailKey} e falas de reparo para Pessoa A e B`,
      locked: false,
      body: [
        `Todo casal conhece uma cena repetida durante ${lensCopy.loopScene}.`,
        `A Cauda Cármica compartilhada ${shared.tailKey} (${sharedTail.title}) mostra esse nó: ${sharedTail.shadowLoop}`,
        `${sharedTail.growthInvitation}`,
        'Quebrar esse ciclo pede uma frase calma na hora certa, não um tribunal de madrugada.',
        'Experimentem abrir a conversa com as falas diretas abaixo antes de o tom endurecer.',
      ].join(' '),
      partnerAVoice: `Fala de abertura para Pessoa A (${coreA.roman}): "${voiceCoreA.repairOpener}"`,
      partnerBVoice: `Fala de abertura para Pessoa B (${coreB.roman}): "${voiceCoreB.repairOpener}"`,
      dinnerPrompt: 'Qual dessas duas falas de reparo seria mais difícil dizer hoje e o que a tornaria mais segura?',
    },
    {
      index: 4,
      folioRoman: 'IV',
      slug: 'home-money-bridge',
      title: 'Ponte de casa, esforço e Linha do Dinheiro',
      subtitle: `Linha do Dinheiro ${moneyA.roman} e ${moneyB.roman} ligada na Ponte ${sharedBridge.roman} ${sharedBridge.title}`,
      arcanaRibbon: `Dinheiro ${moneyA.roman} x ${moneyB.roman} / Ponte ${sharedBridge.roman} / Casal ${sharedMoney.roman}`,
      teaser: capWords(
        `O desgaste silencioso cresce ao ${lensCopy.moneyScene}, quando o Nó ${moneyA.roman} encontra ${moneyB.roman} na Ponte ${sharedBridge.roman} ${sharedBridge.title}. O Fólio IV organiza contas, autonomia e trabalho invisível sem placar escondido.`,
        42,
      ),
      cliffhangerLabel: `Linha do Dinheiro ${moneyA.roman} x ${moneyB.roman} e regras claras na Ponte ${sharedBridge.roman}`,
      locked: false,
      body: [
        `A compatibilidade prática aparece ao ${lensCopy.moneyScene}.`,
        `Pessoa A (${arcTagLocalized(partnerA.k, locale)}) ${voiceMoneyA.moneyVoice}.`,
        `Pessoa B (${arcTagLocalized(partnerB.k, locale)}) ${voiceMoneyB.moneyVoice}.`,
        `A Ponte ${arcTagLocalized(shared.m, locale)} filtra os dois ritmos através de ${sharedMoney.roman} ${sharedMoney.title}, favorecendo ${sharedMoney.moneyHint}.`,
      ].join(' '),
      dinnerPrompt: `Citem um gasto que traz respiro para Pessoa A (${moneyA.roman}) e um que traz segurança para Pessoa B (${moneyB.roman}).`,
    },
    {
      index: 5,
      folioRoman: 'V',
      slug: 'shared-season-ritual',
      title: `Ciclo do casal em ${shared.targetYear} e ritual de dez minutos`,
      subtitle: `Ritmo ${shared.targetYear}: A ${pyA.roman} / B ${pyB.roman} — ${lensCopy.label}`,
      arcanaRibbon: `${shared.targetYear}: ${pyA.roman} x ${pyB.roman}`,
      teaser: capWords(
        sameYear
          ? `Em ${shared.targetYear}, os dois caminham juntos pelo Ano Pessoal ${arcTagLocalized(partnerA.personalYear, locale)} na mesma cadência. O Fólio V une esse compasso a um ritual prático de dez minutos para ${lensCopy.ritualContext}.`
          : `Em ${shared.targetYear}, Pessoa A vive ${arcTagLocalized(partnerA.personalYear, locale)} enquanto Pessoa B vive ${arcTagLocalized(partnerB.personalYear, locale)}. O Fólio V transforma essa diferença de ritmo em parceria e ritual de dez minutos.`,
        42,
      ),
      cliffhangerLabel: `Cadência de ${shared.targetYear} e ritual semanal de dez minutos`,
      locked: false,
      body: [
        sameYear
          ? `Em ${shared.targetYear}, vocês dois atravessam o Ano Pessoal ${arcTagLocalized(partnerA.personalYear, locale)}. O passo segue naturalmente afinado.`
          : `Em ${shared.targetYear}, Pessoa A caminha em ${arcTagLocalized(partnerA.personalYear, locale)} enquanto Pessoa B caminha em ${arcTagLocalized(partnerB.personalYear, locale)}. Nomear esse contraste vira aliança prática.`,
        `A prioridade agora é ${lensCopy.seasonScene}.`,
        `Experimentem durante ${lensCopy.ritualContext}: dez minutos sem tela para agradecer um gesto da semana, ajustar um combinado e escolher um cuidado simples.`,
      ].join(' '),
      dinnerPrompt: `Qual combinado leve vocês querem proteger juntos durante o restante de ${shared.targetYear}?`,
    },
  ];

  return {
    meta: {
      engine: 'deterministic-atelier',
      model: 'arcanapair-soul-mirror-v1.1',
      mode: 'couples',
      locale,
      tier: 'unlocked',
      lens: input.lens,
      lensLabel: lensCopy.label,
      ruleVersion: '1.1',
      generatedAt,
      privacyAttestation:
        'Este relatório usa apenas números derivados dos Arcanos, códigos de cauda, lente e ano de referência — nunca nomes nem datas de nascimento.',
    },
    headline: preview.headline,
    subhead: preview.subhead,
    emotionalMirror: preview.paragraph,
    unspokenQuestion: preview.unspokenQuestion,
    signatureTokens: preview.signatureTokens,
    chapters,
    closingNote:
      'Apenas para reflexão simbólica e autoconhecimento; não substitui aconselhamento médico, jurídico, financeiro nem faz previsões garantidas.',
  };
}

export function composeLocalizedPersonalDossier(
  input: SoulMirrorPersonalInput,
  locale: 'es' | 'pt-BR',
  generatedAt: string,
): SoulMirrorDossier {
  const preview = composeLocalizedPersonalPreview(input, locale);
  const lensCopy = getLocalizedLensCopy(input.lens, locale);
  const { self } = input;
  const mask = getLocalizedArcana(self.a, locale);
  const talent = getLocalizedArcana(self.b, locale);
  const core = getLocalizedArcana(self.e, locale);
  const love = getLocalizedArcana(self.l, locale);
  const hinge = getLocalizedArcana(self.m, locale);
  const money = getLocalizedArcana(self.k, locale);
  const py = getLocalizedArcana(self.personalYear, locale);
  const [tInner, tMid, tOuter] = parseTail(self.tailKey);
  const tail = describeLocalizedKarmicTail(tInner, tMid, tOuter, locale);
  const voiceCore = getVoiceProfile(self.e, locale);
  const voiceLove = getVoiceProfile(self.l, locale);
  const voiceMoney = getVoiceProfile(self.k, locale);

  if (locale === 'es') {
    const repeatLine =
      self.repeatingArcana && self.repeatingArcana.length > 0
        ? `Tus nodos repetidos resaltan ${self.repeatingArcana.slice(0, 3).map((n) => arcTagLocalized(n, locale)).join(', ')}. Ese eco amplifica tanto el don como el punto ciego.`
        : 'Tus vértices principales recorren Arcanos distintos sin repeticiones pesadas. Adaptarte resulta más fácil cuando sostienes una prioridad clara.';

    const chapters: SoulMirrorChapter[] = [
      {
        index: 1,
        folioRoman: 'I',
        slug: 'mask-vs-core',
        title: 'Máscara externa vs. centro privado',
        subtitle: `Cómo ${mask.roman} ${mask.title}, ${talent.roman} ${talent.title} y ${core.roman} ${core.title} moldean tu confianza`,
        arcanaRibbon: `A ${mask.roman} / B ${talent.roman} / E ${core.roman}`,
        locked: false,
        body: [
          `En espacios cotidianos, tu puerta ${mask.roman} crea la primera impresión mientras ${core.roman} marca tu verdadero compás.`,
          `Esto influye directamente en ${lensCopy.personalFocus}.`,
          repeatLine,
          `Tu talento (${talent.title}) rinde mejor cuando dejas de esconderte detrás de la postura de ${mask.title}.`,
          'Hablar claro ahorra mucha más energía que suponer cómo interpretan tu gesto.',
        ].join(' '),
        dinnerPrompt: preview.unspokenQuestion,
      },
      {
        index: 2,
        folioRoman: 'II',
        slug: 'love-attachment-reflex',
        title: 'Línea del Amor y reflejo de apego',
        subtitle: `Nodo del Amor ${love.roman} ${love.title} (${voiceLove.emblem})`,
        arcanaRibbon: `Amor ${love.roman} / Emblema: ${voiceLove.emblem}`,
        teaser: capWords(
          `Al ${lensCopy.attachmentScene}, tu Nodo del Amor ${love.roman} ${love.title} recurre en silencio a ${voiceLove.emblem}. El Folio II nombra la señal exacta que baja tu guardia junto a una frase adulta para pedir claridad.`,
          42,
        ),
        cliffhangerLabel: `Reflejo del Nodo del Amor ${love.roman} y señal de calma`,
        locked: false,
        body: [
          `El Nodo del Amor ${love.roman} ${love.title} describe cómo reaccionas al ${lensCopy.attachmentScene}.`,
          `En semanas tranquilas te serenas rápido mediante ${voiceLove.softeningCue}.`,
          `Cuando sube la tensión, tu hábito defensivo se inclina a ${voiceLove.protectiveHabit}.`,
          `Prueba decir esta frase a tiempo: "${voiceCore.repairOpener}"`,
        ].join(' '),
        dinnerPrompt: 'Nombra un gesto de tranquilidad que te cuesta pedir hasta que ya estás agotado.',
      },
      {
        index: 3,
        folioRoman: 'III',
        slug: 'karmic-money-channel',
        title: 'Punto ciego de Cola Kármica y Línea del Dinero',
        subtitle: `Cola ${self.tailKey} (${tail.title}) frente a Dinero ${money.roman} en el Puente ${hinge.roman}`,
        arcanaRibbon: `Cola ${self.tailKey} / Dinero ${money.roman} / Puente ${hinge.roman}`,
        teaser: capWords(
          `Al ${lensCopy.moneyScene}, la Cola Kármica ${self.tailKey} (${tail.title}) tira en silencio de tu Línea del Dinero ${money.roman} por el Puente ${hinge.roman}. El Folio III ordena valor propio, energía y reglas limpias de gasto.`,
          42,
        ),
        cliffhangerLabel: `Cola Kármica ${self.tailKey} y ritmo de tu Línea del Dinero ${money.roman}`,
        locked: false,
        body: [
          `Tu Cola Kármica ${self.tailKey} (${tail.title}) señala un bucle conocido: ${tail.shadowLoop}`,
          `Ese reflejo se nota con más fuerza al ${lensCopy.moneyScene}.`,
          `Tu Nodo del Dinero ${arcTagLocalized(self.k, locale)} ${voiceMoney.moneyVoice}.`,
          `El Puente ${arcTagLocalized(self.m, locale)} alinea ingresos y respeto propio cuando simplificas compromisos fijos a tiempo.`,
        ].join(' '),
        dinnerPrompt: 'Elige un gasto o compromiso repetitivo que drene tu foco y decide qué regla más limpia lo reemplaza.',
      },
      {
        index: 4,
        folioRoman: 'IV',
        slug: 'personal-season-reset',
        title: `Año Personal ${self.targetYear} y reinicio semanal de diez minutos`,
        subtitle: `Año Personal ${py.roman} ${py.title} — ${lensCopy.label}`,
        arcanaRibbon: `Año ${self.targetYear} ${py.roman} / ${py.keyword}`,
        teaser: capWords(
          `En ${self.targetYear}, el Año Personal ${py.roman} ${py.title} cambia el ritmo de tu energía semanal. El Folio IV marca qué soltar primero y propone un ritual de diez minutos pensado para ${lensCopy.ritualContext}.`,
          42,
        ),
        cliffhangerLabel: `Año Personal ${self.targetYear} (${py.roman}) y reinicio semanal de 10 minutos`,
        locked: false,
        body: [
          `En ${self.targetYear}, tu Año Personal ${arcTagLocalized(self.personalYear, locale)} pone el foco en ${py.keyword}.`,
          `Desde ${lensCopy.label.toLowerCase()}, prioriza ${lensCopy.seasonScene}.`,
          `Reserva diez minutos durante ${lensCopy.ritualContext}.`,
          'Anota un límite que vas a cuidar, un borrador pequeño que vas a cerrar y una persona a la que agradecerás sin vueltas.',
        ].join(' '),
        dinnerPrompt: `¿Qué hábito del año pasado ya no merece espacio en tu calendario de ${self.targetYear}?`,
      },
    ];

    return {
      meta: {
        engine: 'deterministic-atelier',
        model: 'arcanapair-soul-mirror-v1.1',
        mode: 'personal',
        locale,
        tier: 'unlocked',
        lens: input.lens,
        lensLabel: lensCopy.label,
        ruleVersion: '1.1',
        generatedAt,
        privacyAttestation:
          'Este informe usa solo números derivados de Arcanos, códigos de cola, lente y año objetivo, nunca nombres ni fechas de nacimiento.',
      },
      headline: preview.headline,
      subhead: preview.subhead,
      emotionalMirror: preview.paragraph,
      unspokenQuestion: preview.unspokenQuestion,
      signatureTokens: preview.signatureTokens,
      chapters,
      closingNote:
        'Solo para reflexión simbólica y exploración cultural; no constituye asesoramiento médico, legal, financiero ni predicción del futuro.',
    };
  }

  // Brazilian Portuguese (pt-BR) personal dossier
  const repeatLine =
    self.repeatingArcana && self.repeatingArcana.length > 0
      ? `Seus nós repetidos destacam ${self.repeatingArcana.slice(0, 3).map((n) => arcTagLocalized(n, locale)).join(', ')}. Esse eco amplia tanto o talento quanto o ponto cego.`
      : 'Seus vértices principais passam por Arcanos distintos sem repetições pesadas. Adaptar-se fica mais leve quando você escolhe uma âncora clara.';

  const chapters: SoulMirrorChapter[] = [
    {
      index: 1,
      folioRoman: 'I',
      slug: 'mask-vs-core',
      title: 'Máscara externa vs. centro íntimo',
      subtitle: `Como ${mask.roman} ${mask.title}, ${talent.roman} ${talent.title} e ${core.roman} ${core.title} moldam sua confiança`,
      arcanaRibbon: `A ${mask.roman} / B ${talent.roman} / E ${core.roman}`,
      locked: false,
      body: [
        `Em encontros comuns, sua entrada ${mask.roman} cria a primeira impressão enquanto ${core.roman} dita seu ritmo real.`,
        `Isso atravessa diretamente ${lensCopy.personalFocus}.`,
        repeatLine,
        `Seu dom natural (${talent.title}) rende mais quando você para de se esconder atrás do verniz de ${mask.title}.`,
        'Palavras diretas economizam mais energia do que tentar adivinhar como os outros leem seu humor.',
      ].join(' '),
      dinnerPrompt: preview.unspokenQuestion,
    },
    {
      index: 2,
      folioRoman: 'II',
      slug: 'love-attachment-reflex',
      title: 'Linha do Amor e reflexo afetivo',
      subtitle: `Nó do Amor ${love.roman} ${love.title} (${voiceLove.emblem})`,
      arcanaRibbon: `Amor ${love.roman} / Emblema: ${voiceLove.emblem}`,
      teaser: capWords(
        `Ao ${lensCopy.attachmentScene}, seu Nó do Amor ${love.roman} ${love.title} recorre em silêncio a ${voiceLove.emblem}. O Fólio II mostra o sinal exato que baixa sua guarda e uma frase clara para pedir cuidado.`,
        42,
      ),
      cliffhangerLabel: `Reflexo do Nó do Amor ${love.roman} e sinal de acolhimento`,
      locked: false,
      body: [
        `O Nó do Amor ${love.roman} ${love.title} guia como você reage ao ${lensCopy.attachmentScene}.`,
        `Em dias calmos, você relaxa rápido com ${voiceLove.softeningCue}.`,
        `Quando a tensão sobe, seu instinto tende a ${voiceLove.protectiveHabit}.`,
        `Experimente dizer cedo esta frase: "${voiceCore.repairOpener}"`,
      ].join(' '),
      dinnerPrompt: 'Nomeie um sinal simples de carinho que você hesita em pedir até se sentir esgotado.',
    },
    {
      index: 3,
      folioRoman: 'III',
      slug: 'karmic-money-channel',
      title: 'Ponto cego da Cauda Cármica e Linha do Dinheiro',
      subtitle: `Cauda ${self.tailKey} (${tail.title}) encontrando Dinheiro ${money.roman} na Ponte ${hinge.roman}`,
      arcanaRibbon: `Cauda ${self.tailKey} / Dinheiro ${money.roman} / Ponte ${hinge.roman}`,
      teaser: capWords(
        `Ao ${lensCopy.moneyScene}, a Cauda Cármica ${self.tailKey} (${tail.title}) puxa sua Linha do Dinheiro ${money.roman} pela Ponte ${hinge.roman}. O Fólio III liga autovalor, energia e regras limpas de gasto.`,
        42,
      ),
      cliffhangerLabel: `Cauda Cármica ${self.tailKey} e ritmo da Linha do Dinheiro ${money.roman}`,
      locked: false,
      body: [
        `A Cauda Cármica ${self.tailKey} (${tail.title}) revela um ciclo familiar: ${tail.shadowLoop}`,
        `Esse reflexo aparece com mais nitidez ao ${lensCopy.moneyScene}.`,
        `Seu Nó do Dinheiro ${arcTagLocalized(self.k, locale)} ${voiceMoney.moneyVoice}.`,
        `A Ponte ${arcTagLocalized(self.m, locale)} alinha renda e respeito próprio quando você simplifica compromissos recorrentes cedo.`,
      ].join(' '),
      dinnerPrompt: 'Escolha um gasto ou compromisso fixo que drena seu foco e defina uma regra mais limpa para trocá-lo.',
    },
    {
      index: 4,
      folioRoman: 'IV',
      slug: 'personal-season-reset',
      title: `Ano Pessoal ${self.targetYear} e ajuste semanal de dez minutos`,
      subtitle: `Ano Pessoal ${py.roman} ${py.title} — ${lensCopy.label}`,
      arcanaRibbon: `Ano ${self.targetYear} ${py.roman} / ${py.keyword}`,
      teaser: capWords(
        `Em ${self.targetYear}, o Ano Pessoal ${py.roman} ${py.title} muda o ritmo do seu fôlego semanal. O Fólio IV mostra o que cortar primeiro e traz um ritual de dez minutos para ${lensCopy.ritualContext}.`,
        42,
      ),
      cliffhangerLabel: `Ano Pessoal ${self.targetYear} (${py.roman}) e ajuste semanal de 10 minutos`,
      locked: false,
      body: [
        `Em ${self.targetYear}, seu Ano Pessoal ${arcTagLocalized(self.personalYear, locale)} ilumina ${py.keyword}.`,
        `Pela lente de ${lensCopy.label.toLowerCase()}, foque em ${lensCopy.seasonScene}.`,
        `Reserve dez minutos durante ${lensCopy.ritualContext}.`,
        'Anote um limite para proteger, um rascunho pequeno para encerrar e alguém para agradecer sem rodeios.',
      ].join(' '),
      dinnerPrompt: `Qual hábito do ano passado não merece mais espaço na sua agenda de ${self.targetYear}?`,
    },
  ];

  return {
    meta: {
      engine: 'deterministic-atelier',
      model: 'arcanapair-soul-mirror-v1.1',
      mode: 'personal',
      locale,
      tier: 'unlocked',
      lens: input.lens,
      lensLabel: lensCopy.label,
      ruleVersion: '1.1',
      generatedAt,
      privacyAttestation:
        'Este relatório usa apenas números derivados dos Arcanos, códigos de cauda, lente e ano de referência — nunca nomes nem datas de nascimento.',
    },
    headline: preview.headline,
    subhead: preview.subhead,
    emotionalMirror: preview.paragraph,
    unspokenQuestion: preview.unspokenQuestion,
    signatureTokens: preview.signatureTokens,
    chapters,
    closingNote:
      'Apenas para reflexão simbólica e autoconhecimento; não substitui aconselhamento médico, jurídico, financeiro nem faz previsões garantidas.',
  };
}

export function getLockedCliffhangerFallback(
  folioRoman: SoulMirrorChapter['folioRoman'],
  locale: SoulMirrorLocale,
): string {
  if (locale === 'es') {
    return `El Folio ${folioRoman} completo se abre dentro de la edición digital`;
  }
  if (locale === 'pt-BR') {
    return `O Fólio ${folioRoman} completo abre dentro da edição digital`;
  }
  return `Full Folio ${folioRoman} unlocks inside the complete monograph`;
}
