import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PlayersModule } from './players/players.module';
import { SessionsModule } from './sessions/sessions.module';
import { RoundsModule } from './rounds/rounds.module';
import { MovesModule } from './moves/moves.module';

@Module({
  imports: [
    // esto es para cargar y analizar el archivo .env
    ConfigModule.forRoot({
      isGlobal: true, // para que configmodule este disponible en toda la app
      envFilePath: '.env',
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        // estos datos los lee el configservice desde el .env
        host: configService.get<string>('DB_HOST'),
        port: parseInt(configService.get<string>('DB_PORT', '5432'), 10),
        username: configService.get<string>('DB_USER'),
        password: configService.get<string>('DB_PASSWORD'),
        database: configService.get<string>('DB_NAME'),
        // DE ESTA MANERA
        // typeorm busca las clases decoradas con @Entity
        autoLoadEntities: true,
        // 'synchronize: true' actualiza automáticamente el esquema
        // de la base de datos cada vez que la aplicación se inicia.
        // ideal en desarrollo
        // no usar nunca en produccion
        synchronize: true,
      }),
    }),
    PlayersModule,
    SessionsModule,
    RoundsModule,
    MovesModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
