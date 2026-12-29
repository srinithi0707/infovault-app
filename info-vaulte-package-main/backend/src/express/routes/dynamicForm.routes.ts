import { Router } from 'express';
import {
  adminAddFieldController,
  adminCreateCategoryController,
  adminCreateSubcategoryController,
  adminDeleteFieldController,
  adminModerateCategoryController,
  adminUpdateFieldController,
  createCustomCategoryController,
  getFormSchemaController,
  listCategoriesController,
} from '../controllers/dynamicForm.controller';
import { requireAdminAuth } from '../middleware/adminAuth.middleware';
import { requireAuth } from '../middleware/auth.middleware';
import { asyncHandler } from '../middleware/error.middleware';

export const dynamicFormRouter = Router();

dynamicFormRouter.get('/categories', asyncHandler(listCategoriesController));
dynamicFormRouter.post('/custom-category', requireAuth, asyncHandler(createCustomCategoryController));
dynamicFormRouter.get('/schema', asyncHandler(getFormSchemaController));

// Admin Form Builder & Category Moderation endpoints
dynamicFormRouter.post('/admin/categories', requireAdminAuth, asyncHandler(adminCreateCategoryController));
dynamicFormRouter.post('/admin/subcategories', requireAdminAuth, asyncHandler(adminCreateSubcategoryController));
dynamicFormRouter.post('/admin/fields', requireAdminAuth, asyncHandler(adminAddFieldController));
dynamicFormRouter.put('/admin/fields/:fieldId', requireAdminAuth, asyncHandler(adminUpdateFieldController));
dynamicFormRouter.delete('/admin/fields/:fieldId', requireAdminAuth, asyncHandler(adminDeleteFieldController));
dynamicFormRouter.patch('/admin/categories/:categoryId/approval', requireAdminAuth, asyncHandler(adminModerateCategoryController));
