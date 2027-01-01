import { Product } from '../../core/models/product';

export const PRODUCTS: Product[] = [
  {
    id: 1,
    name: 'Ноутбук',
    description: '16 ГБ RAM, SSD 512 ГБ',
    price: 899,
    stock: 10
  },
  {
    id: 2,
    name: 'Смартфон',
    description: 'OLED-дисплей, 256 ГБ',
    price: 599,
    stock: 5
  },
  {
    id: 3,
    name: 'Наушники',
    description: 'Беспроводные, с шумоподавлением',
    price: 99,
    stock: 15
  }
];