import {
  Body,
  Controller,
  Get,
  HttpCode,
  Param,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { AdminGuard } from '../admin/admin.guard';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { PostersService } from './posters.service';

@ApiTags('Posters')
@Controller()
export class PostersController {
  constructor(private readonly postersService: PostersService) {}

  @Get('posters')
  listPublished(@Query('district') district?: string) {
    return this.postersService.listPublishedPosters(district);
  }

  @Get('posters/my')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  listMine(@Req() req: any) {
    return this.postersService.listMyPosters(req.user.sub);
  }

  @Post('posters')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  createPoster(
    @Req() req: any,
    @Body()
    body: {
      title: string;
      description: string;
      imageUrl: string;
      contactPhone: string;
      contactWhatsapp?: string;
      contactEmail?: string;
      district?: string;
    }
  ) {
    return this.postersService.createPoster(req.user.sub, body);
  }

  @Patch('posters/:id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  updatePoster(
    @Req() req: any,
    @Param('id') id: string,
    @Body()
    body: {
      title?: string;
      description?: string;
      imageUrl?: string;
      contactPhone?: string;
      contactWhatsapp?: string;
      contactEmail?: string;
      district?: string;
    }
  ) {
    return this.postersService.updatePoster(req.user.sub, id, body);
  }

  @Post('posters/:id/create-payment-order')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @Throttle({ default: { limit: 15, ttl: 60000 } })
  createPaymentOrder(@Req() req: any, @Param('id') id: string) {
    return this.postersService.createPaymentOrder(req.user.sub, id);
  }

  @Post('posters/:id/verify-payment')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @HttpCode(200)
  @Throttle({ default: { limit: 15, ttl: 60000 } })
  verifyPayment(
    @Req() req: any,
    @Param('id') id: string,
    @Body() body: { orderId: string; paymentId?: string; signature?: string }
  ) {
    return this.postersService.verifyPayment(req.user.sub, id, body);
  }

  @Post('posters/:id/fail-payment')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @HttpCode(200)
  failPayment(
    @Req() req: any,
    @Param('id') id: string,
    @Body() body: { orderId?: string; reason?: string; cancelled?: boolean }
  ) {
    return this.postersService.failPayment(req.user.sub, id, body);
  }

  @Get('admin/poster-payments')
  @UseGuards(AdminGuard)
  @ApiBearerAuth()
  adminGetPosterPayments(
    @Query('status') status?: string,
    @Query('search') search?: string
  ) {
    return this.postersService.adminGetPosterPayments({ status, search });
  }
}
