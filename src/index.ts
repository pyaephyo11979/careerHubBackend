import { httpServerHandler } from "cloudflare:node";
import { env } from "cloudflare:workers";
import server from "./server";
server.listen(env.PORT!, () => {
  console.log(`Server is running on port ${env.PORT}`);
});
export default httpServerHandler({
  port: env.PORT!,
});
