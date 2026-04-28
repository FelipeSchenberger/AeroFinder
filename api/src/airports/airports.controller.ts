import {
  Controller,
  Get,
  Post,
  Body,
  Put,
  Param,
  Delete,
  Query,
} from '@nestjs/common';
import { AirportsService } from './airports.service';
import { CreateAirportDto, UpdateAirportDto } from './dto/airport.dto';

@Controller('airports')
export class AirportsController {
  constructor(private readonly airportsService: AirportsService) {}

  @Post()
  create(@Body() createAirportDto: CreateAirportDto) {
    return this.airportsService.create(createAirportDto);
  }

  @Get()
  findAll() {
    return this.airportsService.findAll();
  }

  @Get('nearby')
  findNearby(
    @Query('lat') lat: string,
    @Query('lng') lng: string,
    @Query('radius') radius: string,
  ) {
    return this.airportsService.findNearby(
      parseFloat(lat),
      parseFloat(lng),
      parseFloat(radius),
    );
  }

  @Get('popular')
  findPopular() {
    return this.airportsService.findPopular();
  }

  @Get(':iata')
  findOne(@Param('iata') iata: string) {
    return this.airportsService.findOne(iata);
  }

  @Put(':iata')
  update(
    @Param('iata') iata: string,
    @Body() updateAirportDto: UpdateAirportDto,
  ) {
    return this.airportsService.update(iata, updateAirportDto);
  }

  @Delete(':iata')
  remove(@Param('iata') iata: string) {
    return this.airportsService.remove(iata);
  }
}
