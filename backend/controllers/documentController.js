import Document from "../models/Document.js";
import DocumentFile from "../models/DocumentFile.js";
import Flashcard from "../models/Flashcard.js";
import Quiz from "../models/Quiz.js";
import ChatHistory from "../models/ChatHistory.js";
import { extractTextFromBuffer } from "../utils/pdfParser.js";
import { chunkText } from "../utils/testChunker.js";
import fs from "fs/promises";
import mongoose from "mongoose";
import path from "path";

export const uploadDocument = async (req, res, next) => {
  try {
    if (!req.file || !req.file.buffer) {
      return res.status(400).json({
        success: false,
        error: "Please upload a PDF file",
        message: "Please upload a PDF file",
      });
    }

    const title = req.body.title?.trim();

    if (!title) {
      return res.status(400).json({
        success: false,
        error: "Please provide a document title",
        message: "Please provide a document title",
      });
    }

    // Parse and chunk synchronously so processing finishes reliably on serverless
    let text = "";
    try {
      const extracted = await extractTextFromBuffer(req.file.buffer);
      text = extracted.text || "";
    } catch (parseError) {
      console.error("PDF parse failed:", parseError.message);
      return res.status(400).json({
        success: false,
        error: "Could not read this PDF file. Please make sure it is not corrupted or password-protected.",
        message: "Could not read this PDF file. Please make sure it is not corrupted or password-protected.",
      });
    }

    if (!text.trim()) {
      return res.status(400).json({
        success: false,
        error: "No readable text found in this PDF. Scanned image-only PDFs are not supported.",
        message: "No readable text found in this PDF. Scanned image-only PDFs are not supported.",
      });
    }

    const rawChunks = chunkText(text, 500, 50);
    const chunks = rawChunks
      .map((chunk, index) => ({
        contents: chunk.content || chunk.contents || "",
        chunkIndex: chunk.chunkIndex ?? index,
        pageNumber: chunk.pageNumber ?? 0,
      }))
      .filter((chunk) => chunk.contents.trim().length > 0);

    if (chunks.length === 0) {
      return res.status(400).json({
        success: false,
        error: "Could not create text chunks from this PDF.",
        message: "Could not create text chunks from this PDF.",
      });
    }

    const documentId = new mongoose.Types.ObjectId();
    // Served by the backend itself from MongoDB so it works on Vercel too
    const fileUrl = `/api/documents/file/${documentId}`;

    const document = await Document.create({
      _id: documentId,
      userId: req.user._id,
      title,
      fileName: req.file.originalname,
      filePath: fileUrl,
      fileSize: req.file.size,
      extractedText: text,
      chunks,
      status: "ready",
    });

    try {
      await DocumentFile.create({
        documentId: document._id,
        data: req.file.buffer,
        contentType: "application/pdf",
      });
    } catch (fileError) {
      // Roll back metadata if storing the PDF binary fails
      await Document.deleteOne({ _id: document._id }).catch(() => {});
      throw fileError;
    }

    const documentData = document.toObject();
    delete documentData.extractedText;
    delete documentData.chunks;

    res.status(201).json({
      success: true,
      data: documentData,
      message: "Document uploaded and processed successfully",
    });
  } catch (error) {
    next(error);
  }
};

