import { z } from 'zod';
import { LAUNCH_LOCATIONS, isAllowedLaunchLocation } from '../config/launchLocations';

const phoneRegex = /^[+]?[0-9\s()-]{8,20}$/;
const phoneRefine = (val: string) => {
  const digits = val.replace(/[^0-9]/g, '');
  return digits.length >= 8 && digits.length <= 15;
};

export const registerSchema = z
  .object({
    fullName: z
      .string({ required_error: 'Full name is required' })
      .trim()
      .min(2, 'Full name must be at least 2 characters')
      .max(100),
    phoneNumber: z
      .string({ required_error: 'Phone number is required' })
      .trim()
      .regex(phoneRegex, 'Enter a valid phone number (8-15 digits)')
      .refine(phoneRefine, 'Enter a valid phone number (8-15 digits)'),
    username: z
      .string({ required_error: 'Username is required' })
      .trim()
      .min(3, 'Username must be at least 3 characters')
      .max(30, 'Username must be at most 30 characters')
      .regex(/^[a-zA-Z0-9_.-]+$/, 'Username can only contain letters, numbers, _, ., -')
      .transform((val) => val.toLowerCase()),
    password: z
      .string({ required_error: 'Password is required' })
      .min(8, 'Password must be at least 8 characters')
      .max(128)
      .regex(/[A-Za-z]/, 'Password must include at least one letter')
      .regex(/[0-9]/, 'Password must include at least one number'),
    confirmPassword: z
      .string({ required_error: 'Confirm password is required' })
      .min(1, 'Confirm password is required'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export const loginSchema = z.object({
  identifier: z
    .string({ required_error: 'Username or phone number is required' })
    .trim()
    .min(2, 'Username or phone number is required'),
  password: z
    .string({ required_error: 'Password is required' })
    .min(1, 'Password is required'),
});

export const refreshSchema = z.object({
  refreshToken: z.string().min(10, 'Refresh token is required'),
});

export const languageSchema = z.object({
  preferredLanguage: z.enum(['en', 'ta']),
});

const publicationStatusEnum = z.enum([
  'DRAFT',
  'PENDING',
  'PUBLISHED',
  'REJECTED',
  'INACTIVE',
]);

export const businessProfileSchema = z.object({
  businessName: z.string().trim().min(2, 'Business name is required').max(120),
  businessCategory: z.string().trim().min(2, 'Business category is required').max(80),
  category: z.string().trim().max(60).optional(),
  subCategory: z.string().trim().max(80).optional().nullable(),
  description: z.string().trim().min(10, 'Description must be at least 10 characters').max(2000),
  contactNumber: z.string().trim().regex(phoneRegex, 'Enter a valid contact number'),
  whatsappNumber: z.string().trim().max(20).optional().nullable(),
  email: z.string().trim().email('Invalid email').optional().or(z.literal('')).nullable(),
  address: z.string().trim().max(300).optional().nullable(),
  district: z
    .string()
    .trim()
    .min(2, 'Location is required')
    .max(80)
    .refine(
      (val) => isAllowedLaunchLocation(val),
      `Launch locations are currently restricted to: ${LAUNCH_LOCATIONS.join(', ')}`
    ),
  locality: z.string().trim().max(100).optional().nullable(),
  profileImage: z.string().trim().max(2000).optional().nullable(),
  galleryImages: z.array(z.string().trim().max(2000)).max(5).optional().nullable(),
  portfolioVideos: z.array(z.string().trim().max(2000)).max(10).optional().nullable(),
  socialLinks: z.record(z.string(), z.string()).optional().nullable(),
  dynamicFields: z.record(z.string(), z.any()).optional().nullable(),
  publicationStatus: publicationStatusEnum.optional(),
});

export const careerProfilePostSchema = z.object({
  id: z.string().trim().min(1).max(100).optional(),
  imageUrl: z.string().trim().min(5, 'Post image is required').max(2000),
  caption: z.string().trim().max(1000).default(''),
  width: z.coerce.number().int().min(200, 'Image width must be at least 200px').max(8000).optional(),
  height: z.coerce.number().int().min(200, 'Image height must be at least 200px').max(10000).optional(),
  createdAt: z.string().optional(),
  updatedAt: z.string().optional(),
});

export const portfolioProfileSchema = z.object({
  portfolioType: z.enum(['professional', 'student']).optional(),
  fullName: z.string().trim().min(2, 'Full name is required').max(100),
  profession: z.string().trim().min(2, 'Profession is required').max(100),
  category: z.string().trim().max(80).optional(),
  subCategory: z.string().trim().max(80).optional().nullable(),
  description: z.string().trim().min(10, 'Description must be at least 10 characters').max(2000),
  contactNumber: z.string().trim().regex(phoneRegex, 'Enter a valid contact number'),
  whatsappNumber: z.string().trim().max(20).optional().nullable(),
  email: z.string().trim().email('Invalid email').optional().or(z.literal('')).nullable(),
  location: z.string().trim().min(2, 'Location is required').max(150),
  district: z.string().trim().min(2, 'District is required').max(80),
  locality: z.string().trim().max(100).optional().nullable(),
  profileImage: z.string().trim().max(2000).optional().nullable(),
  portfolioDetails: z
    .object({
      age: z.string().trim().max(20).optional(),
      expectedSalary: z.string().trim().max(80).optional(),
      careerObjective: z.string().trim().max(500).optional(),
      professionalDescription: z.string().trim().max(500).optional(),
      skills: z.array(z.string()).optional(),
      additionalSkills: z.array(z.string()).optional(),
      specialization: z.string().trim().max(200).optional(),
      experience: z.string().optional(),
      experienceYears: z.string().trim().max(60).optional(),
      experienceSummary: z.string().trim().max(1000).optional(),
      education: z.string().optional(),
      educationInstitution: z.string().trim().max(200).optional(),
      educationYear: z.string().trim().max(20).optional(),
      certificates: z.array(z.string()).optional(),
      socialLinks: z.record(z.string(), z.string()).optional(),
      resumeUrl: z.string().trim().max(2000).optional().nullable(),
      resumeFileName: z.string().trim().max(255).optional().nullable(),
      projects: z
        .array(
          z.object({
            name: z.string().trim().min(1).max(150),
            imageUrl: z.string().trim().max(2000).optional().nullable(),
            websiteUrl: z.string().trim().max(2000).optional().nullable(),
            description: z.string().trim().max(1000).optional().nullable(),
          })
        )
        .max(5)
        .optional(),
      subProfileType: z.string().trim().max(60).optional(),
      posts: z
        .array(careerProfilePostSchema)
        .max(5, 'Maximum 5 active posts allowed per profile')
        .optional(),
      memories: z
        .array(
          z.object({
            id: z.string().trim().min(1).max(120),
            imageUrl: z.string().trim().min(1).max(2000),
            title: z.string().trim().max(160).optional().nullable(),
            description: z.string().trim().max(1000).optional().nullable(),
          })
        )
        .max(5, 'Maximum 5 memories allowed per profile')
        .optional(),
      loveStory: z.string().trim().max(5000).optional().nullable(),
      relationshipStartDate: z.string().trim().max(60).optional().nullable(),
      journeyDescription: z.string().trim().max(3000).optional().nullable(),
      friendshipStartDate: z.string().trim().max(60).optional().nullable(),
      friendshipStory: z.string().trim().max(5000).optional().nullable(),
      howWeMet: z.string().trim().max(2000).optional().nullable(),
      lifeStory: z.string().trim().max(5000).optional().nullable(),
      companyName: z.string().trim().max(200).optional().nullable(),
      companyDescription: z.string().trim().max(3000).optional().nullable(),
      companyEstablishedDate: z.string().trim().max(60).optional().nullable(),
      companyType: z.string().trim().max(120).optional().nullable(),
      industryCategory: z.string().trim().max(150).optional().nullable(),
      companySize: z.string().trim().max(80).optional().nullable(),
      headquarters: z.string().trim().max(250).optional().nullable(),
      additionalCompanyInfo: z.string().trim().max(3000).optional().nullable(),
      companyIntro: z.string().trim().max(3000).optional().nullable(),
      companyHistory: z.string().trim().max(3000).optional().nullable(),
      missionVision: z.string().trim().max(3000).optional().nullable(),
      additionalCompanyDescription: z.string().trim().max(3000).optional().nullable(),
      companyServices: z
        .array(
          z.object({
            id: z.string().trim().min(1).max(120),
            name: z.string().trim().min(1).max(160),
            description: z.string().trim().max(1000).optional().nullable(),
            imageUrl: z.string().trim().max(2000).optional().nullable(),
          })
        )
        .max(30)
        .optional(),
      customFields: z.record(z.string(), z.any()).optional(),
    })
    .passthrough()
    .optional()
    .nullable(),
  dynamicFields: z.record(z.string(), z.any()).optional().nullable(),
  publicationStatus: publicationStatusEnum.optional(),
});

export const homeQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
  category: z.string().trim().optional(),
  subCategory: z.string().trim().optional(),
  district: z.string().trim().optional(),
  locality: z.string().trim().optional(),
  search: z.string().trim().optional(),
  sort: z.enum(['ranked', 'latest']).optional(),
  publicationStatus: publicationStatusEnum.optional(),
});

export const careerPosterSchema = z.object({
  title: z.string().trim().min(2, 'Title must be at least 2 characters').max(120),
  description: z.string().trim().min(5, 'Description must be at least 5 characters').max(1000),
  district: z.string().trim().min(2, 'District is required').max(80),
  imageUrl: z.string().trim().min(5, 'Poster image is required').max(2000),
  width: z.coerce.number().int().min(200, 'Poster width must be at least 200px').max(8000).optional(),
  height: z.coerce.number().int().min(200, 'Poster height must be at least 200px').max(10000).optional(),
});
