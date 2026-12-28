import { useState } from 'react';

import { parseAmount } from '../domain/number';
import type { StockItem } from '../domain/stock';
import { Button } from '../kit/components/Button';
import { Field } from '../kit/components/Field';
import { Sheet } from '../kit/components/Sheet';
import { useOpenCount } from './useOpenCount';

type Props = { /** null: closed. */ item: StockItem | null; amount: number; onClose: () => void; onSave: (amount: number) => void };

export function AmountForm(props: Props) {
  const opened = useOpenCount(props.item !== null);
  return <Form key={opened} {...props} />;
}

function Form({ item, amount, onClose, onSave }: Props) {
  const [name] = useState(item?.name);
  const [text, setText] = useState(String(amount));
  const typed = Math.floor(parseAmount(text));
  return (
    <Sheet open={item !== null} title={name ?? 'Order'} onClose={onClose} footer={<Button label="Save the number" disabled={!typed} onPress={() => item && onSave(typed)} />}>
      <Field label="How many do you order?" keyboardType="number-pad" selectTextOnFocus value={text} onChangeText={setText} />
    </Sheet>
  );
}
