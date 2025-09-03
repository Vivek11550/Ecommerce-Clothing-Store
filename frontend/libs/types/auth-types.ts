import { z } from "zod";
import {
  AuthOtpSchema,
  forgetPassSchema,
  phoneValSchema,
  resetPassSchema,
  signInSchema,
} from "../schemas/auth";

export type AuthFields = z.infer<typeof phoneValSchema>;
export type AuthOtpFields = z.infer<typeof AuthOtpSchema>;
export type SignInUser = z.infer<typeof signInSchema>;
export type ForgetPassField = z.infer<typeof forgetPassSchema>;
export type ResetPassField = z.infer<typeof resetPassSchema>;

export type SignInUserApiType = SignInUser;

export type GetAuthOtpApiType = AuthFields & {
  phone?: string;
};

export type ResetPasswordApiType = ResetPassField;

export type ForgetPassApiType = ForgetPassField;

export type OtpFormFields = {
  phone: string;
  otp: string[];
};
