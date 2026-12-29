import mongoose from "mongoose";

// Stores PDF binary data separately from Document metadata so normal
// document queries never load large binary blobs. (Max BSON size is 16MB,
// which safely fits our PDF upload size limits.)
const documentFileSchema = new mongoose.Schema(
  {
    documentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Document",
      required: true,
      unique: true,
      index: true,
    },
    data: {
      type: Buffer,
      required: true,
    },
    contentType: {
      type: String,
      default: "application/pdf",
    },
  },
  {
    timestamps: true,
  }
);

const DocumentFile = mongoose.model("DocumentFile", documentFileSchema);

export default DocumentFile;
