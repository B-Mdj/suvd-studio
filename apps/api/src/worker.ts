import { httpServerHandler } from "cloudflare:node";
import { app } from "./app";

// Not a real socket: the port is only the key that links Express to the handler.
const PORT = 3000;

app.listen(PORT);

export default httpServerHandler({ port: PORT });
