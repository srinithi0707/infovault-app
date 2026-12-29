import { Prisma } from '@prisma/client';
import { prisma } from '../config/prisma';
import { AppError } from '../middleware/error.middleware';
import { ensureDynamicFormsSeeded } from './dynamicForm.seed';

function toSlug(val: string): string {
  return val
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || `cat-${Date.now()}`;
}

const DYNAMIC_CACHE_TTL_MS = 5 * 60_000;
const dynamicCategoryCache = new Map<string, { expiresAt: number; data: unknown }>();
const dynamicSchemaCache = new Map<string, { expiresAt: number; data: unknown }>();

export function clearDynamicCategoryCache() {
  dynamicCategoryCache.clear();
  dynamicSchemaCache.clear();
}

export async function listDynamicCategories(params: {
  profileType?: string;
  includePending?: boolean;
}) {
  const cacheKey = `cats:${params.profileType || 'all'}:${Boolean(params.includePending)}`;
  const hit = dynamicCategoryCache.get(cacheKey);
  if (hit && Date.now() <= hit.expiresAt) {
    return hit.data as Awaited<ReturnType<typeof _fetchDynamicCategories>>;
  }
  const data = await _fetchDynamicCategories(params);
  dynamicCategoryCache.set(cacheKey, {
    expiresAt: Date.now() + DYNAMIC_CACHE_TTL_MS,
    data,
  });
  return data;
}

async function _fetchDynamicCategories(params: {
  profileType?: string;
  includePending?: boolean;
}) {
  await ensureDynamicFormsSeeded();
  const where: Prisma.DynamicCategoryWhereInput = {
    isActive: true,
    NOT: {
      OR: [
        { key: { startsWith: 'demo-' } },
        { name: { startsWith: 'Demo Custom', mode: 'insensitive' } },
      ],
    },
    ...(params.profileType ? { profileType: params.profileType } : {}),
    ...(params.includePending ? {} : { approvalStatus: 'APPROVED' }),
  };

  return prisma.dynamicCategory.findMany({
    where,
    orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
    include: {
      subcategories: {
        where: {
          isActive: true,
          ...(params.includePending ? {} : { approvalStatus: 'APPROVED' }),
        },
        orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
      },
    },
  });
}

export async function createCustomCategory(
  userId: string,
  input: {
    profileType: 'business' | 'professional' | 'student' | 'emergency';
    categoryName: string;
    subcategoryName?: string;
    description?: string;
  }
) {
  await ensureDynamicFormsSeeded();
  const catName = input.categoryName.trim();
  const subName = input.subcategoryName?.trim() || '';
  if (catName.length < 2) {
    throw new AppError(400, 'Category Name must be at least 2 characters.', 'INVALID_CATEGORY');
  }

  // Prevent duplicate main categories (case-insensitive)
  let category = await prisma.dynamicCategory.findFirst({
    where: {
      profileType: input.profileType,
      name: { equals: catName, mode: 'insensitive' },
    },
  });

  if (!category) {
    const baseKey = toSlug(catName);
    const existingByKey = await prisma.dynamicCategory.findUnique({ where: { key: baseKey } });
    const uniqueKey = existingByKey ? `${baseKey}-${Date.now().toString().slice(-4)}` : baseKey;

    category = await prisma.dynamicCategory.create({
      data: {
        key: uniqueKey,
        profileType: input.profileType,
        name: catName,
        description: input.description?.trim() || null,
        icon: 'sparkles',
        isCustom: true,
        approvalStatus: 'APPROVED',
        createdByUserId: userId,
        sortOrder: 99,
      },
    });
  }

  let subcategory: Awaited<ReturnType<typeof prisma.dynamicSubcategory.findFirst>> = null;
  if (subName.length >= 2) {
    subcategory = await prisma.dynamicSubcategory.findFirst({
      where: {
        categoryId: category.id,
        name: { equals: subName, mode: 'insensitive' },
      },
    });

    if (!subcategory) {
      const subKey = toSlug(subName);
      subcategory = await prisma.dynamicSubcategory.create({
        data: {
          categoryId: category.id,
          key: subKey,
          name: subName,
          description: input.description?.trim() || null,
          isCustom: true,
          approvalStatus: 'APPROVED',
          createdByUserId: userId,
          sortOrder: 99,
        },
      });
    }
  }

  return { category, subcategory };
}

