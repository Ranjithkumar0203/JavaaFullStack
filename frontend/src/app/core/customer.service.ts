import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { API_CONFIG } from './api-config';
import { Customer, CustomerRequest } from './auth.models';

@Injectable({ providedIn: 'root' })
export class CustomerService {
  private readonly http = inject(HttpClient);
  private readonly config = inject(API_CONFIG);

  getCustomers(): Observable<Customer[]> {
   
    return this.http.get<Customer[]>(`${this.config.baseUrl}/customers`);
  }

  create(request: CustomerRequest): Observable<Customer> {
    return this.http.post<Customer>(`${this.config.baseUrl}/customers`, request);
  }

  
}
