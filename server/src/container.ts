// Composition root: the only place that wires concrete implementations together.
import { AuthServiceImpl } from "./application/services/auth-service.js";
import { CustomerServiceImpl } from "./application/services/customer-service.js";
import { QuestionServiceImpl } from "./application/services/question-service.js";
import { CreateSurvey } from "./application/use-cases/create-survey.js";
import { DeleteSurvey } from "./application/use-cases/delete-survey.js";
import { GetSurvey } from "./application/use-cases/get-survey.js";
import { ListSurveys } from "./application/use-cases/list-surveys.js";
import { UpdateSurvey } from "./application/use-cases/update-survey.js";
import { env } from "./infrastructure/config/env.js";
import { prisma } from "./infrastructure/database/prisma.js";
import { JwtTokenService } from "./infrastructure/security/jwt-token-service.js";
import { ScryptPasswordHasher } from "./infrastructure/security/scrypt-password-hasher.js";
import { PrismaCustomerRepository } from "./infrastructure/repositories/prisma-customer-repository.js";
import { PrismaQuestionRepository } from "./infrastructure/repositories/prisma-question-repository.js";
import { PrismaRefreshTokenRepository } from "./infrastructure/repositories/prisma-refresh-token-repository.js";
import { PrismaSurveyRepository } from "./infrastructure/repositories/prisma-survey-repository.js";
import { PrismaUserRepository } from "./infrastructure/repositories/prisma-user-repository.js";
import type { AppDependencies } from "./presentation/http/app.js";
import { AuthController } from "./presentation/http/controllers/auth-controller.js";
import { createAuthenticate } from "./presentation/http/middleware/authenticate.js";
import { CrudController } from "./presentation/http/controllers/crud-controller.js";
import { SurveyController } from "./presentation/http/controllers/survey-controller.js";
import { customerBodySchema } from "./presentation/http/schemas/customer-schemas.js";
import { questionBodySchema } from "./presentation/http/schemas/question-schemas.js";

export function buildDependencies(): AppDependencies {
  const surveyRepository = new PrismaSurveyRepository(prisma);

  const surveyController = new SurveyController(
    new ListSurveys(surveyRepository),
    new GetSurvey(surveyRepository),
    new CreateSurvey(surveyRepository),
    new UpdateSurvey(surveyRepository),
    new DeleteSurvey(surveyRepository),
  );

  const customerController = new CrudController(
    new CustomerServiceImpl(new PrismaCustomerRepository(prisma)),
    customerBodySchema,
  );

  const questionController = new CrudController(
    new QuestionServiceImpl(new PrismaQuestionRepository(prisma), surveyRepository),
    questionBodySchema,
  );

  const tokenService = new JwtTokenService({
    secret: env.JWT_ACCESS_SECRET,
    accessTtlSeconds: env.ACCESS_TOKEN_TTL_SECONDS,
    refreshTtlDays: env.REFRESH_TOKEN_TTL_DAYS,
  });

  const authController = new AuthController(
    new AuthServiceImpl(
      new PrismaUserRepository(prisma),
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
    surveyController,
    customerController,
    questionController,
    checkDatabase: async () => {
      await prisma.$queryRaw`SELECT 1`;
    },
  };
}
