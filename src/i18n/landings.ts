// Only the entry pages are translated. The calculator and reports remain in English.
export const landingLanguages = [
  { code: 'en', path: '/', label: 'English', menu: 'Languages', close: 'Hide languages' },
  { code: 'fr', path: '/fr/', label: 'Français', menu: 'Langues', close: 'Masquer les langues' },
  { code: 'ja', path: '/ja/', label: '日本語', menu: '言語を選ぶ', close: '言語選択を閉じる' },
  { code: 'pt', path: '/pt/', label: 'Português', menu: 'Idiomas', close: 'Ocultar idiomas' },
] as const;

export type LandingLanguage = typeof landingLanguages[number];
export type LocalizedLanguage = Exclude<LandingLanguage, { code: 'en' }>;

export function localizedLanguage(path: string) {
  return landingLanguages.find((lang): lang is LocalizedLanguage =>
    lang.code !== 'en' && (path === lang.path || path + '/' === lang.path)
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
