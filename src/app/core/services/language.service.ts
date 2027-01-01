import { registerLocaleData } from '@angular/common';
import localeRu from '@angular/common/locales/ru';
import { computed, DOCUMENT, effect, inject, Injectable, signal } from '@angular/core';
import { Product } from '../models/product';

registerLocaleData(localeRu);

type Language = 'ru' | 'en';
const storageKey = 'tech-store-preferred-language';

const messages = {
  ru: {
    catalog: 'Каталог товаров',
    emptyCatalog: 'Товаров пока нет',
    stock: 'В наличии',
    unavailable: 'Нет в наличии',
    buy: 'В корзину',
    inCart: 'В корзине',
    stockLimit: 'Достигнут лимит',
    cart: 'Корзина',
    emptyCart: 'Корзина пуста',
    remove: 'Удалить',
    clear: 'Очистить корзину',
    total: 'Итого',
    language: 'Язык',
    increase: 'Увеличить количество',
    decrease: 'Уменьшить количество',
    checkout: 'Оформление заказа',
    notFound: 'Страница не найдена',
    notFoundDescription: 'Проверьте адрес или вернитесь в каталог.',
    backToCatalog: 'Вернуться в каталог',
    customerName: 'Имя',
    email: 'Электронная почта',
    deliveryMethod: 'Способ получения',
    delivery: 'Доставка',
    pickup: 'Самовывоз',
    address: 'Адрес доставки',
    requiredField: 'Заполните это поле',
    invalidEmail: 'Введите корректный email',
    placeOrder: 'Оформить заказ',
    orderSuccess: 'Заказ оформлен.',
    demoOrder: 'Демонстрационный заказ. Данные не отправляются и оплата не производится.',
  },
  en: {
    catalog: 'Product catalog',
    emptyCatalog: 'No products yet',
    stock: 'In stock',
    unavailable: 'Out of stock',
    buy: 'Add to cart',
    inCart: 'In cart',
    stockLimit: 'Stock limit reached',
    cart: 'Cart',
    emptyCart: 'Your cart is empty',
    remove: 'Remove',
    clear: 'Clear cart',
    total: 'Total',
    language: 'Language',
    increase: 'Increase quantity',
    decrease: 'Decrease quantity',
    checkout: 'Checkout',
    notFound: 'Page not found',
    notFoundDescription: 'Check the address or return to the catalog.',
    backToCatalog: 'Back to catalog',
    customerName: 'Name',
    email: 'Email',
    deliveryMethod: 'Delivery method',
    delivery: 'Delivery',
    pickup: 'Pickup',
    address: 'Delivery address',
    requiredField: 'This field is required',
    invalidEmail: 'Enter a valid email',
    placeOrder: 'Place order',
    orderSuccess: 'Order placed.',
    demoOrder: 'Demo order. No data is sent and no payment is processed.',
  },
} satisfies Record<Language, Record<string, string>>;

type ProductText = Pick<Product, 'name' | 'description'>;
const englishProducts = new Map<number, ProductText>([
  [1, { name: 'Laptop', description: '16 GB RAM, 512 GB SSD' }],
  [2, { name: 'Smartphone', description: 'OLED display, 256 GB' }],
  [3, { name: 'Headphones', description: 'Wireless with noise cancellation' }],
]);

function savedLanguage(): Language {
  try {
    return localStorage.getItem(storageKey) === 'ru' ? 'ru' : 'en';
  } catch {
    return 'en';
  }
}

@Injectable({ providedIn: 'root' })
export class LanguageService {
  private readonly document = inject(DOCUMENT);
  readonly language = signal<Language>(savedLanguage());
  readonly text = computed(() => messages[this.language()]);
  readonly locale = computed(() => (this.language() === 'ru' ? 'ru-RU' : 'en-US'));

  constructor() {
    effect(() => {
      this.document.documentElement.lang = this.language();
      try {
        localStorage.setItem(storageKey, this.language());
      } catch {
        // Language switching also works when the browser blocks storage.
      }
    });
  }

  purchaseLabel(stock: number, quantity: number): string {
    if (stock === 0) return this.text().unavailable;
    if (quantity >= stock) return this.text().stockLimit;
    return this.text().buy;
  }

  product(product: Product): ProductText {
    return this.language() === 'en' ? (englishProducts.get(product.id) ?? product) : product;
  }
}
