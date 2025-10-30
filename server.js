const jsonServer = require("json-server");
const server = jsonServer.create();
const router = jsonServer.router("db.json");
const middlewares = jsonServer.defaults();
const routes = require("./routes.json");
const rewriter = jsonServer.rewriter(routes);

server.use(middlewares);
server.use(rewriter);
server.use(router);

server.listen(8080, () => {
  console.log("✅ JSON Server running on http://localhost:8080");
});
