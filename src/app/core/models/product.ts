import { Language } from '../i18n/language';

interface ProductText {
  name: string;
  description: string;
}

export interface Product {
  id: number;
  text: Record<Language, ProductText>;
  price: number;
  stock: number;
}
