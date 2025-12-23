import { ArgumentMetadata, BadRequestException, Injectable, PipeTransform } from "@nestjs/common";
import { SignupDto, SignupSchema } from "../dto/signup.dto";

export class SignupPipe implements PipeTransform {
    async transform(value: SignupDto, metadata: ArgumentMetadata) {
        const result = await SignupSchema.safeParse(value)
        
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