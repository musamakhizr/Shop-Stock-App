import { Stack } from 'expo-router';
import { SQLiteProvider } from 'expo-sqlite';
import MessageCircle from 'lucide-react-native/icons/message-circle';
import Package from 'lucide-react-native/icons/package';

import { brand } from '../brand';
import { DATABASE_NAME, prepareDatabase, TABLES } from '../data/database';
import { ShieldCheck } from '../kit/icons';
import { KitProvider } from '../kit/KitProvider';
import { WelcomeGate } from '../kit/screens/WelcomeGate';
import { DataProvider, useData } from '../store';

const PAGES = [
  { icon: Package, title: 'See what is running low', text: 'Give each item a minimum. What is below it stands at the top of the list.' },
  { icon: MessageCircle, title: 'Order in one message', text: 'The order list is written for you, ready to send by WhatsApp.' },
  { icon: ShieldCheck, title: 'Private, also without internet', text: 'No account and no server. The stock list stays on your phone.' },
];

export default function RootLayout() {
  return (
    <KitProvider brand={brand}>
      <SQLiteProvider databaseName={DATABASE_NAME} onInit={prepareDatabase}>
        <DataProvider>
          <Pages />
        </DataProvider>
      </SQLiteProvider>
    </KitProvider>
  );
}

function Pages() {
  const { data, change } = useData();
  // "Start" may only remove invented examples, never the stock of someone who comes from version 1.
  return (
    <WelcomeGate pages={PAGES} tables={data.onlyExamples ? TABLES : []} change={change}>
      <Stack screenOptions={{ headerShown: false }} />
    </WelcomeGate>
  );
}
