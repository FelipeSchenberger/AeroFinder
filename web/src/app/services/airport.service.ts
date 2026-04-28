import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map, Subject, tap } from 'rxjs';

export interface Airport {
  iata: string;
  name: string;
  city: string;
  icao: string;
  lat: number;
  lng: number;
  alt?: number;
  tz?: string;
  popularity?: number;
}

@Injectable({
  providedIn: 'root'
})
export class AirportService {
  private apiUrl = 'http://localhost:3000/airports';
  private nominatimUrl = 'https://nominatim.openstreetmap.org/search';

  private airportsChanged = new Subject<void>();
  airportsChanged$ = this.airportsChanged.asObservable();

  constructor(private http: HttpClient) {}

  getAirports(): Observable<Airport[]> {
    return this.http.get<Airport[]>(this.apiUrl);
  }

  getAirport(iata: string): Observable<Airport> {
    return this.http.get<Airport>(`${this.apiUrl}/${iata}`);
  }

  getNearby(lat: number, lng: number, radius: number): Observable<Airport[]> {
    return this.http.get<Airport[]>(`${this.apiUrl}/nearby`, {
      params: { lat: lat.toString(), lng: lng.toString(), radius: radius.toString() }
    });
  }

  getPopular(): Observable<Airport[]> {
    return this.http.get<Airport[]>(`${this.apiUrl}/popular`);
  }

  geocodeAddress(query: string): Observable<{ lat: number; lng: number }> {
    return this.http.get<any[]>(this.nominatimUrl, {
      params: { q: query, format: 'json', limit: '1' }
    }).pipe(
      map(results => {
        if (!results || results.length === 0) {
          throw new Error('No results found');
        }
        return {
          lat: parseFloat(results[0].lat),
          lng: parseFloat(results[0].lon)
        };
      })
    );
  }

  searchAddresses(query: string): Observable<{ display_name: string; lat: number; lng: number }[]> {
    return this.http.get<any[]>(this.nominatimUrl, {
      params: { q: query, format: 'json', limit: '8', addressdetails: '1', dedupe: '1' }
    }).pipe(
      map(results =>
        (results || []).map(r => ({
          display_name: r.display_name,
          lat: parseFloat(r.lat),
          lng: parseFloat(r.lon)
        }))
      )
    );
  }

  createAirport(data: CreateAirportPayload): Observable<Airport> {
    return this.http.post<Airport>(this.apiUrl, data).pipe(
      tap(() => this.airportsChanged.next())
    );
  }

  updateAirport(iata: string, data: Partial<CreateAirportPayload>): Observable<Airport> {
    return this.http.put<Airport>(`${this.apiUrl}/${iata}`, data).pipe(
      tap(() => this.airportsChanged.next())
    );
  }

  deleteAirport(iata: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${iata}`).pipe(
      tap(() => this.airportsChanged.next())
    );
  }
}

export interface CreateAirportPayload {
  name: string;
  city: string;
  iata: string;
  icao: string;
  lat: number;
  lng: number;
  alt?: number;
  tz?: string;
}
