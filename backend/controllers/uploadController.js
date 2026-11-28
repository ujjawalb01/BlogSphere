import { Client, ID, Storage } from "node-appwrite";
import { InputFile } from "node-appwrite/file";

// Add these values to backend/.env. Keep the API key on the server; never expose it in frontend code.
const appwriteEndpoint = process.env.APPWRITE_ENDPOINT;
const appwriteProjectId = process.env.APPWRITE_PROJECT_ID;
const appwriteBucketId = process.env.APPWRITE_STORAGE_BUCKET_ID;
const appwriteApiKey = process.env.APPWRITE_API_KEY;

const getAppwriteStorage = () => {
  const missing = [
    ["APPWRITE_ENDPOINT", appwriteEndpoint],
    ["APPWRITE_PROJECT_ID", appwriteProjectId],
    ["APPWRITE_STORAGE_BUCKET_ID", appwriteBucketId],
    ["APPWRITE_API_KEY", appwriteApiKey]
  ].filter(([, value]) => !value).map(([name]) => name);

  if (missing.length) {
    throw new Error(`Missing Appwrite configuration: ${missing.join(", ")}`);
  }

  const client = new Client()
    .setEndpoint(appwriteEndpoint)
    .setProject(appwriteProjectId)
    .setKey(appwriteApiKey);

  return new Storage(client);
};

const uploadMedia = async (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({
        message: "No files uploaded"
      });
    }

    const storage = getAppwriteStorage();
    const files = await Promise.all(req.files.map(async (file) => {
      const uploaded = await storage.createFile(
        appwriteBucketId,
        ID.unique(),
        InputFile.fromBuffer(file.buffer, file.originalname)
      );

      return {
        // Appwrite's file view URL keeps the existing frontend { url, type } response contract.
        url: `${appwriteEndpoint}/storage/buckets/${appwriteBucketId}/files/${uploaded.$id}/view?project=${appwriteProjectId}`,
        type: file.mimetype.startsWith("video") ? "video" : "image"
      };
    }));

    return res.json(files);
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: error.message?.startsWith("Missing Appwrite configuration:")
        ? error.message
        : "Server error"
    });
  }
};

export default {
  uploadMedia
};
