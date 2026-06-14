import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, inject, signal } from '@angular/core';
import { disabled, email, form, FormField, minLength, required } from '@angular/forms/signals';
import { finalize } from 'rxjs';
import { AuthService } from './core/auth.service';
import { CustomerService } from './core/customer.service';
import { AuthRequest, Customer, CustomerRequest } from './core/auth.models';

@Component({
  selector: 'app-root',
  imports: [FormField],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  private readonly auth = inject(AuthService);
  private readonly customersApi = inject(CustomerService);

  readonly currentUser = this.auth.currentUser;
  readonly isAuthenticated = this.auth.isAuthenticated;
  readonly customers = signal<Customer[]>([]);
  readonly mode = signal<'login' | 'register'>('login');
  private readonly authenticating = signal(false);
  private readonly loadingCustomers = signal(false);
  private readonly creatingCustomer = signal(false);
  private readonly authError = signal<unknown>(null);
  private readonly customersError = signal<unknown>(null);
  private readonly createError = signal<unknown>(null);
  readonly busy = computed(() =>
    this.authenticating() || this.loadingCustomers() || this.creatingCustomer(),
  );
  readonly message = signal('Sign in or register to receive a JWT and call the protected API.');
  readonly statusMessage = computed(() => {
    const authError = this.authError();
    if (authError) {
      return this.errorMessage(authError, 'Authentication failed.');
    }

    const createError = this.createError();
    if (createError) {
      return this.errorMessage(createError, 'Could not create customer.');
    }

    const customersError = this.customersError();
    return customersError
      ? this.errorMessage(customersError, 'Could not load customers.')
      : this.message();
  });

  private readonly credentials = signal<AuthRequest>({
    email: 'demo@example.com',
    password: 'password123',
  });
  readonly authForm = form(this.credentials, (credentials) => {
    required(credentials.email);
    email(credentials.email);
    required(credentials.password);
    minLength(credentials.password, 6);
  });

  private readonly newCustomer = signal<CustomerRequest>({
    name: 'Ada Lovelace',
    company: 'Analytical Engines Ltd',
  });
  readonly customerForm = form(this.newCustomer, (customer) => {
    required(customer.name);
    required(customer.company);
    disabled(customer.name, { when: () => !this.auth.isAuthenticated() });
    disabled(customer.company, { when: () => !this.auth.isAuthenticated() });
  });

  submitAuth(): void {
    this.message.set('Authenticating...');
    this.authError.set(null);
    this.authenticating.set(true);
    const request = this.credentials();
    const authentication = this.mode() === 'login'
      ? this.auth.login(request)
      : this.auth.register(request);

    authentication.pipe(finalize(() => this.authenticating.set(false))).subscribe({
      next: () => {
        this.message.set('JWT stored. Protected requests now include Authorization and X-App-Client headers.');
        this.loadCustomers();
      },
      error: (error) => this.authError.set(error),
    });
  }

  loadCustomers(): void {
    this.customersError.set(null);
    this.loadingCustomers.set(true);
    this.customersApi.getCustomers()
      .pipe(finalize(() => this.loadingCustomers.set(false)))
      .subscribe({
        next: (customers) => this.customers.set(customers),
        error: (error) => this.customersError.set(error),
      });
  }

  addCustomer(): void {
    this.createError.set(null);
    this.creatingCustomer.set(true);
    this.customersApi.create(this.newCustomer())
      .pipe(finalize(() => this.creatingCustomer.set(false)))
      .subscribe({
        next: (customer) => {
          this.customers.update((items) => [customer, ...items]);
          this.newCustomer.set({ name: '', company: '' });
          this.message.set('Customer created through the protected endpoint.');
        },
        error: (error) => this.createError.set(error),
      });
  }

  logout(): void {
    this.auth.logout();
    this.customers.set([]);
    this.authError.set(null);
    this.customersError.set(null);
    this.createError.set(null);
    this.message.set('Logged out. The JWT was removed from local storage.');
  }

  private errorMessage(error: unknown, fallback: string): string {
    return error instanceof HttpErrorResponse && typeof error.error?.message === 'string'
      ? error.error.message
      : fallback;
  }
}
