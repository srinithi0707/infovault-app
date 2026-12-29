import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Req,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { AdminGuard } from '../admin/admin.guard';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { NearbyService } from './nearby.service';

@ApiTags('Locations & Nearby')
@Controller()
export class NearbyController {
  constructor(private readonly nearbyService: NearbyService) {}

  // Location Endpoints
  @Get('locations/states')
  @Throttle({ default: { limit: 60, ttl: 60000 } })
  getStates() {
    return this.nearbyService.getStates();
  }

  @Get('locations/districts')
  @Throttle({ default: { limit: 60, ttl: 60000 } })
  getDistricts(@Query('stateId') stateId?: string) {
    return this.nearbyService.getDistricts(stateId);
  }

  @Get('locations/towns')
  @Throttle({ default: { limit: 60, ttl: 60000 } })
  getTowns(
    @Query('districtId') districtId: string,
    @Query('search') search?: string
  ) {
    return this.nearbyService.getTowns(districtId, search);
  }

  @Get('locations/pincodes')
  @Throttle({ default: { limit: 60, ttl: 60000 } })
  getPincodes(
    @Query('city') city?: string,
    @Query('district') district?: string,
    @Query('state') state?: string
  ) {
    return this.nearbyService.getPincodes(city, district, state);
  }

  @Get('locations/reverse-geocode')
  @Throttle({ default: { limit: 30, ttl: 60000 } })
  reverseGeocode(
    @Query('latitude') latitude: string,
    @Query('longitude') longitude: string
  ) {
    return this.nearbyService.reverseGeocode(latitude, longitude);
  }

  // Emergency Services Discovery
  @Get('nearby/categories')
  getCategories() {
    return this.nearbyService.getCategories();
  }

  @Get('nearby/services')
  @Throttle({ default: { limit: 60, ttl: 60000 } })
  getNearbyServices(
    @Query('latitude') latitude: string,
    @Query('longitude') longitude: string,
    @Query('radius') radius?: string,
    @Query('categoryId') categoryId?: string,
    @Query('search') search?: string
  ) {
    return this.nearbyService.getNearbyServices({
      latitude,
      longitude,
      radius,
      categoryId,
      search,
    });
  }

  @Get('nearby/manual')
  @Throttle({ default: { limit: 60, ttl: 60000 } })
  getNearbyManual(
    @Query('districtId') districtId?: string,
    @Query('townId') townId?: string,
    @Query('radius') radius?: string,
    @Query('categoryId') categoryId?: string,
    @Query('search') search?: string
  ) {
    return this.nearbyService.getNearbyManual({
      districtId,
      townId,
      radius,
      categoryId,
      search,
    });
  }

  @Get('nearby/search')
  @Throttle({ default: { limit: 45, ttl: 60000 } })
  searchServices(
    @Query('q') q: string,
    @Query('latitude') latitude?: string,
    @Query('longitude') longitude?: string
  ) {
    return this.nearbyService.searchServices(q, latitude, longitude);
  }

  @Get('nearby/services/:id')
  getServiceById(
    @Param('id') id: string,
    @Query('latitude') latitude?: string,
    @Query('longitude') longitude?: string
  ) {
    return this.nearbyService.getServiceById(id, latitude, longitude);
  }

  // Authenticated User Location Preference
  @Post('users/location')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  saveUserLocation(@Req() req: any, @Body() body: any) {
    const uid = req.user?.sub || req.user?.id;
    if (!uid) throw new UnauthorizedException('Authentication required.');
    return this.nearbyService.saveUserLocation(String(uid), body);
  }

  @Get('users/location')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  getUserLocation(@Req() req: any) {
    const uid = req.user?.sub || req.user?.id;
    if (!uid) throw new UnauthorizedException('Authentication required.');
    return this.nearbyService.getUserLocation(String(uid));
  }

  // Admin Emergency Services CRUD
  @Get('admin/emergency-services')
  @UseGuards(AdminGuard)
  @ApiBearerAuth()
  adminListServices() {
    return this.nearbyService.adminListServices();
  }

  @Post('admin/emergency-services')
  @UseGuards(AdminGuard)
  @ApiBearerAuth()
  adminCreateService(@Body() body: any) {
    return this.nearbyService.adminCreateService(body);
  }

  @Patch('admin/emergency-services/:id')
  @UseGuards(AdminGuard)
  @ApiBearerAuth()
  adminUpdateService(@Param('id') id: string, @Body() body: any) {
    return this.nearbyService.adminUpdateService(id, body);
  }

  @Delete('admin/emergency-services/:id')
  @UseGuards(AdminGuard)
  @ApiBearerAuth()
  adminDeleteService(@Param('id') id: string) {
    return this.nearbyService.adminDeleteService(id);
  }
}
