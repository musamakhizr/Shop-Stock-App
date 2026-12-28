import Store from 'lucide-react-native/icons/store';
import { useState } from 'react';

import { TABLES } from '../data/database';
import * as repository from '../data/stockRepository';
import { Card } from '../kit/components/Card';
import { useToast } from '../kit/components/Feedback';
import { IconTile, ListRow } from '../kit/components/List';
import { Screen } from '../kit/components/Screen';
import { AboutCard, AppearanceCard, DataCard } from '../kit/screens/SettingsParts';
import { useData } from '../store';
import { ShopForm } from './ShopForm';

export function SettingsScreen() {
  const { data, change } = useData();
  const toast = useToast();
  const [open, setOpen] = useState(false);
  return (
    <>
      <Screen title="Settings">
        <Card title="Your orders">
          <ListRow
            leading={<IconTile icon={Store} />}
            title={data.shop || 'Your shop name'}
            detail={data.supplier ? `Supplier: ${data.supplier}` : 'Add the WhatsApp of your supplier'}
            arrow
            accessibilityLabel="Change shop and supplier"
            onPress={() => setOpen(true)}
          />
        </Card>
        <AppearanceCard />
        <DataCard tables={TABLES} change={change} />
        <AboutCard
          privacy="Your stock list is saved only on this phone. The app has no account, no advertising and no tracking. An order leaves the phone only when you send it in WhatsApp yourself."
          help={[
            { question: 'When is an item low?', answer: 'When fewer pieces are left than its minimum. Exactly the minimum is still enough.' },
            { question: 'How much does the app order?', answer: 'So much that the shelf has twice the minimum again. You can change every number before you send the list.' },
            { question: 'The number is wrong. What now?', answer: 'Open the item and tap “Count”. Write what is really there. The history shows the difference.' },
            { question: 'Why is a tap on minus a sale?', answer: 'Most of the time it is one. Taps within five minutes stand as one line in the history.' },
            { question: 'How do I move to a new phone?', answer: 'Save a backup here, send the file to the new phone, and restore it there.' },
          ]}
        />
      </Screen>
      <ShopForm
        open={open}
        settings={data}
        onClose={() => setOpen(false)}
        onSave={async (settings) => {
          setOpen(false);
          if (await change((db) => repository.saveSettings(db, settings))) toast({ text: 'Your orders are set.' });
        }}
      />
    </>
  );
}
