import { Component, AfterViewInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AirportService, Airport } from '../services/airport.service';
import { Subject, Subscription, of } from 'rxjs';
import { debounceTime, distinctUntilChanged, switchMap, catchError } from 'rxjs/operators';

declare var L: any;


interface AddressSuggestion {
  display_name: string;
  lat: number;
  lng: number;
}

@Component({
  selector: 'app-map',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <section class="map-section" id="map">

      <!-- Section header -->
      <div class="map-header">
        <div class="section-badge">🗺 Mapa</div>
        <h2 class="section-title">AeroFinder Mapa</h2>
        <p class="section-sub">Busca aeropuertos por ciudad o direccion</p>
      </div>

      <!-- Search panel -->
      <div class="search-panel">
        <div class="search-row">

          <!-- Address input with autocomplete -->
          <div class="input-wrapper" id="address-wrapper">
            <span class="input-icon">📍</span>
            <input
              id="address-input"
              type="text"
              class="search-input"
              placeholder="Ciudad o direccion…"
              [(ngModel)]="addressQuery"
              (input)="onAddressInput()"
              (keyup.enter)="search()"
              (focus)="showSuggestions = suggestions.length > 0"
              autocomplete="off"
            />
            <div class="suggestions-dropdown" *ngIf="showSuggestions && suggestions.length > 0">
              <div
                class="suggestion-item"
                *ngFor="let s of suggestions; let i = index"
                (click)="selectSuggestion(s)"
                [class.highlight]="i === 0"
              >
                <span class="suggestion-icon">📌</span>
                <span class="suggestion-text">{{ s.display_name }}</span>
              </div>
            </div>
          </div>

          <!-- Radius slider -->
          <div class="radius-wrapper">
            <label class="radius-label">
              Radio:&nbsp;<strong>{{ radius }}&nbsp;km</strong>
            </label>
            <input
              id="radius-slider"
              type="range"
              class="radius-slider"
              min="50" max="2000" step="10"
              [(ngModel)]="radius"
            />
          </div>

          <!-- Buttons -->
          <div class="btn-group">
            <button id="search-btn" class="btn-primary" (click)="search()" [disabled]="loading">
              <span *ngIf="!loading">🔍&nbsp;Buscar</span>
              <span *ngIf="loading" class="btn-loading">
                <span class="mini-loader"></span> Buscando…
              </span>
            </button>
            <button class="btn-geo" title="Use my location" (click)="useMyLocation()" [disabled]="loading">
              🎯
            </button>
            <button class="btn-clear" title="Clear search and show all" (click)="clearSearch()" *ngIf="isFiltering">
              ✕
            </button>
          </div>
        </div>

        <!-- Hint about clicking the map -->
        <div class="map-hint" *ngIf="!selectedLat">
          💡 <em>Tip:</em> Tambien puedes <strong>dar click en el mapa</strong> para establecer tu ubicacion
        </div>
        <div class="map-hint selected-hint" *ngIf="selectedLat !== null">
          📍 Location set: <strong>{{ selectedLat!.toFixed(4) }}, {{ selectedLng!.toFixed(4) }}</strong>
        </div>

        <!-- Result / error messages -->
        <div class="search-feedback">
          <p class="result-count" *ngIf="resultCount !== null && !errorMsg">
            <span *ngIf="resultCount > 0">
              ✅ Found <strong>{{ resultCount }}</strong> airport{{ resultCount === 1 ? '' : 's' }}
              within <strong>{{ radius }} km</strong>
            </span>
            <span *ngIf="resultCount === 0" class="no-results">
              😞 No airports found here. Try increasing the radius.
            </span>
          </p>
          <p class="error-msg" *ngIf="errorMsg">⚠️ {{ errorMsg }}</p>
        </div>
      </div>

      <!-- Map -->
      <div class="map-container">
        <div id="leaflet-map"></div>
      </div>

    </section>
  `,
  styles: [`
    .map-section {
      display: flex;
      flex-direction: column;
      min-height: auto;
      background: #05070f;
      padding: 3.5rem 2rem 0;
    }
    .map-header { text-align: center; margin-bottom: 2rem; }
    .section-badge {
      display: inline-block;
      padding: 0.35rem 1.1rem;
      border: 1px solid rgba(108, 99, 255, 0.35);
      border-radius: 100px;
      font-size: 0.82rem;
      color: #a78bfa;
      background: rgba(108, 99, 255, 0.08);
      margin-bottom: 1rem;
      letter-spacing: 0.06em;
    }
    .section-title {
      font-size: clamp(2rem, 5vw, 3rem);
      font-weight: 700;
      background: linear-gradient(135deg, #fff 0%, #a78bfa 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
      margin-bottom: 0.6rem;
    }
    .section-sub { color: #8892b0; font-size: 1rem; }
    .search-panel { max-width: 1000px; width: 100%; margin: 0 auto 1.5rem; }
    .search-row { display: flex; gap: 0.75rem; align-items: center; flex-wrap: wrap; }
    .input-wrapper { flex: 1; min-width: 200px; position: relative; }
    .input-icon { position: absolute; left: 1rem; top: 50%; transform: translateY(-50%); font-size: 1rem; pointer-events: none; z-index: 2; }
    .search-input {
      width: 100%;
      padding: 0.9rem 1rem 0.9rem 2.9rem;
      border-radius: 12px;
      border: 1px solid rgba(255,255,255,0.10);
      background: rgba(255,255,255,0.05);
      color: #f0f4ff;
      font-family: 'Outfit', sans-serif;
      font-size: 1rem;
      outline: none;
      transition: border-color 0.2s, background 0.2s;
    }
    .search-input:focus { border-color: #6c63ff; background: rgba(108, 99, 255, 0.08); }
    .suggestions-dropdown {
      position: absolute;
      top: calc(100% + 6px);
      left: 0;
      right: 0;
      background: rgba(11, 12, 26, 0.98);
      border: 1px solid rgba(108, 99, 255, 0.3);
      border-radius: 14px;
      box-shadow: 0 12px 48px rgba(0, 0, 0, 0.6);
      z-index: 999;
      overflow: hidden;
      animation: dropIn 0.18s ease;
    }
    .suggestion-item {
      display: flex;
      align-items: flex-start;
      gap: 0.65rem;
      padding: 0.85rem 1.1rem;
      cursor: pointer;
      border-bottom: 1px solid rgba(255, 255, 255, 0.04);
    }
    .suggestion-item:hover { background: rgba(108, 99, 255, 0.12); }
    .suggestion-text { font-size: 0.88rem; color: #c8cde0; line-height: 1.45; }
    .radius-wrapper { display: flex; flex-direction: column; gap: 0.3rem; min-width: 170px; }
    .radius-label { font-size: 0.82rem; color: #8892b0; }
    .radius-label strong { color: #00d4ff; }
    .radius-slider { -webkit-appearance: none; height: 5px; border-radius: 3px; background: linear-gradient(to right, #6c63ff, #00d4ff); cursor: pointer; }
    .radius-slider::-webkit-slider-thumb { -webkit-appearance: none; width: 18px; height: 18px; border-radius: 50%; background: white; }
    .btn-group { display: flex; gap: 0.5rem; }
    .btn-primary {
      padding: 0.9rem 1.8rem;
      border-radius: 12px;
      border: none;
      background: linear-gradient(135deg, #6c63ff, #00d4ff);
      color: white;
      font-family: 'Outfit', sans-serif;
      font-weight: 600;
      cursor: pointer;
      box-shadow: 0 4px 20px rgba(108, 99, 255, 0.3);
    }
    .btn-geo, .btn-clear {
      padding: 0.9rem 1rem;
      border-radius: 12px;
      border: 1px solid rgba(255,255,255,0.10);
      background: rgba(255,255,255,0.05);
      font-size: 1.2rem;
      cursor: pointer;
      color: white;
    }
    .btn-clear { color: #ff6b6b; font-size: 1rem; font-weight: bold; }
    .map-hint { font-size: 0.82rem; color: #4a5568; margin-top: 0.65rem; }
    .selected-hint { color: #8892b0; }
    .search-feedback { min-height: 1.6rem; margin-top: 0.6rem; }
    .result-count { font-size: 0.88rem; color: #8892b0; }
    .error-msg { font-size: 0.88rem; color: #ff6b6b; }
    .map-container { max-width: 1000px; width: 100%; margin: 0 auto; min-height: 500px; border-radius: 20px; overflow: hidden; border: 1px solid rgba(255,255,255,0.07); }
    #leaflet-map { height: 100%; min-height: 500px; width: 100%; cursor: crosshair; }
    @keyframes spin { to { transform: rotate(360deg); } }
    @keyframes dropIn { from { opacity: 0; transform: translateY(-8px); } to { opacity: 1; transform: translateY(0); } }
  `],
  host: { '(document:click)': 'onDocumentClick($event)' }
})
export class MapComponent implements AfterViewInit, OnDestroy {
  addressQuery = '';
  radius = 500;
  loading = false;
  resultCount: number | null = null;
  errorMsg = '';
  isFiltering = false;

  suggestions: AddressSuggestion[] = [];
  showSuggestions = false;
  private searchSubject = new Subject<string>();

  selectedLat: number | null = null;
  selectedLng: number | null = null;

  private map!: any;
  private markerCluster!: any;
  private allAirports: Airport[] = [];
  private radiusCircle: any = null;
  private centerMarker: any = null;
  private subs: Subscription[] = [];

  constructor(private airportService: AirportService, private cdr: ChangeDetectorRef) {
    const autoSub = this.searchSubject.pipe(
      debounceTime(250),
      distinctUntilChanged(),
      switchMap(query => {
        if (!query || query.trim().length < 2) return of([]);
        return this.airportService.searchAddresses(query).pipe(catchError(() => of([])));
      })
    ).subscribe(results => {
      this.suggestions = results;
      this.showSuggestions = results.length > 0;
    });
    this.subs.push(autoSub);

    this.subs.push(
      this.airportService.airportsChanged$.subscribe(() => {
        if (this.isFiltering && this.selectedLat !== null && this.selectedLng !== null) {
          this.loadNearby(this.selectedLat, this.selectedLng);
        } else {
          this.loadInitialAirports();
        }
      })
    );
  }

  ngAfterViewInit() {
    this.initMap();
  }

  ngOnDestroy() {
    this.subs.forEach(s => s.unsubscribe());
  }

  onAddressInput(): void {
    this.selectedLat = null;
    this.selectedLng = null;
    this.searchSubject.next(this.addressQuery);
  }

  selectSuggestion(s: AddressSuggestion): void {
    this.addressQuery = s.display_name;
    this.selectedLat = s.lat;
    this.selectedLng = s.lng;
    this.showSuggestions = false;
    this.suggestions = [];
  }

  onDocumentClick(event: MouseEvent): void {
    const wrapper = document.getElementById('address-wrapper');
    if (wrapper && !wrapper.contains(event.target as Node)) {
      this.showSuggestions = false;
    }
  }

  private initMap(): void {
    this.map = L.map('leaflet-map', { center: [20, 0], zoom: 2 });
    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/">OpenStreetMap</a> &copy; <a href="https://carto.com/">CARTO</a>'
    }).addTo(this.map);

    this.markerCluster = (L as any).markerClusterGroup({
      showCoverageOnHover: false,
      maxClusterRadius: 70,
      spiderfyOnMaxZoom: true,
      disableClusteringAtZoom: 14
    });
    this.map.addLayer(this.markerCluster);

    this.loadInitialAirports();

    this.map.on('click', (e: any) => {
      this.selectedLat = e.latlng.lat;
      this.selectedLng = e.latlng.lng;
      this.addressQuery = `${e.latlng.lat.toFixed(5)}, ${e.latlng.lng.toFixed(5)}`;
      this.suggestions = [];
      this.showSuggestions = false;
      if (this.centerMarker) this.map.removeLayer(this.centerMarker);
      this.centerMarker = L.circleMarker([e.latlng.lat, e.latlng.lng], {
        radius: 7, color: '#00d4ff', fillColor: '#00d4ff', fillOpacity: 0.9, weight: 2
      }).addTo(this.map).bindTooltip('Selected location', { direction: 'top', offset: [0, -8] });
    });
  }

  private loadInitialAirports(): void {
    this.loading = true;
    this.airportService.getAirports().subscribe({
      next: airports => {
        this.allAirports = airports;
        this.displayAirports(airports);
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.errorMsg = 'Failed to load airports.';
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  private displayAirports(airports: Airport[]): void {
    this.markerCluster.clearLayers();
    const markers = airports.map(a => this.createMarker(a));
    this.markerCluster.addLayers(markers);
  }

  private createMarker(airport: Airport): any {
    const icon = L.divIcon({
      className: '',
      html: `<div class="airport-pin">✈</div>`,
      iconSize: [36, 36],
      iconAnchor: [18, 18],
      popupAnchor: [0, -20]
    });
    const marker = L.marker([airport.lat, airport.lng], { icon });
    marker.on('click', () => {
      this.airportService.getAirport(airport.iata).subscribe(details => {
        marker.bindPopup(`
          <div class="popup-card">
            <div class="popup-iata">${details.iata}</div>
            <div class="popup-name">${details.name}</div>
            <div class="popup-city">📍 ${details.city}</div>
            ${details.tz ? `<div class="popup-tz">🕐 ${details.tz}</div>` : ''}
            ${details.alt != null ? `<div class="popup-alt">⬆ ${details.alt} ft</div>` : ''}
          </div>
        `, { className: 'custom-popup', maxWidth: 280 }).openPopup();
      });
    });
    return marker;
  }

  search(): void {
    this.showSuggestions = false;
    this.errorMsg = '';
    if (this.selectedLat !== null && this.selectedLng !== null) {
      this.loading = true;
      this.resultCount = null;
      this.loadNearby(this.selectedLat, this.selectedLng);
      return;
    }
    if (!this.addressQuery.trim()) {
      this.errorMsg = 'Please enter a city or click on the map.';
      return;
    }
    this.loading = true;
    this.airportService.geocodeAddress(this.addressQuery).subscribe({
      next: ({ lat, lng }) => { this.selectedLat = lat; this.selectedLng = lng; this.loadNearby(lat, lng); },
      error: () => { this.errorMsg = 'Location not found.'; this.loading = false; }
    });
  }

  clearSearch(): void {
    this.isFiltering = false;
    this.addressQuery = '';
    this.selectedLat = null;
    this.selectedLng = null;
    this.resultCount = null;
    if (this.radiusCircle) this.map.removeLayer(this.radiusCircle);
    if (this.centerMarker) this.map.removeLayer(this.centerMarker);
    this.displayAirports(this.allAirports);
    this.map.flyTo([20, 0], 2);
  }

  useMyLocation(): void {
    if (!navigator.geolocation) { this.errorMsg = 'Geolocation not supported.'; return; }
    this.loading = true;
    navigator.geolocation.getCurrentPosition(
      pos => {
        this.selectedLat = pos.coords.latitude; this.selectedLng = pos.coords.longitude;
        this.addressQuery = `${this.selectedLat.toFixed(5)}, ${this.selectedLng.toFixed(5)}`;
        this.loadNearby(this.selectedLat, this.selectedLng);
      },
      () => { this.errorMsg = 'Location access denied.'; this.loading = false; }
    );
  }

  private loadNearby(lat: number, lng: number): void {
    this.isFiltering = true;
    if (this.radiusCircle) this.map.removeLayer(this.radiusCircle);
    if (this.centerMarker) this.map.removeLayer(this.centerMarker);
    this.map.flyTo([lat, lng], 6, { duration: 1.5 });
    this.radiusCircle = L.circle([lat, lng], { radius: this.radius * 1000, color: '#6c63ff', fillColor: '#6c63ff', fillOpacity: 0.04, weight: 1.5, dashArray: '8 8' }).addTo(this.map);
    this.centerMarker = L.circleMarker([lat, lng], { radius: 7, color: '#00d4ff', fillColor: '#00d4ff', fillOpacity: 0.9, weight: 2 }).addTo(this.map).bindTooltip('Your location', { direction: 'top', offset: [0, -8] });
    this.airportService.getNearby(lat, lng, this.radius).subscribe({
      next: airports => { this.resultCount = airports.length; this.displayAirports(airports); this.loading = false; },
      error: () => { this.errorMsg = 'Nearby search failed.'; this.loading = false; }
    });
  }
}

