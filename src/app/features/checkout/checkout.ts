import {
  afterNextRender,
  Component,
  ElementRef,
  inject,
  Injector,
  signal,
  viewChild,
} from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { CurrencyPipe } from '@angular/common';
import { CartService } from '../../core/services/cart.service';
import { LanguageService } from '../../core/services/language.service';
import { OrderService } from '../../core/services/order.service';

@Component({
  selector: 'app-checkout',
  imports: [ReactiveFormsModule, RouterLink, CurrencyPipe],
  templateUrl: './checkout.html',
  styles: [
    `
      form {
        display: grid;
        gap: 1rem;
        max-width: 32rem;
      }
      label {
        display: grid;
        gap: 0.35rem;
      }
      input,
      select {
        font: inherit;
        padding: 0.65rem;
      }
      .order-summary {
        margin-block: 1.5rem;
      }
      .order-summary dd {
        margin-left: 0;
      }
      .error {
        color: #b42318;
      }
    `,
  ],
})
export class Checkout {
  readonly cart = inject(CartService);
  private readonly orders = inject(OrderService);
  private readonly injector = inject(Injector);
  private readonly nameInput = viewChild<ElementRef<HTMLInputElement>>('nameInput');
  private readonly emailInput = viewChild<ElementRef<HTMLInputElement>>('emailInput');
  private readonly addressInput = viewChild<ElementRef<HTMLInputElement>>('addressInput');
  readonly i18n = inject(LanguageService);
  readonly submitted = signal(false);
  readonly confirmation = signal('');
  readonly orderError = signal(false);
  readonly placing = signal(false);
  readonly form = new FormGroup({
    name: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.pattern(/\S/)],
    }),
    email: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.email],
    }),
    delivery: new FormControl<'delivery' | 'pickup'>('delivery', { nonNullable: true }),
    address: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.pattern(/\S/)],
    }),
  });

  constructor() {
    this.form.controls.delivery.valueChanges.pipe(takeUntilDestroyed()).subscribe((method) => {
      const address = this.form.controls.address;
      address.setValidators(
        method === 'delivery' ? [Validators.required, Validators.pattern(/\S/)] : [],
      );
      address.updateValueAndValidity();
    });
  }

  showError(field: 'name' | 'email' | 'address'): boolean {
    const control = this.form.controls[field];
    return control.invalid && (control.touched || this.submitted());
  }

  private focusFirstInvalidField(): void {
    let input: typeof this.nameInput | undefined;
    if (this.form.controls.name.invalid) input = this.nameInput;
    else if (this.form.controls.email.invalid) input = this.emailInput;
    else if (this.form.controls.address.invalid) input = this.addressInput;
    if (input) {
      afterNextRender(() => input()?.nativeElement.focus(), { injector: this.injector });
    }
  }

  async submit(): Promise<void> {
    if (this.placing()) return;
    this.submitted.set(true);
    this.orderError.set(false);
    if (this.form.invalid || this.cart.isEmpty()) {
      this.form.markAllAsTouched();
      if (this.form.invalid) this.focusFirstInvalidField();
      return;
    }

    this.placing.set(true);
    try {
      const confirmation = await this.orders.placeOrder(this.form.getRawValue());
      this.confirmation.set(confirmation.id);
    } catch {
      this.orderError.set(true);
    } finally {
      this.placing.set(false);
    }
  }
}
