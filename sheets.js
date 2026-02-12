import { google } from "googleapis";

const auth = new google.auth.GoogleAuth({
  // Use credentials from ENV if available, otherwise file
  credentials: process.env.GOOGLE_CREDENTIALS ? JSON.parse(process.env.GOOGLE_CREDENTIALS) : undefined,
  keyFile: process.env.GOOGLE_CREDENTIALS ? undefined : "./credentials.json",
  scopes: ["https://www.googleapis.com/auth/spreadsheets"]
});


const sheets = google.sheets({ version: "v4", auth });

export async function getProducts() {
  const res = await sheets.spreadsheets.values.get({
    spreadsheetId: process.env.GOOGLE_SHEET_ID,
    range: "Products and their information"
  });

  return res.data.values
    .slice(1)
    .map(row => `- ${row[0]} | السعر: ${row[1]} | صورة: ${row[2]}`)
    .join("\n");
}

export async function saveCustomer(fullName, product, phone, state, municipality, deliveryPlace) {
  await sheets.spreadsheets.values.append({
    spreadsheetId: process.env.GOOGLE_SHEET_ID,
    range: "Personal information", // الورقة الجديدة
    valueInputOption: "RAW",
    requestBody: {
      values: [[fullName, product, phone, state, municipality, deliveryPlace]]
    }
  });
}

