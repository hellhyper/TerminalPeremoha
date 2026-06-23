import { initializeApp } from 'firebase/app';
import { 
  getFirestore, 
  collection, 
  onSnapshot, 
  doc, 
  setDoc, 
  updateDoc, 
  deleteDoc, 
  getDocs 
} from 'firebase/firestore';
import { Terminal, HistoryEntry, Instruction } from '../types';
import firebaseConfig from '../../firebase-applet-config.json';

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);

// Default initial data to seed if database is empty
const INITIAL_TERMINALS: Terminal[] = [
  {
    id: "1",
    model: "Honeywell EDA51",
    serialNumber: "EDA51-23091103",
    status: "На складе",
    createdAt: "2026-06-23T21:52:14.755Z"
  },
  {
    id: "2",
    model: "Zebra TC21",
    serialNumber: "TC21-9840293",
    status: "В кабинете",
    createdAt: "2026-06-23T21:52:14.755Z"
  },
  {
    id: "3",
    model: "Urovo RT40",
    serialNumber: "RT40-48209382",
    status: "В ремонте",
    createdAt: "2026-06-23T21:52:14.755Z"
  }
];

const INITIAL_HISTORY: HistoryEntry[] = [
  {
    id: "h1",
    terminalId: "2",
    model: "Zebra TC21",
    serialNumber: "TC21-9840293",
    malfunction: "Разбит тачскрин при падении на складе",
    dateToIT: "2026-05-10",
    dateToSC: "2026-05-12",
    repairedBy: "Сервисный Центр \"Реновация\"",
    dateFromRepair: "2026-05-18",
    dateToWarehouse: "2026-05-20",
    rc: "РЦ Ногинск",
    zno: "ЗНО-45892",
    createdAt: "2026-06-23T21:52:14.755Z"
  },
  {
    id: "h2",
    terminalId: "3",
    model: "Urovo RT40",
    serialNumber: "RT40-48209382",
    malfunction: "Не сканирует штрихкоды",
    dateToIT: "2026-05-15",
    dateToSC: "2026-05-16",
    repairedBy: "РМ-Технолоджи",
    dateFromRepair: "2026-05-22",
    dateToWarehouse: "",
    rc: "РЦ Ногинск",
    zno: "ЗНО-45903",
    createdAt: "2026-06-23T21:52:14.755Z"
  }
];

const INITIAL_INSTRUCTIONS: Instruction[] = [
  {
    id: "i1",
    title: "Калибровка экрана Zebra TC21 / TC26",
    content: "### Пошаговая калибровка сенсорного экрана:\n\n1. Перейдите в **Настройки** -> **Экран** -> **Дополнительно**.\n2. Выберите пункт **Калибровка сенсорной панели**.\n3. Положите ТСД на ровную поверхность.\n4. Нажимайте на перекрестия, последовательно появляющиеся на экране, тонким стилусом или пальцем.\n5. По завершении нажмите **Сохранить** и перезагрузите устройство.",
    category: "Настройка ТСД",
    createdAt: "2026-06-23T21:52:14.755Z"
  },
  {
    id: "i2",
    title: "Инструкция по отправке ТСД в СЦ через транспортную компанию",
    content: "### Процедура подготовки и отправки оборудования в ремонт:\n\n1. **Создайте ЗНО** в инфосистеме, прикрепив описание неисправности.\n2. Тщательно упакуйте терминал в пузырчатую пленку (минимум 3 слоя) и вложите в картонную коробку.\n3. Обязательно вложите внутрь сопроводительный лист со штрихкодом ЗНО, моделью, серийным номером и ФИО отправителя.\n4. На коробке напишите крупно номер ЗНО и адрес СЦ.\n5. Передайте курьеру ТК и внесите номер накладной в лог движения.",
    category: "Логистика и отправка",
    createdAt: "2026-06-23T21:52:14.755Z"
  }
];

