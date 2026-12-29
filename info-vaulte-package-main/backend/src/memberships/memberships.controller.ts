import { Controller, Get, Param, Req, UnauthorizedException, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { MembershipsService } from './memberships.service';

@ApiTags('Memberships')
@Controller('memberships')
export class MembershipsController {
  constructor(private readonly membershipsService: MembershipsService) {}

  @Get()
  getRootPlans() {
    return this.membershipsService.getPlans();
  }

  @Get('plans')
  getPlans() {
    return this.membershipsService.getPlans();
  }

  @Get('my-memberships')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  getMyMemberships(@Req() req: any) {
    const uid = req.user?.sub || req.user?.id;
    if (!uid) throw new UnauthorizedException('Authentication required.');
    return this.membershipsService.getMyMemberships(String(uid));
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  getOne(@Req() req: any, @Param('id') id: string) {
    const uid = req.user?.sub || req.user?.id;
    if (!uid) throw new UnauthorizedException('Authentication required.');
    return this.membershipsService.getMembershipById(String(uid), id);
  }
}
