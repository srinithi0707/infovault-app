import {
  Body,
  Controller,
  Delete,
  Get,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { UsersService } from './users.service';

@ApiTags('Users')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('me')
  getMe(@Req() req: any) {
    return this.usersService.getMe(req.user.sub);
  }

  @Patch('me')
  updateProfile(@Req() req: any, @Body() body: any) {
    return this.usersService.updateProfile(req.user.sub, body);
  }

  @Patch('me/language')
  updateLanguage(@Req() req: any, @Body() body: { language: string }) {
    return this.usersService.updateLanguage(req.user.sub, body.language);
  }

  @Patch('me/phone')
  updatePhone(@Req() req: any, @Body() body: { phone: string }) {
    return this.usersService.updatePhone(req.user.sub, body.phone);
  }

  @Patch('me/email')
  updateEmail(@Req() req: any, @Body() body: { email: string }) {
    return this.usersService.updateEmail(req.user.sub, body.email);
  }

  @Post('me/change-password')
  changePassword(
    @Req() req: any,
    @Body() body: { currentPassword: string; newPassword: string }
  ) {
    return this.usersService.changePassword(
      req.user.sub,
      body.currentPassword,
      body.newPassword
    );
  }

  @Delete('me')
  deleteAccount(@Req() req: any) {
    return this.usersService.deleteAccount(req.user.sub);
  }

  @Get('me/memberships')
  getMyMemberships(@Req() req: any) {
    return this.usersService.getMyMemberships(req.user.sub);
  }

  @Get('me/activity')
  getMyActivity(@Req() req: any) {
    return this.usersService.getMyActivity(req.user.sub);
  }
}
