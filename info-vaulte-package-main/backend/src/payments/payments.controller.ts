import {
  Body,
  Controller,
  ForbiddenException,
  Get,
  Headers,
  Param,
  Post,
  Query,
  Req,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { Request } from 'express';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CreateOrderRequestDto, PaymentsService } from './payments.service';

interface AuthedRequest extends Request {
  user?: { sub?: string; id?: string; userId?: string; role?: string };
  rawBody?: Buffer;
}

function getAuthUserId(req: AuthedRequest): string {
  const uid = req.user?.sub || req.user?.id || req.user?.userId;
  if (!uid) {
    throw new UnauthorizedException('Authenticated user ID not found.');
  }
  return String(uid);
}

@ApiTags('Payments')
@Controller('payments')
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  @Post('create-order')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @Throttle({ default: { limit: 20, ttl: 60000 } })
  createOrder(@Req() req: AuthedRequest, @Body() body: CreateOrderRequestDto) {
    return this.paymentsService.createOrder(getAuthUserId(req), body);
  }

  @Post(':paymentId/simulate-success')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @Throttle({ default: { limit: 20, ttl: 60000 } })
  simulateSuccess(
    @Req() req: AuthedRequest,
    @Param('paymentId') paymentId: string
  ) {
    return this.paymentsService.simulateSuccess(getAuthUserId(req), paymentId);
  }

  @Post(':paymentId/simulate-failure')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @Throttle({ default: { limit: 20, ttl: 60000 } })
  simulateFailure(
    @Req() req: AuthedRequest,
    @Param('paymentId') paymentId: string
  ) {
    return this.paymentsService.simulateFailure(getAuthUserId(req), paymentId);
  }

  @Post(':paymentId/cancel')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @Throttle({ default: { limit: 20, ttl: 60000 } })
  cancelPayment(
    @Req() req: AuthedRequest,
    @Param('paymentId') paymentId: string
  ) {
    return this.paymentsService.cancelPayment(getAuthUserId(req), paymentId);
  }

  @Get('my-transactions')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  getMyTransactions(@Req() req: AuthedRequest) {
    return this.paymentsService.getMyTransactions(getAuthUserId(req));
  }

  @Get('admin/report')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  getAdminReport(
    @Req() req: AuthedRequest,
    @Query('search') search?: string,
    @Query('status') status?: string,
    @Query('provider') provider?: string
  ) {
    const role = String(req.user?.role || '').toLowerCase();
    if (role !== 'admin' && role !== 'super_admin') {
      throw new ForbiddenException('Admin privileges required.');
    }
    return this.paymentsService.getAdminPaymentReport({ search, status, provider });
  }

  @Get(':paymentId/status')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  getPaymentStatus(
    @Req() req: AuthedRequest,
    @Param('paymentId') paymentId: string
  ) {
    return this.paymentsService.getPaymentStatus(getAuthUserId(req), paymentId);
  }

  @Post('razorpay/verify')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  verifyRazorpay(
    @Req() req: AuthedRequest,
    @Body()
    body: {
      razorpayOrderId: string;
      razorpayPaymentId: string;
      razorpaySignature: string;
    }
  ) {
    return this.paymentsService.verifyRazorpayPayment(getAuthUserId(req), body);
  }

  @Post('razorpay/webhook')
  handleWebhook(
    @Req() req: AuthedRequest,
    @Headers('x-razorpay-signature') signature: string,
    @Body() body: any
  ) {
    const raw = req.rawBody ? req.rawBody.toString('utf8') : JSON.stringify(body);
    return this.paymentsService.handleRazorpayWebhook(raw, signature || '', body);
  }
}
