import { redirect } from "next/navigation";

// 線上互動館入口已拿掉，舊網址轉到「波紋的音像」
export default function InteractivePage() {
  redirect("/interactive/echoes");
}
