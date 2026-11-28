
const { onCall, HttpsError } = require("firebase-functions/v2/https");
const { defineSecret } = require("firebase-functions/params");
const { initializeApp } = require("firebase-admin/app");
const { getFirestore } = require("firebase-admin/firestore");
const cloudinary = require("cloudinary").v2;

initializeApp();

const cloudName = defineSecret("CLOUDINARY_CLOUD_NAME");
const apiKey = defineSecret("CLOUDINARY_API_KEY");
const apiSecret = defineSecret("CLOUDINARY_API_SECRET");

exports.createCloudinarySignature = onCall(
  {
    secrets: [cloudName, apiKey, apiSecret],
  },
  async (request) => {
    if (!request.auth) {
      throw new HttpsError("unauthenticated", "Please login first.");
    }

    const db = getFirestore();
    const adminDoc = await db
      .collection("admins")
      .doc(request.auth.uid)
      .get();

    if (!adminDoc.exists || adminDoc.data().role !== "admin") {
      throw new HttpsError("permission-denied", "Admin access required.");
    }

    const timestamp = Math.floor(Date.now() / 1000);

    const paramsToSign = {
      timestamp,
      upload_preset: "velvet_aura_products",
      folder: "allora/products",
    };

    const signature = cloudinary.utils.api_sign_request(
      paramsToSign,
      apiSecret.value()
    );

    return {
      signature,
      timestamp,
      cloudName: cloudName.value(),
      apiKey: apiKey.value(),
      uploadPreset: "velvet_aura_products",
      folder: "allora/products",
    };
  }
);
