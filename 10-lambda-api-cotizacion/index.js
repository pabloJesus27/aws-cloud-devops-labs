function validate(data) {
  if (data.age === undefined) {
    return "Missing field: age";
  }
  if (data.productType === undefined) {
    return "Missing field: productType";
  }
  if (data.insuredAmount === undefined) {
    return "Missing field: insuredAmount";
  }
  if (typeof data.age !== "number" || data.age < 0) {
    return "Invalid field: age";
  }
  if (!["auto", "home"].includes(data.productType)) {
    return "Invalid field: productType";
  }
  if (typeof data.insuredAmount !== "number" || data.insuredAmount <= 0) {
    return "Invalid field: insuredAmount";
  }
  return null;
}

function response(statusCode, body) {
  return {
    statusCode: statusCode,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  };
}

function handleValidate(data) {
  const error = validate(data);
  if (error) {
    return response(400, { valid: false, message: error });
  } else {
    return response(200, { valid: true });
  }
}

function handleQuote(data) {
  const error = validate(data);
  if (error) {
    return response(400, { message: error });
  }
  const basePremium = (5 / 100) * data.insuredAmount;
  let ageSurcharge = 0;

  if (data.age < 25) {
    ageSurcharge = (20 / 100) * basePremium;
  } else if (data.age > 60) {
    ageSurcharge = (15 / 100) * basePremium;
  }

  let productSurcharge = 0;
  if (data.productType === "home") {
    productSurcharge = (5 / 100) * basePremium;
  }

  const finalPremium = basePremium + ageSurcharge + productSurcharge;

  return response(200, {
    basePremium: basePremium,
    ageSurcharge: ageSurcharge,
    productSurcharge: productSurcharge,
    finalPremium: finalPremium,
  });
}

exports.handler = async (event) => {
  let data;

  if (event.requestContext.http.method !== "POST") {
    return response(405, { message: "Method not allowed" });
  }

  try {
    data = JSON.parse(event.body);
  } catch (err) {
    return response(400, { message: "Invalid JSON" });
  }

  if (data === null || typeof data !== "object") {
    return response(400, { message: "Invalid JSON" });
  }

  const route = event.routeKey.split(" ")[1];
  if (route === "/quote/validate") {
    return handleValidate(data);
  }
  if (route === "/quote") {
    return handleQuote(data);
  } else {
    return response(404, { message: "Route not found" });
  }
};
