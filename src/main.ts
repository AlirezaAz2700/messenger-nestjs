import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger"
import * as fs from "fs"

async function bootstrap() {
    const app = await NestFactory.create(AppModule, {
        httpsOptions: {
            key: fs.readFileSync("cert/200.200.5.239+1-key.pem"),
            cert: fs.readFileSync("cert/200.200.5.239+1.pem"),
        }
    });

    app.enableCors({
        origin: [
            "https://localhost:4000",
            "https://10.248.44.148:4000",
            "https://200.200.5.176:4000",
            "https://200.200.5.239:4000",
            "0.0.0.0"
        ]
    })
    
    const config = new DocumentBuilder()
        .setTitle("Messager")
        .build()
    const document = SwaggerModule.createDocument(app, config)

    SwaggerModule.setup("/api/docs", app, document)

    await app.listen(process.env.PORT ?? 3000);
}

bootstrap(); 