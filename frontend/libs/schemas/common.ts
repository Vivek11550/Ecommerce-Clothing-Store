import { z } from "zod";
import { ALLOWED_MAX_FILE_SIZE } from "../constants";
import {
  emailRegEx,
  phoneRegEx,
  PINCODE_REGEX,
  slugRegEx,
  zipRegEx,
} from "../helper";

export const MAX_FILE_SIZE = 500000;
export const ACCEPTED_IMAGE_TYPES = [
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
];

const optionSchema = z.object({
  label: z.string(),
  value: z.string(),
  disable: z.boolean().optional(),
});

export const sampleFormSchema = z
  .object({
    name: z.string().nonempty("Name is required"),
    email: z
      .string()
      .nonempty("Email is required")
      .email("Invalid email address"),
    password: z
      .string()
      .nonempty("Password is required")
      .min(8, "Password must be at least 8 characters long."),
    category: z.string().nonempty("Category is required"),
    date_of_birth: z.date({
      errorMap: (issue, ctx) => {
        if (ctx.data === undefined) {
          return {
            message: "A date of birth is required.",
          };
        } else {
          return {
            message: ctx.defaultError,
          };
        }
      },
    }),
    remember: z.boolean({
      errorMap: (issue, ctx) => {
        if (ctx.data === undefined) {
          return {
            message: "You must provide the consent",
          };
        } else {
          return {
            message: ctx.defaultError,
          };
        }
      },
    }),
    time: z.enum(["morning", "afternoon", "evening"], {
      errorMap: (issue, ctx) => ({
        message: "You need to select at least one option",
      }),
    }),
    active: z.boolean({
      errorMap: (issue, ctx) => {
        if (ctx.data === undefined) {
          return {
            message: "You must switch to active",
          };
        } else {
          return {
            message: ctx.defaultError,
          };
        }
      },
    }),
    smart_category: z.string().nonempty("Smart Category is required"),
    l1_category: z.string().nonempty("L1 Category is required"),
    picture: z
      .instanceof(File, { message: "Picture is required" })
      .refine(
        (file) => {
          if (file.size < ALLOWED_MAX_FILE_SIZE) {
            return true;
          }
          return false;
        },
        {
          message: `Max file size is 500KB.`,
        }
      )
      .refine(
        (file) => {
          if (ACCEPTED_IMAGE_TYPES.includes(file?.type)) {
            return true;
          }
          return false;
        },
        {
          message: `.jpg, .jpeg, .png and .webp files are accepted`,
        }
      ),
    range: z.array(z.number()),
    color: z.string().nonempty("Color is required"),
    material: z
      .array(optionSchema)
      .nonempty("At least one variant is required"),
    colors: z.array(optionSchema).nonempty("At least one color is required"),
    details: z.string().nonempty("Details is required"),
    otp: z.string().min(6, {
      message: "Your one-time password must be 6 characters.",
    }),
  })
  .superRefine((data, ctx) => {
    if (data.password === data.email) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["email"],
        fatal: true,
        message: "Email & Password should not be the same",
      });
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["password"],
        fatal: true,
        message: "Email & Password should not be the same",
      });
    }
  });

export const filterSchema = z.object({
  category: z.string(),
  colors: z.array(optionSchema).optional(),
  materials: z.array(optionSchema).optional(),
  sizes: z.array(optionSchema).optional(),
  styles: z.array(optionSchema).optional(),
  priceRange: z.array(z.number()).optional(),
  discount: z.string(),
});

export const UserReviewSchema = z.object({
  rating: z
    .number()
    .min(1, "Rating must be at least 1")
    .max(5, "Rating must be at most 5"),
  title: z.string().optional(),
  description: z.string().optional(),
});

export const CheckAvailabilitySchema = z.object({
  pincode: z
    .string()
    .nonempty("Pincode is required")
    .regex(
      PINCODE_REGEX,
      "Invalid Indian pincode. It must be a 6-digit number."
    ),
});

export const SubscriptionSchema = z.object({
  email: z
    .string()
    .nonempty("Email is required")
    .email("Invalid email address"),
});

const dimensionsSchema = z.object({
  weight: z
    .number()
    .min(1, "Weight must be at least 1")
    .refine((weight) => weight / 1000 < 100, {
      message: "Weight must be less than 100kg",
    }),
  length: z.number().min(1, "Length must be at least 1"),
  width: z.number().min(1, "Width must be at least 1"),
  height: z.number().min(1, "Height must be at least 1"),
});

export const slugValidation = z
  .string()
  .nonempty("Slug is required")
  .regex(slugRegEx, "Slug must be URL-friendly, Change title.");

