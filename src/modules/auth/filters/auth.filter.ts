import { ArgumentsHost, Catch, ExceptionFilter, HttpException } from '@nestjs/common';
import { Response } from 'express';
import { success } from 'zod';

@Catch()
export class AuthFilter implements ExceptionFilter {
    catch(exception: HttpException, host: ArgumentsHost) {
        console.log(exception)

        const ctx = host.switchToHttp()
        const response = ctx.getResponse<Response>()
        const status = exception.getStatus()


        response.status(status).json({
            success : false,
            message : exception.message || (exception.getResponse() as any).message,
            fieldErrors : (exception.getResponse() as any).fieldErrors
        })
    }
}