import { createZodDto } from "nestjs-zod"
import z from "zod"

export const SignupSchema = z.object({
    name: z.string().min(3, "اسم باید حداقل سه حرف داشته باشد"),
    email: z.email("ایمیل نامعتبر"),
    password: z.string()
        .min(8, "رمز عبور باید احداقل 8 حرف داشته باشد")
        .regex(/[a-z]/, "رمز عبور باید حداقل یک حرف کوچک داشته باشد")
        .regex(/[0-9]/, "رمز عبور باید حداقل شامل یک عدد باشد")
})

export class SignupDto extends createZodDto(SignupSchema) {}