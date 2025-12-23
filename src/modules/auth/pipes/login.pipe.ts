import { ArgumentMetadata, BadRequestException, Injectable, PipeTransform } from "@nestjs/common";
import { LoginDto, LoginSchema } from "../dto/login.dto";

export class LoginPipe implements PipeTransform {
    async transform(value: LoginDto, metadata: ArgumentMetadata) {
        const result = await LoginSchema.safeParse(value)
        
        if(!result.success){
            const errors = result.error.flatten().fieldErrors

            throw new BadRequestException({
                message : "ورودی ها معتبر نیستند",
                fieldErrors : errors
            })
        }

        return result.data
    }
}