export async function getDynamicFormSchema(params: {
  profileType: string;
  categoryKey: string;
  subcategoryKey?: string | null;
  includeDisabled?: boolean;
}) {
  const cacheKey = `schema:${params.profileType}:${params.categoryKey}:${params.subcategoryKey || ''}:${Boolean(params.includeDisabled)}`;
  const hit = dynamicSchemaCache.get(cacheKey);
  if (hit && Date.now() <= hit.expiresAt) {
    return hit.data as Awaited<ReturnType<typeof _fetchDynamicFormSchema>>;
  }
  const data = await _fetchDynamicFormSchema(params);
  dynamicSchemaCache.set(cacheKey, {
    expiresAt: Date.now() + DYNAMIC_CACHE_TTL_MS,
    data,
  });
  return data;
}

async function _fetchDynamicFormSchema(params: {
  profileType: string;
  categoryKey: string;
  subcategoryKey?: string | null;
  includeDisabled?: boolean;
}) {
  await ensureDynamicFormsSeeded();

  const fieldWhere = params.includeDisabled ? {} : { isEnabled: true };

  // 1. Exact subcategory match
  if (params.subcategoryKey) {
    const exact = await prisma.dynamicFormDefinition.findFirst({
      where: {
        profileType: params.profileType,
        categoryKey: params.categoryKey,
        subcategoryKey: params.subcategoryKey,
        isActive: true,
      },
      include: {
        fields: { where: fieldWhere, orderBy: { sortOrder: 'asc' } },
      },
    });
    if (exact && exact.fields.length > 0) return { form: exact, isFallback: false };
  }

  // 2. Category-level match
  const catMatch = await prisma.dynamicFormDefinition.findFirst({
    where: {
      profileType: params.profileType,
      categoryKey: params.categoryKey,
      subcategoryKey: null,
      isActive: true,
    },
    include: {
      fields: { where: fieldWhere, orderBy: { sortOrder: 'asc' } },
    },
  });
  if (catMatch && catMatch.fields.length > 0) return { form: catMatch, isFallback: true };

  // 3. ProfileType default match
  const defaultKey =
    params.profileType === 'student'
      ? '_default_student'
      : params.profileType === 'professional'
        ? '_default_professional'
        : 'other-business';

  const fallback = await prisma.dynamicFormDefinition.findFirst({
    where: {
      profileType: params.profileType,
      categoryKey: defaultKey,
      isActive: true,
    },
    include: {
      fields: { where: fieldWhere, orderBy: { sortOrder: 'asc' } },
    },
  });

  if (!fallback) {
    throw new AppError(404, 'No form definition found for this category.', 'FORM_NOT_FOUND');
  }

  return { form: fallback, isFallback: true };
}

async function ensureDedicatedFormForTarget(params: {
  profileType: string;
  categoryKey: string;
  subcategoryKey?: string | null;
}) {
  const existing = await prisma.dynamicFormDefinition.findFirst({
    where: {
      profileType: params.profileType,
      categoryKey: params.categoryKey,
      subcategoryKey: params.subcategoryKey || null,
    },
    include: { fields: { orderBy: { sortOrder: 'asc' } } },
  });
  if (existing) return existing;

  const { form: template } = await getDynamicFormSchema({
    profileType: params.profileType,
    categoryKey: params.categoryKey,
    subcategoryKey: params.subcategoryKey,
    includeDisabled: true,
  });

  const created = await prisma.dynamicFormDefinition.create({
    data: {
      profileType: params.profileType,
      categoryKey: params.categoryKey,
      subcategoryKey: params.subcategoryKey || null,
      title: `${params.subcategoryKey || params.categoryKey} Form`,
      description: template.description,
    },
  });

  for (const f of template.fields) {
    await prisma.dynamicFormField.create({
      data: {
        formId: created.id,
        fieldKey: f.fieldKey,
        label: f.label,
        fieldType: f.fieldType,
        placeholder: f.placeholder,
        optionsJson: f.optionsJson === null ? undefined : (f.optionsJson as Prisma.InputJsonValue),
        isRequired: f.isRequired,
        isEnabled: f.isEnabled,
        sortOrder: f.sortOrder,
      },
    });
  }

  return prisma.dynamicFormDefinition.findUniqueOrThrow({
    where: { id: created.id },
    include: { fields: { orderBy: { sortOrder: 'asc' } } },
  });
}

