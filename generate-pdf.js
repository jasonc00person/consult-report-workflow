const puppeteer = require("puppeteer");
const fs = require("fs");
const path = require("path");

// Usage: node generate-pdf.js <input-html-file> [output-pdf-file]
// If no output specified, saves as report-YYYY-MM-DD.pdf in current dir

async function generatePDF(inputPath, outputPath) {
  const html = fs.readFileSync(inputPath, "utf-8");

  const browser = await puppeteer.launch({ headless: true });
  const page = await browser.newPage();
  await page.setContent(html, { waitUntil: "networkidle0" });
  await page.pdf({
    path: outputPath,
    format: "Letter",
    margin: { top: "0.5in", bottom: "0.5in", left: "0.6in", right: "0.6in" },
    printBackground: true,
  });
  await browser.close();
  console.log(`PDF saved to: ${outputPath}`);
}

const inputFile = process.argv[2];
if (!inputFile) {
  console.error("Usage: node generate-pdf.js <input.html> [output.pdf]");
  process.exit(1);
}

const outputFile =
  process.argv[3] ||
  path.join(
    process.cwd(),
    `report-${new Date().toISOString().slice(0, 10)}.pdf`
  );

generatePDF(inputFile, outputFile).catch((err) => {
  console.error("PDF generation failed:", err);
  process.exit(1);
});
