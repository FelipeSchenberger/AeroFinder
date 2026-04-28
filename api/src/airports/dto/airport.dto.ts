export class CreateAirportDto {
  name: string;
  city: string;
  iata: string;
  icao: string;
  lat: number;
  lng: number;
  alt?: number;
  tz?: string;
}

export class UpdateAirportDto {
  name?: string;
  city?: string;
  iata?: string;
  icao?: string;
  lat?: number;
  lng?: number;
  alt?: number;
  tz?: string;
}
