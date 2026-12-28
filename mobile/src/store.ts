import { loadShop } from './data/stockRepository';
import { createStore } from './kit/data/createStore';

export const { DataProvider, useData } = createStore(loadShop);
