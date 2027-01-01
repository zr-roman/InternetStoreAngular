import { Component, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { CartService } from '../../core/services/cart.service';
import { LanguageService } from '../../core/services/language.service';

@Component({
  selector: 'app-checkout',
  imports: [ReactiveFormsModule, RouterLink],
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
      .error {
        color: #b42318;
      }
    `,
  ],
})
export class Checkout {
  readonly cart = inject(CartService);
  readonly i18n = inject(LanguageService);
  readonly submitted = signal(false);
  readonly confirmation = signal('');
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

  submit(): void {
    this.submitted.set(true);
    if (this.form.invalid || this.cart.isEmpty()) {
      this.form.markAllAsTouched();
      return;
    }
    // Demo checkout: no order is sent to a server.
    this.confirmation.set('DEMO-' + Date.now().toString(36).toUpperCase());
    this.cart.clear();
  }
}
