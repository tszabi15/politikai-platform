import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface SimulationOption {
  id: string;
  label_hu: string;
  label_en: string;
  party_id?: string;
  politician_id?: string;
  color?: string;
}

export interface SimulationQuestion {
  id: string;
  simulation_id: string;
  question_hu: string;
  question_en: string;
  type: string;
  options: SimulationOption[];
  order_index: number;
  is_required: boolean;
  allow_multiple: boolean;
}

export interface Simulation {
  id: string;
  title_hu: string;
  title_en: string;
  description_hu?: string;
  description_en?: string;
  type: string;
  status: string;
  created_by: string;
  starts_at?: string;
  ends_at?: string;
  allow_anonymous: boolean;
  show_results_before_close: boolean;
  use_constituencies: boolean;
  election_year?: number;
  constituency_type?: string;
  created_at: string;
  updated_at: string;
  questions: SimulationQuestion[];
  total_votes: number;
}

export interface VoteAnswer {
  question_id: string;
  selected_options: string[];
}

export interface VoteSubmit {
  constituency_id?: string | null;
  answers: VoteAnswer[];
}

export interface OptionResult {
  option_id: string;
  label_hu: string;
  label_en: string;
  vote_count: number;
  percentage: number;
  color?: string;
}

export interface QuestionResult {
  question_id: string;
  question_hu: string;
  question_en: string;
  type: string;
  total_responses: number;
  options: OptionResult[];
}

export interface SimulationResults {
  simulation_id: string;
  title_hu: string;
  title_en: string;
  status: string;
  total_votes: number;
  questions: QuestionResult[];
}

export interface SimulationCreate {
  title_hu: string;
  title_en: string;
  description_hu?: string;
  description_en?: string;
  type: string;
  starts_at?: string;
  ends_at?: string;
  allow_anonymous: boolean;
  show_results_before_close: boolean;
  use_constituencies?: boolean;
  election_year?: number;
  constituency_type?: string;
  questions: any[];
}

@Injectable({ providedIn: 'root' })
export class SimulationService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/v1/simulations`;

  getSimulations(status?: string): Observable<Simulation[]> {
    const params = status ? `?status=${status}` : '';
    return this.http.get<Simulation[]>(`${this.apiUrl}/${params}`);
  }

  getSimulation(id: string): Observable<Simulation> {
    return this.http.get<Simulation>(`${this.apiUrl}/${id}`);
  }

  getResults(id: string): Observable<SimulationResults> {
    return this.http.get<SimulationResults>(`${this.apiUrl}/${id}/results`);
  }

  getMyVote(id: string): Observable<{ voted: boolean; answers: any }> {
    return this.http.get<{ voted: boolean; answers: any }>(`${this.apiUrl}/${id}/my-vote`);
  }

  submitVote(id: string, vote: VoteSubmit): Observable<any> {
    return this.http.post(`${this.apiUrl}/${id}/vote`, vote);
  }

  createSimulation(data: SimulationCreate): Observable<Simulation> {
    return this.http.post<Simulation>(`${this.apiUrl}/`, data);
  }

  updateSimulation(id: string, data: Partial<SimulationCreate>): Observable<Simulation> {
    return this.http.put<Simulation>(`${this.apiUrl}/${id}`, data);
  }

  updateStatus(id: string, status: string): Observable<any> {
    return this.http.patch(`${this.apiUrl}/${id}/status`, { status });
  }

  deleteSimulation(id: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }

  addQuestion(simulationId: string, question: any): Observable<SimulationQuestion> {
    return this.http.post<SimulationQuestion>(`${this.apiUrl}/${simulationId}/questions`, question);
  }

  deleteQuestion(simulationId: string, questionId: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${simulationId}/questions/${questionId}`);
  }
}
