import z from "zod"
import { createZodDto } from "nestjs-zod"

export const LoginSchema = z.object({
    email : z.email("ایمیل نامعتبر"),
    password : z.string()
        .min(8, "رمز عبور باید احداقل 8 حرف داشته باشد")
        .regex(/[a-z]/, "رمز عبور باید حداقل یک حرف کوچک داشته باشد")
        .regex(/[0-9]/, "رمز عبور باید حداقل شامل یک عدد باشد")
})

export class LoginDto extends createZodDto(LoginSchema) {}