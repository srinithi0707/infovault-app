import { Body, Controller, Get, HttpCode, Post, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { AuthService } from './auth.service';
import {
  GoogleAuthDto,
  LoginDto,
  RefreshTokenDto,
  RegisterDto,
} from './dto/auth.dto';
import { JwtAuthGuard } from './jwt-auth.guard';

@ApiTags('Authentication')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  @Throttle({ default: { limit: 10, ttl: 60000 } })
  register(@Body() dto: RegisterDto, @Req() req: any) {
    return this.authService.register(dto, req.headers['user-agent'], req.ip);
  }

  @Post('login')
  @Throttle({ default: { limit: 10, ttl: 60000 } })
  @HttpCode(200)
  login(@Body() dto: LoginDto, @Req() req: any) {
    return this.authService.login(dto, req.headers['user-agent'], req.ip);
  }

  @Post('google')
  @HttpCode(200)
  google(@Body() dto: GoogleAuthDto, @Req() req: any) {
    return this.authService.googleLogin(
      dto.idToken,
      req.headers['user-agent'],
      req.ip
    );
  }

  @Post('refresh')
  @HttpCode(200)
  refresh(@Body() dto: RefreshTokenDto) {
    return this.authService.refresh(dto.refreshToken);
  }

  @Post('logout')
  @HttpCode(200)
  logout(@Body() dto: RefreshTokenDto) {
    return this.authService.logout(dto.refreshToken);
  }

  @Post('logout-all')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @HttpCode(200)
  logoutAll(@Req() req: any) {
    return this.authService.logoutAll(req.user.sub);
  }

  @Post('send-otp')
  @HttpCode(200)
  sendOtp(@Body() body: { identifier: string; purpose?: string }) {
    return this.authService.sendOtp(body.identifier, body.purpose);
  }

  @Post('verify-otp')
  @HttpCode(200)
  verifyOtp(@Body() body: { identifier: string; otp: string; purpose?: string }) {
    return this.authService.verifyOtp(body.identifier, body.otp, body.purpose);
  }

  @Post('forgot-password')
  @HttpCode(200)
  forgotPassword(@Body() body: { identifier: string }) {
    return this.authService.forgotPassword(body.identifier);
  }

  @Post('reset-password')
  @HttpCode(200)
  resetPassword(
    @Body() body: { identifier: string; otp: string; newPassword: string }
  ) {
    return this.authService.resetPassword(
      body.identifier,
      body.otp,
      body.newPassword
    );
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  getMe(@Req() req: any) {
    return this.authService.getMe(req.user.sub);
  }
}