export async function adminCreateCategory(input: {
  profileType: 'business' | 'professional' | 'student';
  name: string;
  description?: string;
}) {
  await ensureDynamicFormsSeeded();
  const key = toSlug(input.name);
  const existing = await prisma.dynamicCategory.findFirst({
    where: { profileType: input.profileType, name: { equals: input.name.trim(), mode: 'insensitive' } },
  });
  if (existing) {
    throw new AppError(409, 'Category already exists.', 'DUPLICATE_CATEGORY');
  }
  const created = await prisma.dynamicCategory.create({
    data: {
      key: (await prisma.dynamicCategory.findUnique({ where: { key } }))
        ? `${key}-${Date.now().toString().slice(-4)}`
        : key,
      profileType: input.profileType,
      name: input.name.trim(),
      description: input.description?.trim() || null,
      isCustom: false,
      approvalStatus: 'APPROVED',
      sortOrder: 50,
    },
  });
  clearDynamicCategoryCache();
  return created;
}

export async function adminCreateSubcategory(input: {
  categoryId: string;
  name: string;
  description?: string;
}) {
  await ensureDynamicFormsSeeded();
  const key = toSlug(input.name);
  const existing = await prisma.dynamicSubcategory.findFirst({
    where: { categoryId: input.categoryId, name: { equals: input.name.trim(), mode: 'insensitive' } },
  });
  if (existing) {
    throw new AppError(409, 'Subcategory already exists in this category.', 'DUPLICATE_SUBCATEGORY');
  }
  const created = await prisma.dynamicSubcategory.create({
    data: {
      categoryId: input.categoryId,
      key,
      name: input.name.trim(),
      description: input.description?.trim() || null,
      isCustom: false,
      approvalStatus: 'APPROVED',
      sortOrder: 50,
    },
  });
  clearDynamicCategoryCache();
  return created;
}

export async function adminAddFormField(input: {
  profileType: string;
  categoryKey: string;
  subcategoryKey?: string | null;
  fieldKey?: string;
  label: string;
  fieldType: string;
  placeholder?: string;
  options?: string[];
  isRequired?: boolean;
}) {
  const form = await ensureDedicatedFormForTarget({
    profileType: input.profileType,
    categoryKey: input.categoryKey,
    subcategoryKey: input.subcategoryKey,
  });

  const baseKey = toSlug(input.fieldKey || input.label).replace(/-/g, '_');
  const existing = form.fields.find((f) => f.fieldKey === baseKey);
  const finalKey = existing ? `${baseKey}_${Date.now().toString().slice(-3)}` : baseKey;
  const maxOrder = form.fields.reduce((m, f) => Math.max(m, f.sortOrder), 0);

  return prisma.dynamicFormField.create({
    data: {
      formId: form.id,
      fieldKey: finalKey,
      label: input.label.trim(),
      fieldType: input.fieldType,
      placeholder: input.placeholder?.trim() || null,
      optionsJson: input.options && input.options.length > 0 ? input.options : undefined,
      isRequired: Boolean(input.isRequired),
      isEnabled: true,
      sortOrder: maxOrder + 1,
    },
  });
}

export async function adminUpdateFormField(
  fieldId: string,
  input: {
    label?: string;
    fieldType?: string;
    placeholder?: string | null;
    options?: string[] | null;
    isRequired?: boolean;
    isEnabled?: boolean;
    sortOrder?: number;
  }
) {
  return prisma.dynamicFormField.update({
    where: { id: fieldId },
    data: {
      ...(input.label !== undefined ? { label: input.label.trim() } : {}),
      ...(input.fieldType !== undefined ? { fieldType: input.fieldType } : {}),
      ...(input.placeholder !== undefined ? { placeholder: input.placeholder } : {}),
      ...(input.options !== undefined
        ? {
            optionsJson:
              input.options && input.options.length > 0 ? input.options : Prisma.JsonNull,
          }
        : {}),
      ...(input.isRequired !== undefined ? { isRequired: input.isRequired } : {}),
      ...(input.isEnabled !== undefined ? { isEnabled: input.isEnabled } : {}),
      ...(input.sortOrder !== undefined ? { sortOrder: input.sortOrder } : {}),
    },
  });
}

export async function adminDeleteFormField(fieldId: string) {
  await prisma.dynamicFormField.delete({ where: { id: fieldId } });
  return { deletedId: fieldId };
}

export async function adminModerateCategory(
  categoryId: string,
  approvalStatus: 'APPROVED' | 'PENDING' | 'REJECTED'
) {
  const updated = await prisma.dynamicCategory.update({
    where: { id: categoryId },
    data: { approvalStatus },
  });
  clearDynamicCategoryCache();
  return updated;
}
