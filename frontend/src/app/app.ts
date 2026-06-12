import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AuthService } from './core/auth.service';
import { CustomerService } from './core/customer.service';
import { AuthRequest, Customer, CustomerRequest } from './core/auth.models';

@Component({
  selector: 'app-root',
  imports: [FormsModule],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {
  private readonly auth = inject(AuthService);
  private readonly customersApi = inject(CustomerService);

  readonly currentUser = this.auth.currentUser;
  readonly isAuthenticated = computed(() => this.currentUser() !== null);
  readonly customers = signal<Customer[]>([]);
  readonly mode = signal<'login' | 'register'>('login');
  readonly busy = signal(false);
  readonly message = signal('Sign in or register to receive a JWT and call the protected API.');

  credentials: AuthRequest = {
    email: 'demo@example.com',
    password: 'password123',
  };

  newCustomer: CustomerRequest = {
    name: 'Ada Lovelace',
    company: 'Analytical Engines Ltd',
  };

  submitAuth(): void {
    this.busy.set(true);
    this.message.set('Authenticating...');
    const request = { ...this.credentials };
    const source = this.mode() === 'login' ? this.auth.login(request) : this.auth.register(request);

    source.subscribe({
      next: () => {
        this.message.set('JWT stored. Protected requests now include Authorization and X-App-Client headers.');
        this.loadCustomers();
      },
      error: (error) => {
        this.busy.set(false);
        this.message.set(error.error?.message ?? 'Authentication failed.');
      },
    });
  }

  loadCustomers(): void {
    this.busy.set(true);
    this.customersApi.list().subscribe({
      next: (customers) => {
        this.customers.set(customers);
        this.busy.set(false);
      },
      error: (error) => {
        this.busy.set(false);
        this.message.set(error.error?.message ?? 'Could not load customers.');
      },
    });
  }

  addCustomer(): void {
    this.busy.set(true);
    this.customersApi.create({ ...this.newCustomer }).subscribe({
      next: (customer) => {
        this.customers.update((items) => [customer, ...items]);
        this.newCustomer = { name: '', company: '' };
        this.busy.set(false);
        this.message.set('Customer created through the protected endpoint.');
      },
      error: (error) => {
        this.busy.set(false);
        this.message.set(error.error?.message ?? 'Could not create customer.');
      },
    });
  }

  logout(): void {
    this.auth.logout();
    this.customers.set([]);
    this.message.set('Logged out. The JWT was removed from local storage.');
  }
}
