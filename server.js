import app from "./src/app.js";
import { config } from "./src/config/config.js";
import { connectDB } from "./src/config/db.js";

await connectDB();

app.listen(config.PORT, () => {
  console.log(`MartMint API is listening on port: ${config.PORT}`);
});