// Streams the PDF binary from MongoDB for the in-app iframe viewer / new tab.
// (Kept accessible like the previous public static /uploads URLs so iframes work.)
export const getDocumentFile = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid document ID",
      });
    }

    const fileDoc = await DocumentFile.findOne({ documentId: id });

    if (!fileDoc || !fileDoc.data) {
      return res.status(404).json({
        success: false,
        message: "PDF file not found. Legacy documents may only be available locally.",
      });
    }

    const buffer = fileDoc.data;
    const total = buffer.length;

    res.setHeader("Content-Type", fileDoc.contentType || "application/pdf");
    res.setHeader("Accept-Ranges", "bytes");
    res.setHeader("Content-Disposition", 'inline; filename="document.pdf"');
    res.setHeader("Cache-Control", "private, max-age=3600");

    const rangeHeader = req.headers.range;
    if (rangeHeader) {
      const match = /bytes=(\d*)-(\d*)/.exec(rangeHeader);
      if (match) {
        const start = match[1] ? parseInt(match[1], 10) : 0;
        let end = match[2] ? parseInt(match[2], 10) : total - 1;

        if (Number.isNaN(start) || start >= total || start > end) {
          res.status(416).setHeader("Content-Range", `bytes */${total}`).end();
          return;
        }

        end = Math.min(end, total - 1);
        res.status(206);
        res.setHeader("Content-Range", `bytes ${start}-${end}/${total}`);
        res.setHeader("Content-Length", end - start + 1);
        res.end(buffer.subarray(start, end + 1));
        return;
      }
    }

    res.status(200).setHeader("Content-Length", total);
    res.end(buffer);
  } catch (error) {
    next(error);
  }
};

export const getDocuments = async (req, res, next) => {
  try {
    const documents = await Document.aggregate([
      {
        $match: {
          userId: new mongoose.Types.ObjectId(req.user._id),
        },
      },
      {
        $lookup: {
          from: "flashcards",
          localField: "_id",
          foreignField: "documentId",
          as: "flashcardSets",
        },
      },
      {
        $lookup: {
          from: "quizzes",
          localField: "_id",
          foreignField: "documentId",
          as: "quizzes",
        },
      },
      {
        $addFields: {
          flashcardCount: { $size: "$flashcardSets" },
          quizCount: { $size: "$quizzes" },
        },
      },
      {
        $project: {
          extractedText: 0,
          chunks: 0,
          flashcardSets: 0,
          quizzes: 0,
        },
      },
      {
        $sort: {
          uploadDate: -1,
        },
      },
    ]);

    res.status(200).json({
      success: true,
      count: documents.length,
      data: documents,
    });
  } catch (error) {
    next(error);
  }
};

export const getDocument = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        error: "Invalid document ID",
      });
    }

    const document = await Document.findOne({
      _id: id,
      userId: req.user._id,
    });

    if (!document) {
      return res.status(404).json({
        success: false,
        error: "Document not found",
      });
    }

    const flashcardCount = await Flashcard.countDocuments({
      documentId: document._id,
      userId: req.user._id,
    });

    const quizCount = await Quiz.countDocuments({
      documentId: document._id,
      userId: req.user._id,
    });

    document.lastAccessed = Date.now();
    await document.save();

    const documentData = document.toObject();
    documentData.flashcardCount = flashcardCount;
    documentData.quizCount = quizCount;

    res.status(200).json({
      success: true,
      data: documentData,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteDocument = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        error: "Invalid document ID",
      });
    }

    const document = await Document.findOne({
      _id: id,
      userId: req.user._id,
    });

    if (!document) {
      return res.status(404).json({
        success: false,
        error: "Document not found",
      });
    }

    // Clean up legacy local disk uploads (pre-MongoDB storage), if present
    if (document.filePath && document.filePath.includes("/uploads/documents/")) {
      try {
        const relativeName = document.filePath.split("/uploads/documents/")[1];
        if (relativeName && !relativeName.includes("..")) {
          const legacyPath = path.join(
            process.cwd(),
            "uploads",
            "documents",
            relativeName
          );
          await fs.unlink(legacyPath).catch(() => {});
        }
      } catch {
        // Ignore legacy file cleanup errors
      }
    }

    // Cascade delete related data so no orphaned files/quizzes/flashcards remain
    await Promise.all([
      DocumentFile.deleteMany({ documentId: document._id }),
      Flashcard.deleteMany({ documentId: document._id, userId: req.user._id }),
      Quiz.deleteMany({ documentId: document._id, userId: req.user._id }),
      ChatHistory.deleteMany({ documentId: document._id, userId: req.user._id }),
      document.deleteOne(),
    ]);

    res.status(200).json({
      success: true,
      message: "Document deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};
