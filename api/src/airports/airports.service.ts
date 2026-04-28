import { Injectable, NotFoundException, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Airport } from './schemas/airport.schema';
import Redis from 'ioredis';
import { CreateAirportDto, UpdateAirportDto } from './dto/airport.dto';

@Injectable()
export class AirportsService {
  private readonly logger = new Logger(AirportsService.name);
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

  async create(createAirportDto: CreateAirportDto): Promise<Airport> {
    const airport = await this.airportModel.create(createAirportDto);

    await this.redisGeo.geoadd(
      'airports-geo',
      airport.lng,
      airport.lat,
      airport.iata,
    );

    await this.redisPop.zadd('airport_popularity', 0, airport.iata);

    return airport;
  }

  async findAll(): Promise<Airport[]> {
    return this.airportModel.find().exec();
  }

  async findOne(iata: string): Promise<Airport> {
    const airport = await this.airportModel.findOne({ iata }).exec();
    if (!airport) {
      throw new NotFoundException(`Airport with IATA ${iata} not found`);
    }

    await this.redisPop.zincrby('airport_popularity', 1, iata);
    await this.redisPop.expire('airport_popularity', 60000);

    return airport;
  }

  async update(
    iata: string,
    updateAirportDto: UpdateAirportDto,
  ): Promise<Airport> {
    const airport = await this.airportModel
      .findOneAndUpdate({ iata }, updateAirportDto, { new: true })
      .exec();
    if (!airport) {
      throw new NotFoundException(`Airport with IATA ${iata} not found`);
    }

    if (
      updateAirportDto.lat !== undefined ||
      updateAirportDto.lng !== undefined
    ) {
      await this.redisGeo.geoadd(
        'airports-geo',
        airport.lng,
        airport.lat,
        airport.iata,
      );
    }

    return airport;
  }

  async remove(iata: string): Promise<void> {
    const result = await this.airportModel.deleteOne({ iata }).exec();
    if (result.deletedCount === 0) {
      throw new NotFoundException(`Airport with IATA ${iata} not found`);
    }

    await this.redisGeo.zrem('airports-geo', iata);
    await this.redisPop.zrem('airport_popularity', iata);
  }

  async findNearby(
    lat: number,
    lng: number,
    radius: number,
  ): Promise<Airport[]> {
    const nearbyIatas = (await this.redisGeo.georadius(
      'airports-geo',
      lng,
      lat,
      radius,
      'km',
    )) as string[];

    return this.airportModel.find({ iata: { $in: nearbyIatas } }).exec();
  }

  async findPopular(): Promise<any[]> {
    const popularIatas = await this.redisPop.zrevrange(
      'airport_popularity',
      0,
      11,
      'WITHSCORES',
    );

    const results: any[] = [];
    const seenIatas = new Set<string>();

    for (let i = 0; i < popularIatas.length; i += 2) {
      const iata = popularIatas[i];
      const score = parseInt(popularIatas[i + 1], 10);
      const airport = await this.airportModel.findOne({ iata }).exec();
      if (airport) {
        results.push({ ...airport.toObject(), popularity: score });
        seenIatas.add(iata);
      }
    }

    if (results.length < 12) {
      const remainingCount = 12 - results.length;
      const others = await this.airportModel
        .find({ iata: { $nin: Array.from(seenIatas) } })
        .limit(remainingCount)
        .lean()
        .exec();

      for (const airport of others) {
        results.push({ ...airport, popularity: 0 });
      }
    }

    return results;
  }
}
