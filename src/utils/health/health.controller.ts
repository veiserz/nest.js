import { Controller, Get, Inject } from "@nestjs/common";
import { ApiOperation, ApiResponse, ApiTags } from "@nestjs/swagger";
import { HealthService } from "./health.service.js";

@ApiTags("Health")
@Controller("health")
export class HealthController {
  constructor(
    @Inject(HealthService) private readonly healthService: HealthService,
  ) {}

  @Get("live")
  @ApiOperation({ summary: "Liveness probe for Docker / Kubernetes" })
  @ApiResponse({ status: 200, description: "Service process is alive" })
  live() {
    return this.healthService.getLiveness();
  }

  @Get("ready")
  @ApiOperation({ summary: "Readiness probe showing service dependencies" })
  @ApiResponse({ status: 200, description: "Service is ready to receive traffic" })
  ready() {
    return this.healthService.getReadiness();
  }
}
