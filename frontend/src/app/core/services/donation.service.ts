import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface DonationCreate {
    amount: number;
    currency?: string;
    message?: string;
}

export interface Donation {
    id: string;
    amount: number;
    currency: string;
    message?: string;
    status: string;
    created_at: string;
}

@Injectable({
    providedIn: 'root'
})
export class DonationService {
    private http = inject(HttpClient);
    private apiUrl = `${environment.apiUrl}/v1/donations`;

    createCheckoutSession(data: DonationCreate): Observable<{ url: string }> {
        return this.http.post<{ url: string }>(`${this.apiUrl}/create-checkout-session`, data);
    }

    getMyDonations(skip = 0, limit = 20): Observable<Donation[]> {
        return this.http.get<Donation[]>(`${this.apiUrl}/my-donations?skip=${skip}&limit=${limit}`);
    }
}
