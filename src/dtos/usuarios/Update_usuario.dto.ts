import {
  IsString,
  IsNotEmpty,
  IsOptional,
  MinLength,
  MaxLength,
  Matches,
  IsBoolean,
} from 'class-validator';

/**
 * Cuerpo para actualizar (parcialmente) un usuario.
 * Todos los campos son opcionales.
 */
export class UpdateUsuarioDTO {
  /**
   * Nuevo nombre de usuario.
   * @IsString y @IsNotEmpty validan texto no vacio; @MinLength(5)/
   * @MaxLength(50) exigen entre 5 y 50 caracteres.
   */
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MinLength(5)
  @MaxLength(50)
  username?: string;

  /**
   * Nueva contrasena.
   * @IsString y @IsNotEmpty validan texto no vacio.
   */
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  contrasena?: string;

  /**
   * Nuevo rol.
   * @IsString y @IsNotEmpty validan texto no vacio.
   */
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  rol?: string;

  /**
   * Nuevo estado activo/inactivo.
   * @IsBoolean exige booleano y @IsNotEmpty lo obliga si se envia.
   */
  @IsOptional()
  @IsBoolean()
  @IsNotEmpty()
  status?: boolean;

  /**
   * Nueva cedula asociada.
   * @IsString y @IsNotEmpty validan texto no vacio; @MaxLength(8) limita a
   * 8 caracteres; @Matches(^[0-9]+$) exige solo digitos.
   */
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(8)
  @Matches(/^[0-9]+$/, { message: 'La cédula debe contener solo números' })
  cedula_id?: string;

  /**
   * Nueva cooperativa asociada.
   * @IsString y @IsNotEmpty validan texto no vacio; @MaxLength(50) limita a
   * 50 caracteres.
   */
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  cooperativa_id?: string;
}