export const adminShippingAddressSchema = z.object({
  _id: z.string().nonempty("User id is required"),
  pickup_location: z.string().min(1, "Pickup Location is required"),
  name: z.string().min(1, "Name is required"),
  email: z.string().min(1, "Email is required"),
  phone: z.number().min(1, "Phone is required"),
  address: z.string().min(1, "Address is required"),
  address_2: z.string().optional(),
  city: z.string().min(1, "City is required"),
  state: z.string().min(1, "State is required"),
  country: z.string().min(1, "Country is required"),
  pin_code: z.number().min(1, "Pincode is required"),
  addressType: z.string().optional(),
});

export const adminAddressSchema = z.object({
  _id: z.string().nonempty("User id is required"),
  fullName: z
    .string()
    .min(1, "First name is required")
    .max(50, { message: "First name must be less than 50 characters" }),
  phone: z.string().regex(phoneRegEx, { message: "Invalid phone number" }),
  address1: z.string().min(1, "Address Line 1 is required"),
  address2: z.string().optional(),
  city: z.string().min(1, "City is required"),
  state: z.string().min(1, "State is required"),
  zip: z
    .string()
    .min(1, "ZIP Code is required")
    .regex(zipRegEx, "Invalid ZIP Code"),
  addressType: z.string().optional(),
});

export const SizePropertySchema = z.object({
  key: z.string(),
  value: z.number(),
});

export const SizeSchema = z.object({
  label: z.string().nonempty("Size Label is required"),
  value: z.string().nonempty("Size value is required"),
  properties: z.array(SizePropertySchema),
});

export const productVariantSchema = z.object({
  color: z.object({
    label: z.string().nonempty("Color label is required"),
    value: z.string().nonempty("Color value is required"),
  }),
  size: z.string().nonempty("Size is required"),
  material: z.array(
    z
      .object({
        label: z.string(),
        value: z.string(),
      })
      .optional()
  ),
  style: z.array(
    z
      .object({
        label: z.string(),
        value: z.string(),
      })
      .optional()
  ),
  quantity: z.number().min(1, "Must be greter than 0"),
  soldQuantity: z.number().min(0, "Minimum sold quantity is required"),
  mrp: z.number().min(1, "MRP must be greter than 0"),
  discount: z
    .number()
    .min(0, "Discount percentage must be greter than or equals to 0")
    .max(100, { message: "Discount cannot exceed 100%" })
    .optional(),
  sellingPrice: z.number().min(1, "Selling Price must be greter than 0"),
});

export const addProductSchema = z
  .object({
    pictures: z
      .array(z.string().url("Each picture must be a valid URL"))
      .nonempty("At least one image is required"),
    title: z.string().nonempty("Title is required"),
    slug: slugValidation,
    details: z.string().nonempty("Detail is required"),
    l1_category: z.string().nonempty("L1 Category is required"),
    l2_category: z.string().nonempty("L2 Category is required"),
    l3_category: z.string().optional(),
    taxRate: z
      .number()
      .min(0, "Tax Rate must be greter than or equal to 0")
      .max(100, { message: "Tax Rate cannot exceed 100%" }),
    variants: z
      .array(productVariantSchema)
      .nonempty("At least one variant is required"),
    // ...dimensionsSchema._def.schema.shape,
    ...dimensionsSchema.shape,

    status: z.boolean(),
    metaDescription: z.string().nonempty("Meta description is required"),
    summary: z.string().nonempty("Product summary is required"),
    description: z.string().nonempty("Product description is required"),
    sizeChart: z.array(SizeSchema),
    hsnNumber: z.string().optional(),
  })
  .superRefine((data, ctx) => {
    const generatedSlug = data?.title
      ?.trim()
      .toLowerCase()
      .replaceAll(" ", "-");

    const slugResult = slugValidation.safeParse(generatedSlug);
    if (!slugResult.success) {
      ctx.addIssue({
        path: ["title"],
        message:
          "Title can't contain special characters (used to generate slug).",
        code: z.ZodIssueCode.custom,
      });
    }
  });

export const gallerySchema = z.object({
  pictures: z.string(),
});
export const contactUsSchema = z.object({
  full_name: z.string().min(1, "Full name is required"),
  message: z.string().min(1, "Message is required"),
  phone: z
    .string()
    .nonempty("Please enter your phone number.")
    .regex(phoneRegEx, "Invalid phone number. Please enter a valid number."),
  email: z
    .string()
    .nonempty("Please enter your email.")
    .regex(emailRegEx, "Invalid email. Please enter a valid email."),
  pictures: z
    .array(
      z.object({
        uri: z.string(),
        type: z.string().refine((val) => ACCEPTED_IMAGE_TYPES.includes(val), {
          message: "Only .jpg, .jpeg, .png and .webp files are accepted.",
        }),
      })
    )
    .optional(),
  file: z
    .object({
      uri: z.string(),
      type: z.literal("application/pdf"),
    })
    .optional(),
});
