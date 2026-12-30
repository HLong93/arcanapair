import { useEffect } from 'react';
import { LockKeyhole } from 'lucide-react';
import { ArcanaCardArt } from '../components/ArcanaCardArt';
import { BrandMark } from '../components/Header';
import { LanguageBar } from '../components/LanguageBar';
import type { LocalizedLanguage } from '../i18n/landings';
import { reportPageView } from '../lib/analytics';
import { applyRouteSeo } from '../lib/seo';
import '../styles/localized-landing.css';

const copy = {
  fr: {
    heading: 'Votre matrice du destin à deux',
    intro: 'Quand l’un de vous a besoin de parler, l’autre préfère peut-être prendre du recul. Comparez vos dates de naissance pour explorer ce qui vous rapproche et ce qui vous demande un peu plus d’écoute.',
    cta: 'Calculer notre compatibilité',
    note: 'Calcul gratuit. Outil et rapport en anglais.',
    moon: 'La Lune', sun: 'Le Soleil',
    example: 'La Lune et le Soleil : une question à se poser',
    question: '« Quand tu doutes, tu préfères que je t’écoute ou qu’on cherche ensemble une solution ? »',
    method: 'Comment lire votre matrice de couple ?',
    explanation: 'La matrice du destin associe les nombres de votre date de naissance aux 22 arcanes majeurs du tarot. ArcanaPair combine les quatre sommets de chaque matrice pour tracer celle du couple. Son centre vous donne un thème à explorer ensemble, pas une note sur 100 ni une prédiction.',
    privacy: 'Vos dates restent sur votre appareil',
    local: 'Le calcul se fait entièrement dans votre navigateur. Vos dates de naissance ne sont ni envoyées au serveur ni inscrites dans l’adresse de la page.',
    paid: 'Un seul paiement, sans abonnement',
    report: 'La matrice est gratuite. Si vous souhaitez aller plus loin, vous pouvez acheter le rapport de couple en une seule fois, sans renouvellement automatique.',
    sample: 'Feuilleter un exemple de rapport',
    solo: 'Calculer ma matrice individuelle',
    legal: 'Confidentialité et conditions',
  },
  ja: {
    heading: '運命のマトリックスで見る、ふたりの相性',
    intro: 'すれ違ったとき、すぐに話したい人もいれば、ひとりで考える時間がほしい人もいます。ふたりの生年月日から、お互いにとって心地よい距離感を探ってみませんか。',
    cta: 'ふたりの相性を無料で見る',
    note: '計算ツールとレポートは英語です。',
    moon: '月', sun: '太陽',
    example: '「月」と「太陽」から、ふたりへの問いかけ',
    question: '「不安なときは、ただ話を聞いてほしい？ それとも一緒に解決策を考えてほしい？」',
    method: 'ふたりのマトリックスの読み方',
    explanation: '運命のマトリックスは、生年月日から導いた数字をタロットの大アルカナ22枚に対応させた図です。それぞれの図の四隅にある数字を組み合わせて、ふたりのマトリックスを作ります。中心の数字は、相性を採点したり未来を予測したりするものではありません。ふたりで話すきっかけにしてみてください。',
    privacy: '生年月日は端末の外に出ません',
    local: '計算はすべてお使いのブラウザ内で行います。生年月日をサーバーに送信したり、ページのURLに含めたりすることはありません。',
    paid: '詳しいレポートは買い切りです',
    report: 'マトリックスの作成は無料です。より詳しく知りたい方は、ふたりのレポートを一度のお支払いで購入できます。定期購読や自動更新はありません。',
    sample: 'レポートの見本を見る',
    solo: '自分のマトリックスを作る',
    legal: 'プライバシーと利用規約',
  },
  pt: {
    heading: 'A Matriz do Destino do casal',
    intro: 'Depois de uma discussão, um de vocês quer conversar logo e o outro precisa de tempo? Compare as duas datas de nascimento para explorar o que aproxima vocês e entender melhor essas diferenças.',
    cta: 'Calcular nossa compatibilidade',
    note: 'Cálculo gratuito. Ferramenta e relatório em inglês.',
    moon: 'A Lua', sun: 'O Sol',
    example: 'A Lua e o Sol: uma pergunta para fazer a dois',
    question: '“Quando bate a insegurança, você quer que eu só escute ou que a gente pense numa solução?”',
    method: 'Como ler a matriz do casal?',
    explanation: 'A Matriz do Destino relaciona os números da data de nascimento aos 22 arcanos maiores do tarô. O ArcanaPair combina os quatro vértices de cada matriz para criar uma terceira, a do casal. O centro sugere um tema para conversar, sem dar uma nota de compatibilidade nem prever o futuro.',
    privacy: 'As datas ficam no seu dispositivo',
    local: 'Todo o cálculo é feito no navegador. As datas de nascimento não são enviadas ao servidor nem aparecem no endereço da página.',
    paid: 'Pagamento único, sem assinatura',
    report: 'A matriz é gratuita. Se quiserem uma leitura mais detalhada, vocês podem desbloquear o relatório do casal com um único pagamento, sem renovação automática.',
    sample: 'Ver um exemplo de relatório',
    solo: 'Calcular minha matriz individual',
    legal: 'Privacidade e termos de uso',
  },
};

export function LocalizedLanding({ language }: { language: LocalizedLanguage }) {
  const text = copy[language.code];
  useEffect(() => {
    applyRouteSeo(language.path);
    reportPageView(language.path);
  }, [language]);

  return (
    <div className="ap-landing" lang={language.code}>
      <header className="ap-landing-header">
        <a className="ap-brand" href="/" hrefLang="en">
          <BrandMark /><span className="ap-brand-name">ArcanaPair</span>
        </a>
        <LanguageBar current={language} />
      </header>
      <main>
        <section className="ap-landing-intro">
          <div>
            <h1>{text.heading}</h1>
            <p>{text.intro}</p>
            <a className="ap-btn ap-btn-gold" href="/compatibility" hrefLang="en">{text.cta}</a>
            <small>{text.note}</small>
          </div>
          <figure>
            <div className="ap-landing-cards" aria-hidden="true">
              <ArcanaCardArt number={18} titleOverride={text.moon} finish="emerald-gold" />
              <ArcanaCardArt number={19} titleOverride={text.sun} finish="ivory-gold" />
            </div>
            <figcaption>
              {text.example}
              <blockquote>{text.question}</blockquote>
            </figcaption>
          </figure>
        </section>
        <section className="ap-landing-reading">
          <div>
            <h2>{text.method}</h2>
            <p>{text.explanation}</p>
            <a href="/" hrefLang="en">{text.solo}</a>
          </div>
          <div>
            <h2><LockKeyhole size={20} aria-hidden="true" /> {text.privacy}</h2>
            <p>{text.local}</p>
            <h2>{text.paid}</h2>
            <p>{text.report}</p>
            <a href="/sample-report" hrefLang="en">{text.sample}</a>
          </div>
        </section>
      </main>
      <footer>
        <a href="/compatibility" hrefLang="en">{text.cta}</a>
        <a href="/legal" hrefLang="en">{text.legal}</a>
      </footer>
    </div>
  );
}
