import { Request, Response } from 'express';
import { z } from 'zod';
import {
  adminAddFormField,
  adminCreateCategory,
  adminCreateSubcategory,
  adminDeleteFormField,
  adminModerateCategory,
  adminUpdateFormField,
  createCustomCategory,
  getDynamicFormSchema,
  listDynamicCategories,
} from '../services/dynamicForm.service';

const customCategorySchema = z.object({
  profileType: z.enum(['business', 'professional', 'student', 'emergency']).default('business'),
  categoryName: z.string().trim().min(2).max(80),
  subcategoryName: z.string().trim().max(80).optional(),
  description: z.string().trim().max(300).optional(),
});

const adminCategorySchema = z.object({
  profileType: z.enum(['business', 'professional', 'student']).default('business'),
  name: z.string().trim().min(2).max(80),
  description: z.string().trim().max(300).optional(),
});

const adminSubcategorySchema = z.object({
  categoryId: z.string().uuid(),
  name: z.string().trim().min(2).max(80),
  description: z.string().trim().max(300).optional(),
});

const adminFieldSchema = z.object({
  profileType: z.enum(['business', 'professional', 'student']).default('business'),
  categoryKey: z.string().trim().min(1),
  subcategoryKey: z.string().trim().optional().nullable(),
  fieldKey: z.string().trim().optional(),
  label: z.string().trim().min(1).max(120),
  fieldType: z.enum([
    'text',
    'number',
    'dropdown',
    'multiselect',
    'checkbox',
    'date',
    'image',
    'video',
    'project',
    'location',
    'social',
    'price',
    'textarea',
  ]),
  placeholder: z.string().trim().max(200).optional(),
  options: z.array(z.string().trim().min(1)).optional(),
  isRequired: z.boolean().optional(),
});

const adminUpdateFieldSchema = z.object({
  label: z.string().trim().min(1).max(120).optional(),
  fieldType: z
    .enum([
      'text',
      'number',
      'dropdown',
      'multiselect',
      'checkbox',
      'date',
      'image',
      'video',
      'project',
      'location',
      'social',
      'price',
      'textarea',
    ])
    .optional(),
  placeholder: z.string().trim().max(200).optional().nullable(),
  options: z.array(z.string().trim().min(1)).optional().nullable(),
  isRequired: z.boolean().optional(),
  isEnabled: z.boolean().optional(),
  sortOrder: z.number().int().min(0).optional(),
});

export async function listCategoriesController(req: Request, res: Response) {
  const profileType =
    typeof req.query.profileType === 'string' ? req.query.profileType : undefined;
  const includePending = req.query.includePending === 'true';
  const categories = await listDynamicCategories({ profileType, includePending });
  res.status(200).json({ categories });
}

export async function createCustomCategoryController(req: Request, res: Response) {
  const data = customCategorySchema.parse(req.body);
  const result = await createCustomCategory(req.authUser!.id, data);
  res.status(201).json(result);
}

export async function getFormSchemaController(req: Request, res: Response) {
  const profileType = String(req.query.profileType || 'business');
  const categoryKey = String(req.query.categoryKey || 'other-business');
  const subcategoryKey =
    typeof req.query.subcategoryKey === 'string' ? req.query.subcategoryKey : null;
  const includeDisabled = req.query.includeDisabled === 'true';
  const result = await getDynamicFormSchema({
    profileType,
    categoryKey,
    subcategoryKey,
    includeDisabled,
  });
  res.status(200).json(result);
}

export async function adminCreateCategoryController(req: Request, res: Response) {
  const data = adminCategorySchema.parse(req.body);
  const category = await adminCreateCategory(data);
  res.status(201).json({ category });
}

export async function adminCreateSubcategoryController(req: Request, res: Response) {
  const data = adminSubcategorySchema.parse(req.body);
  const subcategory = await adminCreateSubcategory(data);
  res.status(201).json({ subcategory });
}

export async function adminAddFieldController(req: Request, res: Response) {
  const data = adminFieldSchema.parse(req.body);
  const field = await adminAddFormField(data);
  res.status(201).json({ field });
}

export async function adminUpdateFieldController(req: Request, res: Response) {
  const data = adminUpdateFieldSchema.parse(req.body);
  const field = await adminUpdateFormField(String(req.params.fieldId), data);
  res.status(200).json({ field });
}

export async function adminDeleteFieldController(req: Request, res: Response) {
  const result = await adminDeleteFormField(String(req.params.fieldId));
  res.status(200).json(result);
}

export async function adminModerateCategoryController(req: Request, res: Response) {
  const status = z.enum(['APPROVED', 'PENDING', 'REJECTED']).parse(req.body?.approvalStatus);
  const category = await adminModerateCategory(String(req.params.categoryId), status);
  res.status(200).json({ category });
}
