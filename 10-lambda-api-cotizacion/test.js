const { handler } = require("./index");

(async () => {
  const res = await handler({
    routeKey: "ANY /quote",
    requestContext: { http: { method: "POST" } },
    body: '{"age": 30, "productType": "auto", "insuredAmount": 10000}',
  });
  console.log(res);
})();
