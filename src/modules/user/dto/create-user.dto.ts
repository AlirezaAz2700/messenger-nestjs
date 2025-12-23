import { createZodDto } from "nestjs-zod"
import z from "zod"

export const CreateUserSchema = z.object({
    name: z.string().min(3, "اسم باید حداقل شامل سه حرف باشد"),
    email: z.email("ایمیل نامعتبر"),
    password: z.string()
        .min(8, "رمز عبور باید احداقل 8 حرف داشته باشد")
        .regex(/[a-z]/, "رمز عبور باید حداقل یک حرف کوچک داشته باشد")
        .regex(/[0-9]/, "رمز عبور باید حداقل شامل یک عدد باشد"),
})

export class CreateUserDto extends createZodDto(CreateUserSchema) {}

export type CreateUserType = z.infer<typeof CreateUserSchema>