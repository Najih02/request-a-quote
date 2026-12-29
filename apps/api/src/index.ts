import { app } from "./app.ts";

const port = Number(process.env.PORT ?? 4000);
app.listen(port, (error) => {
  if (error) throw error;
  console.log(`API ready on http://localhost:${port}`);
});
