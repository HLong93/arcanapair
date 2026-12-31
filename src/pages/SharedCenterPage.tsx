import { ArcanaCardArt } from '../components/ArcanaCardArt';
import { getArcana } from '../data/arcana';
import { computeCompatibilityMatrix } from '../lib/matrix';
import type { SharedCenter } from '../lib/routes';

const guides = {
  3: {
    pair: [[9, 3, 18, 3], [14, 9, 7, 3]],
    lead: 'The Empress puts the work of caring in view. When friends come over, who gets to enjoy the table and who keeps getting up to refill it?',
    rows: [
      ['Hosting', 'One person cooks a favorite meal.', 'They also plan, shop and clean while the other waits for a list.'],
      ['Comfort', 'A partner notices a difficult day.', 'An elaborate surprise fills the quiet hour the other wanted.'],
    ],
    prompt: 'Before the next dinner, ask: “Which part would you like to own from start to finish?” Include the cleanup. Afterward, check whether both of you had time to sit down.',
  },
  6: {
    pair: [[3, 3, 21, 9], [14, 9, 7, 3]],
    lead: 'The Lovers asks how two preferences become one decision. A fast yes to a family invitation can hide two very different ideas of a good weekend.',
    rows: [
      ['Invitations', 'You check with each other before replying.', 'Silence gets counted as agreement.'],
      ['Compromise', 'Both people name what matters most.', 'The more flexible partner gives up the same thing every time.'],
    ],
    prompt: 'Write down your preferred Saturday separately. Read both plans aloud before negotiating. Ask: “What would you choose if you knew I would be fine with either answer?”',
  },
  7: {
    pair: [[3, 3, 8, 14], [14, 9, 7, 3]],
    lead: 'The Chariot brings pace into focus. You can both want to move house while only one of you is ready to book viewings this week.',
    rows: [
      ['Direction', 'You agree on a neighborhood and a timeline.', 'One partner schedules visits before checking the timeline.'],
      ['Momentum', 'Someone takes the lead on calls.', 'The person making calls starts making every decision.'],
    ],
    prompt: 'Draw two columns: “Safe to do alone” and “Needs both of us.” Put browsing, calling and booking into columns together. Pick the first step you can take without rushing either person.',
  },
  8: {
    pair: [[3, 3, 4, 10], [14, 9, 7, 3]],
    lead: 'Justice asks what counts as a fair share. Taking turns with the dishes looks equal on paper, but who notices when the kitchen runs out of soap?',
    rows: [
      ['Chores', 'Each person owns a recurring task.', 'Only the visible minutes count; planning goes unnoticed.'],
      ['Exceptions', 'You trade duties during a busy week.', 'A temporary trade becomes the new rule without discussion.'],
    ],
    prompt: 'Choose one chore. List noticing, planning, doing and following up. Ask: “Which step takes more attention than I realize?” Try a new split for a week and set a date to revisit it.',
  },
  10: {
    pair: [[3, 3, 5, 11], [14, 9, 7, 3]],
    lead: 'Wheel of Fortune is a lens for repeated changes of plan. If a late shift cancels dinner three Fridays in a row, look at what happens after the cancellation.',
    rows: [
      ['Flexibility', 'You can switch to a shorter plan.', 'One person keeps the whole evening open just in case.'],
      ['Recovery', 'Whoever cancels suggests another time.', 'Both wait for the other to bring it up again.'],
    ],
    prompt: 'Trace the last two cancellations from first message to next meeting. Where did the plan stall? Agree on a fallback, such as a Saturday walk, and a time to confirm it.',
  },
  19: {
    pair: [[20, 11, 7, 11], [11, 12, 16, 12]],
    lead: 'The Sun draws attention to how you celebrate each other. A public toast can feel like affection to the speaker and a spotlight to the person being praised.',
    rows: [
      ['Recognition', 'You name a specific effort you admired.', 'The story becomes public before its owner agrees.'],
      ['Joy', 'You make room for good news.', 'A partner feels obliged to sound happy while still processing a change.'],
    ],
    prompt: 'Before sharing a milestone, ask: “Who gets to hear this, and who gets to tell it?” Choose a private way to celebrate first. Leave the announcement to the person whose news it is.',
  },
} as const;

const vertices = ([A, B, C, D]: readonly number[]) => ({ A, B, C, D });
export function centerExample(center: SharedCenter) {
  const [left, right] = guides[center].pair;
  return computeCompatibilityMatrix(vertices(left), vertices(right));
}

export default function SharedCenterPage({ center }: { center: SharedCenter }) {
  const { title } = getArcana(center);
  const { pair, lead, rows, prompt } = guides[center];
  const { nodes } = centerExample(center);
  const merged = [nodes.A.value, nodes.B.value, nodes.C.value, nodes.D.value];
  const sum = merged.reduce((a, b) => a + b);
  return <div className="ap-page-stage ap-guide">
    <article className="ap-couples-layout ap-center-guide">
      <header className="ap-couples-hero">
        <div>
          <span className="ap-act-eyebrow">Destiny Matrix compatibility</span>
          <h1>Shared Center {center}: {title}</h1>
          <p>{lead}</p>
          <a className="ap-btn ap-btn-gold" href="/compatibility">Calculate your shared center</a>
          <p className="ap-couples-note">Both dates stay in your browser. Use the result as a conversation starter, not a score.</p>
        </div>
        <div className="ap-center-art" aria-hidden="true"><ArcanaCardArt number={center} finish="ivory-gold" /></div>
      </header>
      <section>
        <h2>How {title} can show up between you</h2>
        <table><thead><tr><th scope="col">Moment</th><th scope="col">What helps</th><th scope="col">Where tension starts</th></tr></thead>
          <tbody>{rows.map(([moment, help, tension]) => <tr key={moment}><th scope="row">{moment}</th><td>{help}</td><td>{tension}</td></tr>)}</tbody>
        </table>
        <h2>Try this together</h2><p>{prompt}</p>
      </section>
      <section className="ap-v3-folio-card">
        <span className="ap-act-eyebrow">Rule v1.1 / Worked example</span>
        <h2>How two charts give a shared center of {center}</h2>
        <p>Take the left, top, right and bottom numbers (A, B, C, D) from each chart. Add matching positions. Whenever a total exceeds 22, add its digits until it falls between 1 and 22. Keep 10 through 22 intact.</p>
        <p>Example charts: [{pair[0].join(', ')}] and [{pair[1].join(', ')}].</p>
        <details><summary>Check each vertex</summary>
          {merged.map((value, i) => <p key={i}>{'ABCD'[i]}: {pair[0][i]} + {pair[1][i]} = {pair[0][i] + pair[1][i]}{value !== pair[0][i] + pair[1][i] && ` → ${value}`}</p>)}
        </details>
        <p><strong>{merged.join(' + ')} = {sum}{sum > 22 && ` → ${String(sum).split('').join(' + ')} = ${nodes.E.value}`}</strong></p>
        <p>That last result is the shared center E. Adding two personal centers instead can give a different answer because it changes when you reduce the numbers.</p>
        <a href="/methodology">Read the calculation rules</a>
      </section>
      <p><a href={`/arcana/${center}`}>Read Arcana {center} in a personal chart</a> or <a href="/for-couples/">explore other shared centers</a>.</p>
    </article>
  </div>;
}
