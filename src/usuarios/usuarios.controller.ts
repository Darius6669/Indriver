import {
  Body,
  Controller,
  Delete,
  ForbiddenException,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { UsuariosService } from './usuarios.service';
import { CreateUsuarioDTO } from 'src/dtos/usuarios/Create_usuario.dto';
import { UpdateUsuarioDTO } from 'src/dtos/usuarios/Update_usuario.dto';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';
import { RolesGuard } from 'src/Roles/roles.guard';
import { Roles } from 'src/Roles/roles.decorador';

/** Usuario autenticado que adjunta JwtStrategy en req.user. */
interface UsuarioAutenticado {
  user?: { user_id?: number; username?: string; rol?: string };
}

/**
 * Controlador HTTP del recurso "usuarios". Expone las rutas CRUD bajo /usuarios
 * y delega toda la lógica de negocio en UsuariosService.
 */
@Controller('usuarios')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(['Admin', 'Superadmin', 'Conductor'])
export class UsuariosController {
  // Inyección del servicio de usuarios; la comunicación se hace solo a través de él.
  constructor(private readonly usuariosService: UsuariosService) {}

  /** Indica si el rol recibido corresponde a Superadmin (sin distinguir mayúsculas). */
  private esRolSuperadmin(rol: string | null | undefined): boolean {
    return (rol ?? '').trim().toLowerCase() === 'superadmin';
  }

  /** Indica si quien realiza la petición es Superadmin. */
  private esSuperadmin(req: UsuarioAutenticado): boolean {
    return this.esRolSuperadmin(req.user?.rol);
  }

  /**
   * Crea un usuario nuevo a partir del DTO recibido en el cuerpo.
   * Solo un Superadmin puede crear cuentas con rol Superadmin.
   * Responde 201 Created con el usuario creado.
   */
  @Post('/Crear-usuario')
  @Roles(['Admin', 'Superadmin'])
  @HttpCode(HttpStatus.CREATED)
  async CrearUsuario(
    @Body() CreateUsuario: CreateUsuarioDTO,
    @Req() req: UsuarioAutenticado,
  ) {
    if (
      this.esRolSuperadmin(CreateUsuario.rol) &&
      !this.esSuperadmin(req)
    ) {
      throw new ForbiddenException(
        'Solo un Superadmin puede crear usuarios con rol Superadmin.',
      );
    }
    const usuario = await this.usuariosService.CreateUsuario(CreateUsuario);
    return {
      message: 'Se ha Creado Exitosamente el Usuario*',
      control: usuario,
    };
  }

  /** Devuelve la lista completa de usuarios registrados (200 OK). */
  @Get('/Obtener-usuario')
  @HttpCode(HttpStatus.OK)
  async Obtener_Usuarios() {
    const usuario = await this.usuariosService.ObtenerUsuarios();
    return {
      message: 'Se han cargados Exitosamente el Usuario*',
      control: usuario,
    };
  }

  /** Busca y devuelve un usuario por su username tomado de la ruta. */
  @Get('/Obtener-usuario-username/:username')
  @HttpCode(HttpStatus.OK)
  async Obtener_Usuario_Username(@Param('username') username: string) {
    const usuario = await this.usuariosService.ObtenerUsuarioUsername(username);
    return {
      message: 'Se ha cargado Exitosamente el Usuario*',
      control: usuario,
    };
  }

  /** Devuelve los usuarios cuyo nombre de cooperativa coincide parcialmente. */
  @Get('/Obtener-usuarios-cooperativa/:cooperativa')
  @HttpCode(HttpStatus.OK)
  async Obtener_Usuario_Cooperativa(@Param('cooperativa') cooperativa: string) {
    const usuario =
      await this.usuariosService.ObtenerUsuariosCooperativa(cooperativa);
    return {
      message: 'Se ha cargado Exitosamente el Usuario*',
      control: usuario,
    };
  }

  /** Elimina el usuario indicado por username en la ruta. */
  @Delete('/Eliminar-usuario/:username')
  @Roles(['Admin', 'Superadmin'])
  @HttpCode(HttpStatus.OK)
  async Eliminar_Usuario(
    @Param('username') username: string,
    @Req() req: UsuarioAutenticado,
  ) {
    const objetivo = await this.usuariosService.ObtenerUsuarioUsername(username);
    if (this.esRolSuperadmin(objetivo.rol) && !this.esSuperadmin(req)) {
      throw new ForbiddenException(
        'Solo un Superadmin puede eliminar usuarios con rol Superadmin.',
      );
    }
    const usuario = await this.usuariosService.eliminarUsuario(username);
    return {
      message: 'Se ha Eliminado Exitosamente el Usuario*',
      control: usuario,
    };
  }

  /**
   * Actualiza parcialmente un usuario: el username identifica el recurso en la
   * ruta y el cuerpo trae los campos a modificar. Solo un Superadmin puede
   * asignar el rol Superadmin o modificar una cuenta que ya lo tenga.
   */
  @Patch('/Actualizar-usuario/:username')
  @Roles(['Admin', 'Superadmin'])
  @HttpCode(HttpStatus.OK)
  async Actualizar_Usuario(
    @Param('username') username: string,
    @Body() updateusuarioDTO: UpdateUsuarioDTO,
    @Req() req: UsuarioAutenticado,
  ) {
    const actual = await this.usuariosService.ObtenerUsuarioUsername(username);
    const intentaRolSuperadmin =
      updateusuarioDTO.rol !== undefined &&
      this.esRolSuperadmin(updateusuarioDTO.rol);
    if (
      (this.esRolSuperadmin(actual.rol) || intentaRolSuperadmin) &&
      !this.esSuperadmin(req)
    ) {
      throw new ForbiddenException(
        'Solo un Superadmin puede gestionar cuentas con rol Superadmin.',
      );
    }
    const usuario = await this.usuariosService.actualizarUsuario(
      username,
      updateusuarioDTO,
    );
    return {
      message: 'Se ha Actualizado Exitosamente el Usuario*',
      control: usuario,
    };
  }
}
