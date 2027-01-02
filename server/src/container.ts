// Composition root: the only place that wires concrete implementations together.
import { AnalyticsServiceImpl } from "./application/services/analytics-service.js";
import { AuthServiceImpl } from "./application/services/auth-service.js";
import { CountServiceImpl } from "./application/services/count-service.js";
import { toQuestionDto } from "./application/dtos/question-dto.js";
import { toSurveySummaryDto } from "./application/dtos/survey-dto.js";
import { mapPage, PaginationServiceImpl } from "./application/services/pagination-service.js";
import { CustomerServiceImpl } from "./application/services/customer-service.js";
import { QuestionServiceImpl } from "./application/services/question-service.js";
import { RoleServiceImpl } from "./application/services/role-service.js";
import { CreateSurvey } from "./application/use-cases/create-survey.js";
import { DeleteSurvey } from "./application/use-cases/delete-survey.js";
import { ExportSurveyResponses } from "./application/use-cases/export-survey-responses.js";
import { GetAverageResponsesPerSurvey } from "./application/use-cases/get-average-responses-per-survey.js";
import { GetPublicSurvey } from "./application/use-cases/get-public-survey.js";
import { GetSurvey } from "./application/use-cases/get-survey.js";
import { NotifyNewResponse } from "./application/use-cases/notify-new-response.js";
import { SubmitResponse } from "./application/use-cases/submit-response.js";
import { RecordAuditLog } from "./application/use-cases/record-audit-log.js";
import { ListSurveys } from "./application/use-cases/list-surveys.js";
import { UpdateSurvey } from "./application/use-cases/update-survey.js";
import type { Customer } from "./domain/entities/customer.js";
import type { Role } from "./domain/entities/role.js";
import type { Question } from "./domain/entities/survey.js";
import { env } from "./infrastructure/config/env.js";
import { ConsoleEmailService } from "./infrastructure/email/console-email-service.js";
import { SmtpEmailService } from "./infrastructure/email/smtp-email-service.js";
import { prisma } from "./infrastructure/database/prisma.js";
import { JwtTokenService } from "./infrastructure/security/jwt-token-service.js";
import { PrismaAnalyticsRepository } from "./infrastructure/repositories/prisma-analytics-repository.js";
import { PrismaAuditLogRepository } from "./infrastructure/repositories/prisma-audit-log-repository.js";
import { PrismaCountRepository } from "./infrastructure/repositories/prisma-count-repository.js";
import { PrismaPageRepository } from "./infrastructure/repositories/prisma-page-repository.js";
import { ScryptPasswordHasher } from "./infrastructure/security/scrypt-password-hasher.js";
import { PrismaCustomerRepository } from "./infrastructure/repositories/prisma-customer-repository.js";
import { PrismaQuestionRepository } from "./infrastructure/repositories/prisma-question-repository.js";
import { PrismaResponseRepository } from "./infrastructure/repositories/prisma-response-repository.js";
import { PrismaRefreshTokenRepository } from "./infrastructure/repositories/prisma-refresh-token-repository.js";
import { PrismaRoleRepository } from "./infrastructure/repositories/prisma-role-repository.js";
import {
  PrismaSurveyRepository,
  toSummary,
  withCounts,
} from "./infrastructure/repositories/prisma-survey-repository.js";
import { PrismaUserRepository } from "./infrastructure/repositories/prisma-user-repository.js";
import type { Prisma } from "../generated/prisma/client.js";
import type { AppDependencies } from "./presentation/http/app.js";
import { AnalyticsController } from "./presentation/http/controllers/analytics-controller.js";
import { AuthController } from "./presentation/http/controllers/auth-controller.js";
import { createAuditRequests } from "./presentation/http/middleware/audit-requests.js";
import { createAuthenticate } from "./presentation/http/middleware/authenticate.js";
import { CountController } from "./presentation/http/controllers/count-controller.js";
import { CrudController } from "./presentation/http/controllers/crud-controller.js";
import { PageController } from "./presentation/http/controllers/page-controller.js";
import { PublicSurveyController } from "./presentation/http/controllers/public-survey-controller.js";
import { RoleController } from "./presentation/http/controllers/role-controller.js";
import { SurveyController } from "./presentation/http/controllers/survey-controller.js";

