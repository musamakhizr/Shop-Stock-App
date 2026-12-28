import { useRef, useState } from 'react';

import { changeOf, moveProblem, type Kind } from '../domain/movements';
import { parseAmount } from '../domain/number';
import type { StockItem } from '../domain/stock';
import { Button } from '../kit/components/Button';
import { Notice } from '../kit/components/Card';
import { Chips } from '../kit/components/Choices';
import { Field } from '../kit/components/Field';
import { Sheet } from '../kit/components/Sheet';
import { useOpenCount } from './useOpenCount';

type Props = { open: boolean; kind: Kind; item: StockItem; onClose: () => void; onSave: (change: number) => void };

export function MoveForm(props: Props) {
  const opened = useOpenCount(props.open);
  return <Form key={opened} {...props} />;
}

const WORDS: Record<Kind, { title: string; label: string; save: string }> = {
  sale: { title: 'Sold or used', label: 'How many went out?', save: 'Take from the shelf' },
  arrival: { title: 'New goods', label: 'How many arrived?', save: 'Put on the shelf' },
  count: { title: 'Count the shelf', label: 'How many are there now?', save: 'Save the count' },
};
const USUAL = [1, 2, 5, 10, 12, 24];

function Form({ open, kind, item, onClose, onSave }: Props) {
  const [text, setText] = useState(kind === 'arrival' && item.ordered ? String(item.ordered) : '');
  const [tried, setTried] = useState(false);
  const saved = useRef(false);
  const words = WORDS[kind];
  const amount = Math.floor(parseAmount(text));
  const problem = moveProblem(kind, amount, text, item);
  const change = changeOf(kind, amount, item);

  function save() {
    if (problem) return setTried(true);
    if (saved.current) return; // a second fast tap, while the sheet slides away
    saved.current = true;
    onSave(change);
  }

  return (
    <Sheet open={open} title={words.title} onClose={onClose} footer={<Button label={words.save} onPress={save} />}>
      <Field label={words.label} placeholder="0" keyboardType="number-pad" selectTextOnFocus value={text} onChangeText={setText} error={tried ? problem : null} />
      {kind === 'count' ? null : (
        <Chips
          label="Usual numbers"
          options={USUAL.filter((value) => kind === 'arrival' || value <= item.quantity).map((value) => ({ value, label: String(value) }))}
          value={amount || null}
          onChange={(value) => setText(String(value))}
        />
      )}
      <Notice tone="info">
        {problem || kind === 'count' ? `Now ${item.quantity} in the list${problem || !change ? '' : `, so ${Math.abs(change)} ${change < 0 ? 'less' : 'more'}`}.` : `Afterwards ${item.quantity + change} on the shelf.`}
      </Notice>
    </Sheet>
  );
}
