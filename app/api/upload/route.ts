import { NextRequest, NextResponse } from "next/server";

/**
 * POST /api/upload
 * Accepts a multipart form with a "file" field,
 * uploads it to Cloudinary, and returns the secure URL.
 */
export async function POST(req: NextRequest) {
  try {
    const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
    const apiKey = process.env.CLOUDINARY_API_KEY;
    const apiSecret = process.env.CLOUDINARY_API_SECRET;

    if (!cloudName || !apiKey || !apiSecret) {
      return NextResponse.json(
        { error: "Cloudinary credentials are not configured" },
        { status: 500 }
      );
    }

    const formData = await req.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json(
        { error: "No file provided" },
        { status: 400 }
      );
    }

    // Build the Cloudinary upload form
    const timestamp = Math.round(Date.now() / 1000).toString();

    // Generate signature: "folder=ib-modest-wear&timestamp=<ts><apiSecret>"
    const folder = "ib-modest-wear";
    const signaturePayload = `folder=${folder}&timestamp=${timestamp}${apiSecret}`;
    const signatureBuffer = await crypto.subtle.digest(
      "SHA-1",
      new TextEncoder().encode(signaturePayload)
    );
    const signature = Array.from(new Uint8Array(signatureBuffer))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");

    const uploadForm = new FormData();
    uploadForm.append("file", file);
    uploadForm.append("api_key", apiKey);
    uploadForm.append("timestamp", timestamp);
    uploadForm.append("signature", signature);
    uploadForm.append("folder", folder);

    const cloudinaryRes = await fetch(
      `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
      { method: "POST", body: uploadForm }
    );

    if (!cloudinaryRes.ok) {
      const errBody = await cloudinaryRes.text();
      console.error("Cloudinary upload failed:", errBody);
      return NextResponse.json(
        { error: "Upload to Cloudinary failed" },
        { status: 502 }
      );
    }

    const result = await cloudinaryRes.json();

    return NextResponse.json({ url: result.secure_url });
  } catch (err) {
    console.error("Upload error:", err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/upload?url=<cloudinary_url>
 * Extracts the public_id from the URL and deletes it from Cloudinary.
 */
export async function DELETE(req: NextRequest) {
  try {
    const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
    const apiKey = process.env.CLOUDINARY_API_KEY;
    const apiSecret = process.env.CLOUDINARY_API_SECRET;

    if (!cloudName || !apiKey || !apiSecret) {
      return NextResponse.json(
        { error: "Cloudinary credentials are not configured" },
        { status: 500 }
      );
    }

    const imageUrl = req.nextUrl.searchParams.get("url");
    if (!imageUrl) {
      return NextResponse.json({ error: "No URL provided" }, { status: 400 });
    }

    // Extract public_id from Cloudinary URL
    // URL format: https://res.cloudinary.com/<cloud>/image/upload/v<ver>/<folder>/<filename>
    const match = imageUrl.match(/\/upload\/(?:v\d+\/)?(.+)\.\w+$/);
    if (!match) {
      // Not a Cloudinary URL – nothing to delete
      return NextResponse.json({ ok: true });
    }
    const publicId = match[1];

    const timestamp = Math.round(Date.now() / 1000).toString();
    const signaturePayload = `public_id=${publicId}&timestamp=${timestamp}${apiSecret}`;
    const signatureBuffer = await crypto.subtle.digest(
      "SHA-1",
      new TextEncoder().encode(signaturePayload)
    );
    const signature = Array.from(new Uint8Array(signatureBuffer))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");

    const deleteForm = new FormData();
    deleteForm.append("public_id", publicId);
    deleteForm.append("api_key", apiKey);
    deleteForm.append("timestamp", timestamp);
    deleteForm.append("signature", signature);

    await fetch(
      `https://api.cloudinary.com/v1_1/${cloudName}/image/destroy`,
      { method: "POST", body: deleteForm }
    );

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Delete error:", err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
