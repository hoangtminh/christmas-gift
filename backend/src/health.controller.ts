import { Controller, Get } from '@nestjs/common';

@Controller()
export class HealthController {
  /**
   * Lightweight readiness probe for platform health checks (Render checks `/` by default).
   */
  @Get()
  getRootHealth() {
    return { status: 'ok', service: 'christmas-backend' };
  }

  /**
   * Dedicated API health endpoint matching `/api/*` routing conventions.
   */
  @Get('api/health')
  getApiHealth() {
    return { status: 'ok', service: 'christmas-backend' };
  }
}
