import "dotenv/config";
import { httpServerHandler } from "cloudflare:node";
import server from "./server";
server.listen(process.env.PORT, () => {
  console.log(`Server is running on port ${process.env.PORT}`);
});
export default httpServerHandler({
  port: parseInt(process.env.PORT!),
});
