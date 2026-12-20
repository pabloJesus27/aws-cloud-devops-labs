Pruebas curl

URL: https://<api-id>.execute-api.<region>.amazonaws.com/dev

U=https://<api-id>.execute-api.<region>.amazonaws.com/dev
H='Content-Type: application/json'

curl -i -X POST $U/quote -H "$H" -d '{"age": 30, "productType": "auto", "insuredAmount": 10000}'
{"basePremium":500,"ageSurcharge":0,"productSurcharge":0,"finalPremium":500}

---

curl -i -X POST $U/quote -H "$H" -d '{"age": 22, "productType": "home", "insuredAmount": 20000}'
{"basePremium":1000,"ageSurcharge":200,"productSurcharge":50,"finalPremium":1250}

---

curl -i -X POST $U/quote/validate -H "$H" -d '{"age": 30, "productType": "auto", "insuredAmount": 10000}'
{"valid":true}

---

curl -i -X POST $U/quote/validate -H "$H" -d '{"productType": "auto", "insuredAmount": 10000}'
{"valid":false,"message":"Missing field: age"}

---

curl -i -X POST $U/quote -H "$H" -d '{age: 30'
{"message":"Invalid JSON"}

---

curl -i -X GET $U/quote
{"message":"Method not allowed"}
