import { ApiProperty } from "@nestjs/swagger";
import { IsEmail, IsNotEmpty, IsString, Matches, MinLength } from "class-validator";

export class RegisterDto {

    @ApiProperty({
        example: "john.doe@example.com",
        description: "User email"
    })
    @IsEmail({}, { message: "Por favor ingresa un correo válido" })
    @IsNotEmpty({ message: "El correo es obligatorio" })
    email: string;

    @ApiProperty({
        example: "StrongP@ss123",
        description: "User password (min 8 chars, upper, lower, number, special char)"
    })
    @IsString()
    @IsNotEmpty({ message: "La contraseña es obligatoria" })
    @MinLength(8, { message: "La contraseña debe tener un minimo de 8 caracteres" })
    @Matches(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&.#_-])[A-Za-z\d@$!%*?&.#_-]{8,}$/,
        { message: "La contraseña no cumple los requisitos de seguridad" }
    )
    password: string;

    @ApiProperty({
        example: "John",
        description: "User first name"
    })
    @IsString()
    @IsNotEmpty({ message: "El nombre es obligatorio" })
    nombre: string;

    @ApiProperty({
        example: "Doe",
        description: "User last name"
    })
    @IsString()
    @IsNotEmpty({ message: "El apellido es obligatorio" })
    apellido: string;
}