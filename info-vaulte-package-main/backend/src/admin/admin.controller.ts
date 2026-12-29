import {
  Body,
  Controller,
  Delete,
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
import { AdminGuard } from './admin.guard';
import { AdminService } from './admin.service';

@ApiTags('Admin')
@Controller('admin')
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Post('login')
  @Throttle({ default: { limit: 10, ttl: 60000 } })
  @HttpCode(200)
  login(@Body() body: { username?: string; email?: string; identifier?: string; password: string }) {
    return this.adminService.login(body.username || body.email || body.identifier || '', body.password);
  }

  @Get('me')
  @UseGuards(AdminGuard)
  @ApiBearerAuth()
  getMe(@Req() req: any) {
    return this.adminService.getMe(req.admin.sub);
  }

  @Get('dashboard')
  @UseGuards(AdminGuard)
  @ApiBearerAuth()
  getDashboard() {
    return this.adminService.getDashboard();
  }

  @Get('users')
  @UseGuards(AdminGuard)
  @ApiBearerAuth()
  listUsers(@Query('search') search?: string) {
    return this.adminService.listUsers(search);
  }

  @Get('profiles')
  @UseGuards(AdminGuard)
  @ApiBearerAuth()
  listProfiles(@Query('status') status?: string) {
    return this.adminService.listProfiles(status);
  }

  @Patch('profiles/:id/status')
  @UseGuards(AdminGuard)
  @ApiBearerAuth()
  updateProfileStatus(
    @Req() req: any,
    @Param('id') id: string,
    @Body() body: { status: 'APPROVED' | 'REJECTED' | 'SUSPENDED' }
  ) {
    return this.adminService.updateProfileStatus(req.admin.sub, id, body.status);
  }

  @Get('payments')
  @UseGuards(AdminGuard)
  @ApiBearerAuth()
  listPayments(@Query('status') status?: string) {
    return this.adminService.listPayments(status);
  }

  @Get('plans')
  @UseGuards(AdminGuard)
  @ApiBearerAuth()
  listPlans() {
    return this.adminService.listPlans();
  }

  @Patch('plans/:id')
  @UseGuards(AdminGuard)
  @ApiBearerAuth()
  updatePlan(
    @Req() req: any,
    @Param('id') id: string,
    @Body() body: { pricePaise?: number; maxItems?: number | null; validityDays?: number; isActive?: boolean }
  ) {
    return this.adminService.updatePlan(req.admin.sub, id, body);
  }

  @Get('categories')
  @UseGuards(AdminGuard)
  @ApiBearerAuth()
  listCategories() {
    return this.adminService.listCategories();
  }

  @Post('categories')
  @UseGuards(AdminGuard)
  @ApiBearerAuth()
  createCategory(
    @Body()
    body: {
      key: string;
      name: string;
      nameTamil?: string;
      icon?: string;
      imageUrl?: string;
      description?: string;
      isActive?: boolean;
      sortOrder?: number;
    }
  ) {
    return this.adminService.createCategory(body);
  }

  @Patch('categories/:id')
  @UseGuards(AdminGuard)
  @ApiBearerAuth()
  updateCategory(
    @Param('id') id: string,
    @Body()
    body: {
      name?: string;
      nameTamil?: string;
      icon?: string;
      imageUrl?: string;
      description?: string;
      isActive?: boolean;
      sortOrder?: number;
    }
  ) {
    return this.adminService.updateCategory(id, body);
  }

  @Delete('categories/:id')
  @UseGuards(AdminGuard)
  @ApiBearerAuth()
  deleteCategory(@Param('id') id: string) {
    return this.adminService.deleteCategory(id);
  }

  @Post('subcategories')
  @UseGuards(AdminGuard)
  @ApiBearerAuth()
  createSubcategory(
    @Body() body: { categoryId: string; name: string; nameTamil?: string }
  ) {
    return this.adminService.createSubcategory(body.categoryId, body.name, body.nameTamil);
  }

  @Patch('subcategories/:id')
  @UseGuards(AdminGuard)
  @ApiBearerAuth()
  updateSubcategory(
    @Param('id') id: string,
    @Body() body: { name?: string; nameTamil?: string; isActive?: boolean }
  ) {
    return this.adminService.updateSubcategory(id, body);
  }

  @Delete('subcategories/:id')
  @UseGuards(AdminGuard)
  @ApiBearerAuth()
  deleteSubcategory(@Param('id') id: string) {
    return this.adminService.deleteSubcategory(id);
  }

  @Post('notifications')
  @UseGuards(AdminGuard)
  @ApiBearerAuth()
  sendNotification(@Body() body: { userId: string; title: string; body: string }) {
    return this.adminService.sendNotification(body.userId, body.title, body.body);
  }
}

@ApiTags('Categories')
@Controller('categories')
export class PublicCategoriesController {
  constructor(private readonly adminService: AdminService) {}

  @Get()
  listPublicCategories() {
    return this.adminService.listPublicCategories();
  }
}