// Seeding function (run once if the terminals collection is empty)
export async function seedDatabaseIfEmpty() {
  try {
    const snap = await getDocs(collection(db, 'terminals'));
    if (snap.empty) {
      console.log('Seeding Firestore database with default records...');
      for (const term of INITIAL_TERMINALS) {
        await setDoc(doc(db, 'terminals', term.id), term);
      }
      for (const hist of INITIAL_HISTORY) {
        await setDoc(doc(db, 'history', hist.id), hist);
      }
      for (const inst of INITIAL_INSTRUCTIONS) {
        await setDoc(doc(db, 'instructions', inst.id), inst);
      }
      console.log('Firestore database seeded successfully!');
    }
  } catch (error) {
    console.error('Error seeding Firestore database:', error);
  }
}

// Subscriptions
export function subscribeTerminals(callback: (data: Terminal[]) => void) {
  return onSnapshot(collection(db, 'terminals'), (snapshot) => {
    const list: Terminal[] = [];
    snapshot.forEach((docSnap) => {
      list.push(docSnap.data() as Terminal);
    });
    // Sort descending by createdAt
    list.sort((a, b) => {
      const tA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
      const tB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
      return tB - tA;
    });
    callback(list);
  }, (err) => {
    console.error('Firestore terminals subscription error:', err);
  });
}

export function subscribeHistory(callback: (data: HistoryEntry[]) => void) {
  return onSnapshot(collection(db, 'history'), (snapshot) => {
    const list: HistoryEntry[] = [];
    snapshot.forEach((docSnap) => {
      list.push(docSnap.data() as HistoryEntry);
    });
    // Sort descending by createdAt
    list.sort((a, b) => {
      const tA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
      const tB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
      return tB - tA;
    });
    callback(list);
  }, (err) => {
    console.error('Firestore history subscription error:', err);
  });
}

export function subscribeInstructions(callback: (data: Instruction[]) => void) {
  return onSnapshot(collection(db, 'instructions'), (snapshot) => {
    const list: Instruction[] = [];
    snapshot.forEach((docSnap) => {
      list.push(docSnap.data() as Instruction);
    });
    // Sort descending by createdAt
    list.sort((a, b) => {
      const tA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
      const tB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
      return tB - tA;
    });
    callback(list);
  }, (err) => {
    console.error('Firestore instructions subscription error:', err);
  });
}

// Writes
export async function dbAddTerminal(term: Omit<Terminal, 'id' | 'createdAt'>) {
  const newId = doc(collection(db, 'terminals')).id;
  const item: Terminal = {
    ...term,
    id: newId,
    createdAt: new Date().toISOString()
  };
  await setDoc(doc(db, 'terminals', newId), item);
  return item;
}

export async function dbUpdateTerminal(id: string, fields: Partial<Terminal>) {
  await updateDoc(doc(db, 'terminals', id), fields);
}

export async function dbDeleteTerminal(id: string) {
  await deleteDoc(doc(db, 'terminals', id));
}

export async function dbAddHistory(entry: Omit<HistoryEntry, 'id' | 'createdAt'>) {
  const newId = doc(collection(db, 'history')).id;
  const item: HistoryEntry = {
    ...entry,
    id: newId,
    createdAt: new Date().toISOString()
  };
  await setDoc(doc(db, 'history', newId), item);
  return item;
}

export async function dbUpdateHistory(id: string, fields: Partial<HistoryEntry>) {
  await updateDoc(doc(db, 'history', id), fields);
}

export async function dbDeleteHistory(id: string) {
  await deleteDoc(doc(db, 'history', id));
}

export async function dbAddInstruction(inst: Omit<Instruction, 'id' | 'createdAt'>) {
  const newId = doc(collection(db, 'instructions')).id;
  const item: Instruction = {
    ...inst,
    id: newId,
    createdAt: new Date().toISOString()
  };
  await setDoc(doc(db, 'instructions', newId), item);
  return item;
}

export async function dbUpdateInstruction(id: string, fields: Partial<Instruction>) {
  await updateDoc(doc(db, 'instructions', id), fields);
}

export async function dbDeleteInstruction(id: string) {
  await deleteDoc(doc(db, 'instructions', id));
}
