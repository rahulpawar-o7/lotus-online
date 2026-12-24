export const PHONES = [
  { name: "Sachin Soni", number: "9977061492" },
  { name: "Nitin Soni", number: "7692892101" },
];
export const WHATSAPP = "919977061492";
export const EMAIL = "lotusonline11@gmail.com";

export function waLink(message: string, number = WHATSAPP) {
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}