export function buildDependencies(): AppDependencies {
  const surveyRepository = new PrismaSurveyRepository(prisma);
  const responseRepository = new PrismaResponseRepository(prisma);

  const surveyController = new SurveyController(
    new ListSurveys(surveyRepository),
    new GetSurvey(surveyRepository),
    new CreateSurvey(surveyRepository),
    new UpdateSurvey(surveyRepository),
    new DeleteSurvey(surveyRepository),
    new GetAverageResponsesPerSurvey(
      new PrismaCountRepository(prisma.survey),
      new PrismaCountRepository(prisma.response),
    ),
    new ExportSurveyResponses(surveyRepository, responseRepository),
  );

  const emailService = env.SMTP_HOST
    ? new SmtpEmailService({
        host: env.SMTP_HOST,
        port: env.SMTP_PORT,
        user: env.SMTP_USER,
        password: env.SMTP_PASSWORD,
        from: env.EMAIL_FROM,
      })
    : new ConsoleEmailService();
  const userRepository = new PrismaUserRepository(prisma);

  const publicSurveyController = new PublicSurveyController(
    new GetPublicSurvey(surveyRepository),
    new SubmitResponse(surveyRepository, responseRepository),
    new NotifyNewResponse(userRepository, emailService, env.CLIENT_ORIGIN),
  );

  const customerController = new CrudController(
    new CustomerServiceImpl(new PrismaCustomerRepository(prisma)),
  );

  const questionController = new CrudController(
    new QuestionServiceImpl(new PrismaQuestionRepository(prisma), surveyRepository),
  );

  const roleController = new RoleController(new RoleServiceImpl(new PrismaRoleRepository(prisma)));

  // Each filter matches what that model's list endpoint returns.
  const countController = new CountController(
    new CountServiceImpl({
      customers: new PrismaCountRepository(prisma.customer, { isActive: true }),
      questions: new PrismaCountRepository(prisma.question, { isDeleted: false }),
      surveys: new PrismaCountRepository(prisma.survey),
      roles: new PrismaCountRepository(prisma.role, { isDeleted: false }),
    }),
  );

  // Each filter and default ordering matches what that model's list endpoint returns.
  const pageController = new PageController(
    new PaginationServiceImpl({
      customers: new PrismaPageRepository<Customer, Prisma.CustomerWhereInput, Prisma.CustomerOrderByWithRelationInput>({
        findMany: (args) => prisma.customer.findMany(args),
        count: (args) => prisma.customer.count(args),
        searchFields: ["firstName", "lastName", "zipCode", "state"],
        sortFields: ["firstName", "lastName", "zipCode", "state", "createdAt"],
        defaultOrder: [{ id: "asc" }],
        where: { isActive: true },
      }),
      questions: mapPage(
        new PrismaPageRepository<Question, Prisma.QuestionWhereInput, Prisma.QuestionOrderByWithRelationInput>({
          findMany: (args) => prisma.question.findMany(args),
          count: (args) => prisma.question.count(args),
          searchFields: ["title"],
          sortFields: ["title", "surveyId", "position", "category", "required"],
          defaultOrder: [{ id: "asc" }],
          where: { isDeleted: false },
        }),
        toQuestionDto,
      ),
      surveys: mapPage(
        new PrismaPageRepository<
          Prisma.SurveyGetPayload<{ include: typeof withCounts }>,
          Prisma.SurveyWhereInput,
          Prisma.SurveyOrderByWithRelationInput
        >({
          findMany: (args) => prisma.survey.findMany({ ...args, include: withCounts }),
          count: (args) => prisma.survey.count(args),
          searchFields: ["title", "subheader"],
          sortFields: ["title", "subheader", "isActive", "createdAt"],
          defaultOrder: [{ createdAt: "desc" }, { id: "desc" }],
        }),
        (row) => toSurveySummaryDto(toSummary(row)),
      ),
      roles: new PrismaPageRepository<Role, Prisma.RoleWhereInput, Prisma.RoleOrderByWithRelationInput>({
        findMany: (args) => prisma.role.findMany(args),
        count: (args) => prisma.role.count(args),
        searchFields: ["name", "description"],
        sortFields: ["name", "description", "createdAt", "updatedAt"],
        defaultOrder: [{ id: "asc" }],
        where: { isDeleted: false },
      }),
    }),
  );

  const analyticsController = new AnalyticsController(
    new AnalyticsServiceImpl(new PrismaAnalyticsRepository(prisma)),
  );

  const tokenService = new JwtTokenService({
    secret: env.JWT_ACCESS_SECRET,
    accessTtlSeconds: env.ACCESS_TOKEN_TTL_SECONDS,
    refreshTtlDays: env.REFRESH_TOKEN_TTL_DAYS,
  });

  const authController = new AuthController(
    new AuthServiceImpl(
      userRepository,
      new PrismaRefreshTokenRepository(prisma),
      new ScryptPasswordHasher(),
      tokenService,
    ),
  );

  return {
    clientOrigin: env.CLIENT_ORIGIN,
    trustProxyHops: env.TRUST_PROXY_HOPS,
    authController,
    authenticate: createAuthenticate(tokenService),
    auditRequests: createAuditRequests(
      new RecordAuditLog(new PrismaAuditLogRepository(prisma)),
      tokenService,
    ),
    surveyController,
    publicSurveyController,
    customerController,
    questionController,
    roleController,
    countController,
    pageController,
    analyticsController,
    checkDatabase: async () => {
      await prisma.$queryRaw`SELECT 1`;
    },
  };
}
