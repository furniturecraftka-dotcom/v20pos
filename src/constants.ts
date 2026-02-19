export const G = {
  bg: "#0d0f12",
  surface: "#14171c",
  card: "#1c2028",
  border: "#252930",
  red: "#c0392b",
  redH: "#e74c3c",
  amber: "#d4841a",
  amberL: "#f0a500",
  green: "#1a9e5c",
  greenL: "#27ae60",
  gold: "#f1c40f",
  text: "#e8eaf0",
  muted: "#7a8090",
  white: "#ffffff",
  blue: "#2980b9",
};

export const DEFAULT_PIN = "1234";

export const BASE_MENU = {
  "Beef Specialties": [
    { id: "B01", name: "Beef Seekh Kebab", reg: 80, large: 100 },
    { id: "B02", name: "Beef Shahi Kebab", reg: 80, large: 100 },
    { id: "B03", name: "Beef Masala Kebab", reg: 80, large: 100 },
    { id: "B04", name: "Beef Hyderabadi Kebab", reg: 80, large: 100 },
    { id: "B05", name: "Beef Shahi Phall", reg: 80, large: 100 },
    { id: "B06", name: "Beef Manchurian", reg: 80, large: 100 },
    { id: "B07", name: "Beef Chinese Chilli", reg: 80, large: 100 },
    { id: "B08", name: "Beef Veal Kebab", reg: 80, large: 100 },
    { id: "B09", name: "Beef Grilled Chops", reg: null, large: 130 },
    { id: "B10", name: "Beef Kadi Phall", reg: null, large: 100 },
    { id: "B11", name: "Beef Patthar Phall", reg: null, large: 130 },
  ],
  "Signature Rolls": [
    { id: "R01", name: "Beef Seekh Roll", reg: 100, large: 130, mambo: 180 },
    { id: "R02", name: "Beef Phall Roll", reg: 100, large: 130, mambo: 180 },
    { id: "R03", name: "Beef Shahi Kebab Roll", reg: 130, large: 180 },
    { id: "R04", name: "Beef Hyderabadi Roll", reg: 130, large: 180 },
    { id: "R05", name: "Beef Shahi Phall Roll", reg: 130, large: 180 },
    { id: "R06", name: "Beef Veal Roll", reg: 130, large: 180 },
    { id: "R07", name: "Beef Arabian Roll", reg: null, large: 180 },
  ],
  "Chicken": [
    { id: "C01", name: "Chicken Kebab 4pc", reg: 80, large: 160 },
    { id: "C02", name: "Chicken Kalmi 1pc", reg: 60, large: 100 },
    { id: "C03", name: "Chicken Wings 4pc", reg: 100, large: 200 },
    { id: "C04", name: "Chicken Tikka 4pc", reg: 100, large: 200 },
    { id: "C05", name: "Chicken Malai Tikka", reg: 100, large: 200 },
    { id: "C06", name: "Chicken Hariyali Tikka", reg: 100, large: 200 },
    { id: "C07", name: "Tangdi Kebab", reg: 150, large: null },
    { id: "C08", name: "Chicken Alfaham Half", reg: 200, large: null },
    { id: "C09", name: "Chicken Alfaham Full", reg: 350, large: null },
    { id: "C10", name: "Teetar (Quail)", reg: 160, large: null },
  ],
  "Rice & Sides": [
    { id: "S01", name: "Chicken Biryani", reg: 100, large: null },
    { id: "S02", name: "Beef Biryani", reg: 100, large: null },
    { id: "S03", name: "Chicken Khushka", reg: 70, large: null },
    { id: "S04", name: "Beef Khushka", reg: 70, large: null },
    { id: "S05", name: "Rumali Roti", reg: 20, large: null },
    { id: "S06", name: "Sevaiya", reg: 20, large: null },
  ],
  "Soups & Drinks": [
    { id: "D01", name: "Nalli Soup Regular", reg: 80, large: 100 },
    { id: "D02", name: "Plain Soup", reg: 50, large: null },
    { id: "D03", name: "Cool Drinks", reg: 20, large: null },
    { id: "D04", name: "Water Bottle", reg: 10, large: null },
  ],
  "Combos": [
    { id: "CO1", name: "Student Combo", reg: 99, large: null },
    { id: "CO2", name: "Biryani Deal", reg: 99, large: null },
    { id: "CO3", name: "Quick Roll Combo", reg: 99, large: null },
    { id: "CO4", name: "Kebab & Roti Feast", reg: 149, large: null },
    { id: "CO5", name: "Chicken Tikka Meal", reg: 149, large: null },
    { id: "CO6", name: "Soup & Starter", reg: 149, large: null },
    { id: "CO7", name: "Jumbo Roll Combo", reg: 199, large: null },
    { id: "CO8", name: "Leg Kebab Platter", reg: 199, large: null },
    { id: "CO9", name: "Mix Beef Platter", reg: 199, large: null },
    { id: "C10", name: "Family Mix Platter", reg: 499, large: null },
    { id: "C11", name: "Full Alfaham Feast", reg: 499, large: null },
  ],
};

export const DEFAULT_ORG = {
  name: "HBS KEBAB CORNER",
  address: "123 Kebab St. Flavortown",
  phone: "(555) 123-4567",
  gstNo: "",
  fssaiNo: "",
  upiId: "hbs@upi",
  bankName: "",
  accountNo: "",
  ifsc: "",
  taxRate: 8.25,
  thankMsg: "Thank for this business! Please visit us again!",
  feedbackUrl: "www.hbskbb.com/feedback",
  logo: "",
  qrCodes: [],
  receiptTemplate: `{{name}}
{{address}}
Ph: {{phone}}

Order #{{orderNumber}}    Server: {{server}}
Date: {{date}}
{{items}}
Subtotal: \${{subtotal}}
{{#if discount}}Discount: -\${{discount}}{{/if}}
Tax ({{taxRate}}%): \${{tax}}
Payment Type: {{paymentType}}
Amount Paid: \${{total}}
{{thankMsg}}
Feedback: {{feedbackUrl}}`,
  itemLineTemplate: `{{quantity}} {{name}}{{#if variant}} ({{variant}}){{/if}} = \${{itemTotal}}`
};

export const STAFF_LIST = ["John", "Ahmed", "Raza", "Farhan", "Bilad"];

export const CMD = {
  INIT: new Uint8Array([0x1B, 0x40]),
  CENTER: new Uint8Array([0x1B, 0x61, 0x01]),
  LEFT: new Uint8Array([0x1B, 0x61, 0x00]),
  BOLD_ON: new Uint8Array([0x1B, 0x45, 0x01]),
  BOLD_OFF: new Uint8Array([0x1B, 0x45, 0x00]),
  LF: new Uint8Array([0x0A]),
  CUT: new Uint8Array([0x1D, 0x56, 0x41, 0x0A]),
};
