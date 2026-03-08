import PDFDocument from "pdfkit";
import type { PlanItem, ShoppingList } from "@shared/schema";

type PDFDocumentType = InstanceType<typeof PDFDocument>;

interface ExportData {
  weekStart: string;
  weekEnd: string;
  totalCalories: number;
  budgetTry: number;
  items: PlanItem[];
  shoppingList: ShoppingList | null;
}

const dayNamesTr: Record<string, string> = {
  "0": "Pazar",
  "1": "Pazartesi",
  "2": "Salı",
  "3": "Çarşamba",
  "4": "Perşembe",
  "5": "Cuma",
  "6": "Cumartesi",
};

function formatDateTr(dateStr: string): string {
  const date = new Date(dateStr);
  const day = date.getDate();
  const months = [
    "Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran",
    "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"
  ];
  const month = months[date.getMonth()];
  const dayName = dayNamesTr[date.getDay().toString()];
  return `${day} ${month} ${dayName}`;
}

export function generatePDF(data: ExportData): PDFDocumentType {
  const doc = new PDFDocument({ 
    size: "A4", 
    margin: 50,
    info: {
      Title: "Haftalık Yemek Planı",
      Author: "TR Diyet & Fitness",
    }
  });

  const primaryColor = "#16a34a";
  const textColor = "#1f2937";
  const mutedColor = "#6b7280";

  doc.font("Helvetica-Bold")
    .fontSize(24)
    .fillColor(primaryColor)
    .text("TR Diyet & Fitness", { align: "center" });

  doc.moveDown(0.5);
  doc.font("Helvetica")
    .fontSize(16)
    .fillColor(textColor)
    .text("Haftalik Yemek Plani", { align: "center" });

  doc.moveDown(0.3);
  doc.fontSize(12)
    .fillColor(mutedColor)
    .text(`${formatDateTr(data.weekStart)} - ${formatDateTr(data.weekEnd)}`, { align: "center" });

  doc.moveDown(1);

  const boxY = doc.y;
  doc.rect(50, boxY, 495, 60)
    .fillAndStroke("#f0fdf4", primaryColor);

  doc.fillColor(textColor)
    .font("Helvetica-Bold")
    .fontSize(11);

  doc.text("Toplam Kalori:", 70, boxY + 15);
  doc.text("Tahmini Butce:", 70, boxY + 35);
  doc.text("Gunluk Ortalama:", 280, boxY + 15);
  doc.text("Ogun Sayisi:", 280, boxY + 35);

  doc.font("Helvetica")
    .fillColor(primaryColor);

  doc.text(`${data.totalCalories.toLocaleString("tr-TR")} kcal`, 160, boxY + 15);
  doc.text(`${data.budgetTry?.toLocaleString("tr-TR") || "---"} TL`, 170, boxY + 35);
  doc.text(`${Math.round(data.totalCalories / 7).toLocaleString("tr-TR")} kcal`, 400, boxY + 15);
  doc.text(`${data.items.length} ogun`, 370, boxY + 35);

  doc.y = boxY + 80;

  const itemsByDay = new Map<string, PlanItem[]>();
  for (const item of data.items) {
    const day = item.day;
    if (!itemsByDay.has(day)) {
      itemsByDay.set(day, []);
    }
    itemsByDay.get(day)!.push(item);
  }

  const sortedDays = Array.from(itemsByDay.keys()).sort();

  for (const day of sortedDays) {
    const dayItems = itemsByDay.get(day)!;

    if (doc.y > 700) {
      doc.addPage();
    }

    doc.font("Helvetica-Bold")
      .fontSize(14)
      .fillColor(primaryColor)
      .text(formatDateTr(day), 50, doc.y);

    doc.moveDown(0.3);

    const mealOrder = ["Kahvalti", "Ara Ogun", "Ogle Yemegi", "Aksam Yemegi", "Atistirmalik"];
    dayItems.sort((a, b) => {
      const aIndex = mealOrder.findIndex(m => a.mealType.includes(m) || m.includes(a.mealType.replace("ı", "i").replace("ö", "o").replace("ü", "u")));
      const bIndex = mealOrder.findIndex(m => b.mealType.includes(m) || m.includes(b.mealType.replace("ı", "i").replace("ö", "o").replace("ü", "u")));
      return (aIndex === -1 ? 999 : aIndex) - (bIndex === -1 ? 999 : bIndex);
    });

    for (const item of dayItems) {
      if (doc.y > 720) {
        doc.addPage();
      }

      doc.font("Helvetica-Bold")
        .fontSize(11)
        .fillColor(textColor)
        .text(`${item.mealType}: `, 60, doc.y, { continued: true })
        .font("Helvetica")
        .text(item.name);

      doc.font("Helvetica")
        .fontSize(10)
        .fillColor(mutedColor)
        .text(`${item.calories} kcal | P: ${item.protein}g | K: ${item.carbs}g | Y: ${item.fats}g`, 60);

      if (item.description) {
        doc.fontSize(9)
          .fillColor(mutedColor)
          .text(item.description, 60, doc.y, { width: 480 });
      }

      doc.moveDown(0.5);
    }

    doc.moveDown(0.5);
  }

  if (data.shoppingList && data.shoppingList.items) {
    doc.addPage();

    doc.font("Helvetica-Bold")
      .fontSize(18)
      .fillColor(primaryColor)
      .text("Alisveris Listesi", { align: "center" });

    doc.moveDown(0.5);

    doc.font("Helvetica")
      .fontSize(12)
      .fillColor(textColor)
      .text(`Tahmini Toplam: ${data.shoppingList.totalEstimatedPrice?.toLocaleString("tr-TR") || "---"} TL`, { align: "center" });

    doc.moveDown(1);

    const items = data.shoppingList.items as any[];
    const categories = new Map<string, any[]>();
    
    for (const item of items) {
      const category = item.category || "Diger";
      if (!categories.has(category)) {
        categories.set(category, []);
      }
      categories.get(category)!.push(item);
    }

    for (const [category, categoryItems] of Array.from(categories.entries())) {
      if (doc.y > 700) {
        doc.addPage();
      }

      doc.font("Helvetica-Bold")
        .fontSize(12)
        .fillColor(primaryColor)
        .text(category);

      doc.moveDown(0.3);

      for (const item of categoryItems) {
        doc.font("Helvetica")
          .fontSize(10)
          .fillColor(textColor)
          .text(`• ${item.name}`, 60, doc.y, { continued: true })
          .fillColor(mutedColor)
          .text(` - ${item.quantity} ${item.unit}`, { continued: true })
          .text(` (${item.market || "---"}) - ${item.estimatedPriceTry?.toLocaleString("tr-TR") || "---"} TL`);
      }

      doc.moveDown(0.5);
    }
  }

  doc.moveDown(2);
  doc.font("Helvetica")
    .fontSize(8)
    .fillColor(mutedColor)
    .text("Bu plan TR Diyet & Fitness AI tarafindan olusturulmustur.", { align: "center" });

  return doc;
}

