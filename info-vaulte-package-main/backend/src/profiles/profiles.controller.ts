import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  Query,
  Req,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { ProfilesService } from './profiles.service';

interface AuthedRequest {
  user?: { sub?: string; id?: string; userId?: string };
}

function getUserId(req: AuthedRequest): string {
  const uid = req.user?.sub || req.user?.id || req.user?.userId;
  if (!uid) throw new UnauthorizedException('Authentication required.');
  return String(uid);
}

@ApiTags('Profiles')
@Controller('profiles')
export class ProfilesController {
  constructor(private readonly profilesService: ProfilesService) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  create(@Req() req: AuthedRequest, @Body() body: unknown) {
    return this.profilesService.createProfile(getUserId(req), body);
  }

  @Get('mine')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  listMine(@Req() req: AuthedRequest) {
    const uid = getUserId(req);
    return this.profilesService.listProfiles({ ownerId: uid, viewerId: uid });
  }

  @Get()
  listPublic(
    @Query('categoryKey') categoryKey?: string,
    @Query('district') district?: string,
    @Query('search') search?: string
  ) {
    return this.profilesService.listProfiles({ categoryKey, district, search });
  }

  @Get(':id')
  getOne(@Param('id') id: string, @Req() req: AuthedRequest) {
    return this.profilesService.getProfileById(id, req.user?.sub);
  }

  @Put(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  update(@Req() req: AuthedRequest, @Param('id') id: string, @Body() body: unknown) {
    return this.profilesService.updateProfile(getUserId(req), id, body);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  remove(@Req() req: AuthedRequest, @Param('id') id: string) {
    return this.profilesService.deleteProfile(getUserId(req), id);
  }
}
