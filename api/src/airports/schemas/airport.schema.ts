import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema()
export class Airport extends Document {
  @Prop({ required: true })
  name: string;

  @Prop({ required: true })
  city: string;

  @Prop({ required: true, unique: true })
  iata: string; // From iata_faa

  @Prop({ required: false })
  icao: string;

  @Prop({ required: true })
  lat: number;

  @Prop({ required: true })
  lng: number;

  @Prop({ required: false })
  alt: number;

  @Prop({ required: false })
  tz: string;
}

export const AirportSchema = SchemaFactory.createForClass(Airport);