export function generateCSV(data: ExportData): string {
  const lines: string[] = [];

  lines.push("TR Diyet & Fitness - Haftalik Yemek Plani");
  lines.push(`Tarih Araligi:,${formatDateTr(data.weekStart)} - ${formatDateTr(data.weekEnd)}`);
  lines.push(`Toplam Kalori:,${data.totalCalories} kcal`);
  lines.push(`Tahmini Butce:,${data.budgetTry || "---"} TL`);
  lines.push("");

  lines.push("OGUNLER");
  lines.push("Tarih,Gun,Ogun Tipi,Yemek Adi,Kalori,Protein (g),Karbonhidrat (g),Yag (g),Hazirlik Suresi (dk)");

  const itemsByDay = new Map<string, PlanItem[]>();
  for (const item of data.items) {
    const day = item.day;
    if (!itemsByDay.has(day)) {
      itemsByDay.set(day, []);
    }
    itemsByDay.get(day)!.push(item);
  }

  const sortedDays = Array.from(itemsByDay.keys()).sort();

  for (const day of sortedDays) {
    const dayItems = itemsByDay.get(day)!;
    const formattedDate = formatDateTr(day);

    for (const item of dayItems) {
      const escapedName = `"${(item.name || "").replace(/"/g, '""')}"`;
      lines.push([
        day,
        formattedDate,
        item.mealType,
        escapedName,
        item.calories,
        item.protein,
        item.carbs,
        item.fats,
        item.prepTimeMinutes || ""
      ].join(","));
    }
  }

  lines.push("");
  lines.push("ALISVERIS LISTESI");
  lines.push("Urun,Miktar,Birim,Market,Tahmini Fiyat (TL),Kategori");

  if (data.shoppingList && data.shoppingList.items) {
    const items = data.shoppingList.items as any[];
    for (const item of items) {
      const escapedName = `"${(item.name || "").replace(/"/g, '""')}"`;
      lines.push([
        escapedName,
        item.quantity,
        item.unit,
        item.market || "",
        item.estimatedPriceTry || "",
        item.category || "Diger"
      ].join(","));
    }
  }

  lines.push("");
  lines.push(`Toplam Tahmini Fiyat:,${data.shoppingList?.totalEstimatedPrice || "---"} TL`);

  return "\uFEFF" + lines.join("\n");
}
