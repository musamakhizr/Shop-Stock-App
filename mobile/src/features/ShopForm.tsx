import { useRef, useState } from 'react';

import type { Settings } from '../data/stockRepository';
import { whatsappNumber } from '../domain/phone';
import { Button } from '../kit/components/Button';
import { Field } from '../kit/components/Field';
import { Sheet } from '../kit/components/Sheet';
import { useOpenCount } from './useOpenCount';

type Props = { open: boolean; settings: Settings; onClose: () => void; onSave: (settings: Settings) => void };

export function ShopForm(props: Props) {
  const opened = useOpenCount(props.open);
  return <Form key={opened} {...props} />;
}

function Form({ open, settings, onClose, onSave }: Props) {
  const [shop, setShop] = useState(settings.shop);
  const [supplier, setSupplier] = useState(settings.supplier);
  const [tried, setTried] = useState(false);
  const saved = useRef(false);
  const problem = supplier.trim() && !whatsappNumber(supplier) ? 'Please write it like 0300 0000000, or with + and the country.' : null;

  function save() {
    if (problem) return setTried(true);
    if (saved.current) return; // a second fast tap, while the sheet slides away
    saved.current = true;
    onSave({ shop: shop.trim(), supplier: supplier.trim() });
  }

  return (
    <Sheet open={open} title="Your orders" onClose={onClose} footer={<Button label="Save shop and supplier" onPress={save} />}>
      <Field label="Shop name (optional)" placeholder="Noor General Store" autoCapitalize="words" value={shop} onChangeText={setShop} hint="Stands at the end of the order." />
      <Field
        label="WhatsApp of your supplier (optional)"
        placeholder="0300 0000000"
        keyboardType="phone-pad"
        value={supplier}
        onChangeText={setSupplier}
        error={tried ? problem : null}
        hint="Then the order opens in the right chat."
      />
    </Sheet>
  );
}
