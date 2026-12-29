import fs from "fs/promises";
import { PDFParse } from "pdf-parse";

export const extractTextFromBuffer = async (buffer) => {
  let parser;

  try {
    parser = new PDFParse({ data: buffer });
    const result = await parser.getText();

    return {
      text: result.text || "",
      numPages: result.total || 0,
      info: result.info || {},
    };
  } catch (error) {
    console.error("PDF parsing error full:", error);
    throw error;
  } finally {
    if (parser) {
      await parser.destroy().catch(() => {});
    }
  }
};

export const extractTextFromPDF = async (filePath) => {
  const dataBuffer = await fs.readFile(filePath);
  return extractTextFromBuffer(dataBuffer);
};
