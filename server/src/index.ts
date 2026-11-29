import { buildDependencies } from "./container.js";
import { env } from "./infrastructure/config/env.js";
import { createApp } from "./presentation/http/app.js";

const app = createApp(buildDependencies());

app.listen(env.PORT, () => {
  console.log(`Server listening on http://localhost:${env.PORT}`);
});
