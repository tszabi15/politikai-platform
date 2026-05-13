import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface Constituency {
  id: string;
  name_hu: string;
  name_en: string;
  code: string;
  type: string;
  region: string | null;
  county: string | null;
  order_index: number;
}

export interface SimulationCandidate {
  id: string;
  simulation_id: string;
  constituency_id: string | null;
  name: string;
  party_name: string | null;
  party_color: string | null;
  bio: string | null;
  photo_url: string | null;
  order_index: number;
  ballot_type: string;
}

@Injectable({ providedIn: 'root' })
export class ConstituencyService {
  private http = inject(HttpClient);
  private base = `${environment.apiUrl}/simulations`;

  getConstituencies(type?: string, county?: string): Observable<Constituency[]> {
    let params = new HttpParams();
    if (type) params = params.set('type', type);
    if (county) params = params.set('county', county);
    return this.http.get<Constituency[]>(`${this.base}/constituencies/list`, { params });
  }

  getCandidates(simId: string, constituencyId?: string, ballotType?: string): Observable<SimulationCandidate[]> {
    let params = new HttpParams();
    if (constituencyId) params = params.set('constituency_id', constituencyId);
    if (ballotType) params = params.set('ballot_type', ballotType);
    return this.http.get<SimulationCandidate[]>(`${this.base}/${simId}/candidates`, { params });
  }

  addCandidate(simId: string, data: any): Observable<SimulationCandidate> {
    return this.http.post<SimulationCandidate>(`${this.base}/${simId}/candidates`, data);
  }

  deleteCandidate(simId: string, candidateId: string): Observable<void> {
    return this.http.delete<void>(`${this.base}/${simId}/candidates/${candidateId}`);
  }

  seedConstituencies(): Observable<any> {
    return this.http.post<any>(`${this.base}/constituencies/seed`, {});
  }

  getConstituencyResults(simId: string): Observable<any> {
    return this.http.get<any>(`${this.base}/${simId}/results/by-constituency`);
  }
}
