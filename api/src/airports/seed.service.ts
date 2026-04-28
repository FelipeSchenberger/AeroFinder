import { Injectable, OnApplicationBootstrap, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Airport } from './schemas/airport.schema';
import Redis from 'ioredis';
import * as fs from 'fs';
import * as path from 'path';

interface AirportJson {
  name: string;
  city: string;
  iata_faa?: string;
  icao?: string;
  lat: number;
  lng: number;
  alt?: number;
  tz?: string;
}

@Injectable()
export class SeedService implements OnApplicationBootstrap {
  private readonly logger = new Logger(SeedService.name);
  private redisGeo: Redis;
  private redisPop: Redis;

  constructor(
    @InjectModel(Airport.name)
    private airportModel: Model<Airport>,
  ) {
    this.redisGeo = new Redis({
      host: process.env.REDIS_GEO_HOST || 'localhost',
      port: parseInt(process.env.REDIS_GEO_PORT || '6379', 10),
    });
    this.redisPop = new Redis({
      host: process.env.REDIS_POP_HOST || 'localhost',
      port: parseInt(process.env.REDIS_POP_PORT || '6379', 10),
    });
  }

  async onApplicationBootstrap() {
    await this.seed();
  }

  async seed() {
    this.logger.log('Checking database state for seeding...');
    const count = await this.airportModel.countDocuments();
    this.logger.log(`Current document count: ${count}`);

    if (count > 0) {
      this.logger.log('Database already seeded, skipping...');
      return;
    }

    // Try multiple possible paths to be robust
    const possiblePaths = [
      path.join(__dirname, '../../../../seed/data_trasport.json'),
      '/app/seed/data_trasport.json',
      './seed/data_trasport.json',
    ];

    let filePath = '';
    for (const p of possiblePaths) {
      this.logger.log(`Checking path: ${p}`);
      if (fs.existsSync(p)) {
        filePath = p;
        break;
      }
    }

    if (!filePath) {
      this.logger.error(
        `Seed file not found in any of: ${possiblePaths.join(', ')}`,
      );
      return;
    }

    this.logger.log(`Reading seed file from ${filePath}...`);
    const fileContent = fs.readFileSync(filePath, 'utf8');
    const data: AirportJson[] = JSON.parse(fileContent);

    this.logger.log(`Seeding ${data.length} airports...`);

    for (const item of data) {
      const airportData = {
        name: item.name || 'Unknown',
        city: item.city || 'Unknown',
        iata: item.iata_faa,
        icao: item.icao || '',
        lat: item.lat,
        lng: item.lng,
        alt: item.alt || 0,
        tz: item.tz || 'UTC',
      };

      if (!airportData.iata) continue;

      // Save to MongoDB
      await this.airportModel.create(airportData);

      // Save to Redis GEO
      await this.redisGeo.geoadd(
        'airports-geo',
        airportData.lng,
        airportData.lat,
        airportData.iata,
      );

      // Initialize Popularity ZSET in redis-pop
      await this.redisPop.zadd('airport_popularity', 0, airportData.iata);
    }

    this.logger.log('Seeding completed successfully');
  }
}
