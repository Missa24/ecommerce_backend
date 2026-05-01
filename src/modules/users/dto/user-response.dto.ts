import { ApiProperty } from "@nestjs/swagger";
import { Role } from "@prisma/client";

export class UserResponseDto {

    @ApiProperty()
    id: string;

    @ApiProperty()
    email: string;

    @ApiProperty()
    nombre: string;

    @ApiProperty()
    apellido: string;

    @ApiProperty()
    rol: Role;

    @ApiProperty()
    createdAt: Date;

    @ApiProperty()
    updateAt: Date;
}