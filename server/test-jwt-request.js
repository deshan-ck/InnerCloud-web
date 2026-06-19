import jwt from "jsonwebtoken";

const JWT_KEY = "kishan sheth super secret key"; // from server/.env

async function testRequest() {
  try {
    const token = jwt.sign(
      { email: "deshan1@gmail.com", userId: 8, role: "BUYER" },
      JWT_KEY,
      { expiresIn: "3d" }
    );
    console.log("Generated JWT Token:", token);

    console.log("Sending GET request to http://localhost:8747/api/order-management/31/details...");
    const response = await fetch("http://localhost:8747/api/order-management/31/details", {
      headers: {
        Cookie: `jwt=${token}`
      }
    });

    console.log("HTTP Response Status:", response.status);
    const data = await response.json();
    console.log("HTTP Response Data:", JSON.stringify(data, null, 2));
  } catch (error) {
    console.error("HTTP Request Failed:", error);
  }
}

testRequest();
