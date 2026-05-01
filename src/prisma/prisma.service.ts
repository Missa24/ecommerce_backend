import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {

    constructor() {
        const adapter = new PrismaPg({
            connectionString: process.env.DATABASE_URL,
        });

        super({
            adapter,
            log: process.env.NODE_ENV === "development" ? ['query', 'error', 'warn'] : ['error'],
        })
    }

    async onModuleInit() {
        await this.$connect();
        console.log("Conectado con la Base de Datos");
    }

    async onModuleDestroy() {
        await this.$disconnect();
        console.log("base de datos desconectado");
    }

    async cleanDtabase() {
        if (process.env.NODE_ENV === "development") {
            throw new Error("no limpiar en produccion")
        }

        const models = Reflect.ownKeys(this).filter(
            (key) => typeof key === 'string' && !key.startsWith("_"),
        )

        return Promise.all(
            models.map((modelKey) => {
                if (typeof modelKey === "string") {
                    return this[modelKey].deleteMany();
                }
            })
        )
    }



}
