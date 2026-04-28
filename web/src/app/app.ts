import { Component } from '@angular/core';
import { NavbarComponent } from './components/navbar.component';
import { HeroComponent } from './components/hero.component';
import { MapComponent } from './components/map.component';
import { PopularComponent } from './components/popular.component';
import { AddAirportComponent } from './components/add-airport.component';
import { ManageAirportsComponent } from './components/manage-airports.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [NavbarComponent, HeroComponent, MapComponent, PopularComponent, AddAirportComponent, ManageAirportsComponent],
  template: `
    <app-navbar />
    <app-hero />
    <app-map />
    <app-popular />
    <app-add-airport />
    <app-manage-airports />
  `,
  styles: [`
    :host { display: block; }
  `]
})
export class App {}
